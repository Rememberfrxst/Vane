'use client';

import { getMeasurementUnit } from '@/lib/config/clientRegistry';
import { Wind, Droplets, Gauge } from 'lucide-react';
import { useMemo, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

type WeatherWidgetProps = {
  location: string;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    wind_gusts_10m?: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
  };
  timezone: string;
};

const getWeatherType = (code: number, wind: number, isDay: boolean) => {
  if ([95, 96, 99].includes(code)) return 'thunder';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'snow';
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return 'rain';
  if ([0, 1].includes(code)) {
    if (wind > 20) return 'wind';
    return isDay ? 'sun' : 'clear';
  }
  return wind > 20 ? 'wind' : 'cloudy';
};

const ThemeConfig: Record<string, any> = {
  sun: { bg: '#ccccff', c1: '#efefef', c2: '#E6E6E6', c3: '#D5D5D5', details: '#555555' },
  clear: { bg: '#2b3040', c1: '#4a5568', c2: '#2d3748', c3: '#1a202c', details: '#e2e8f0' },
  cloudy: { bg: '#DAE3FD', c1: '#efefef', c2: '#E6E6E6', c3: '#D5D5D5', details: '#666666' },
  wind: { bg: '#c2d1f0', c1: '#efefef', c2: '#E6E6E6', c3: '#D5D5D5', details: '#555555' },
  rain: { bg: '#D8D8D8', c1: '#e2e8f0', c2: '#cbd5e1', c3: '#94a3b8', details: '#475569' },
  thunder: { bg: '#9FA4AD', c1: '#9FA4AD', c2: '#8B8E98', c3: '#7B7988', details: '#f8fafc' },
  snow: { bg: '#e0f2fe', c1: '#ffffff', c2: '#f8fafc', c3: '#f1f5f9', details: '#475569' }
};

const WeatherDescriptions: Record<number, string> = {
  0: 'Clear', 1: 'Mostly Clear', 2: 'Partly Cloudy', 3: 'Cloudy',
  45: 'Foggy', 48: 'Rime Fog', 51: 'Light Drizzle', 53: 'Drizzle',
  55: 'Heavy Drizzle', 61: 'Light Rain', 63: 'Rain', 65: 'Heavy Rain',
  71: 'Light Snow', 73: 'Snow', 75: 'Heavy Snow', 77: 'Snow Grains',
  80: 'Light Showers', 81: 'Showers', 82: 'Heavy Showers',
  85: 'Light Snow Showers', 86: 'Snow Showers', 95: 'Thunderstorm',
  96: 'Thunderstorm + Hail', 99: 'Severe Thunderstorm',
};

const CloudPath = ({ i, color, type }: { i: number; color: string; type: string }) => {
  const isWindy = type === 'wind';
  const speed = isWindy ? 5 - i : 20 - i * 5;
  const yOffset = i * 15;
  
  return (
    <motion.div 
      className="absolute bottom-0 w-[200%] h-32 flex pointer-events-none"
      animate={{ x: ['0%', '-50%'] }}
      transition={{ repeat: Infinity, duration: Math.max(2, speed), ease: 'linear' }}
      style={{ zIndex: 10 - i, marginBottom: `-${20 + yOffset}px` }}
    >
      <svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 1200 120">
        <path d="M0,120 L0,60 Q150,0 300,60 T600,60 T900,60 T1200,60 L1200,120 Z" fill={color} />
      </svg>
    </motion.div>
  );
};

const Rain = ({ isThunder }: { isThunder: boolean }) => {
  const drops = useMemo(() => Array.from({ length: isThunder ? 60 : 30 }).map(() => ({
    x: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 0.5 + Math.random() * 0.5,
    width: 1 + Math.random() * 2,
    length: isThunder ? 15 + Math.random() * 10 : 10 + Math.random() * 5
  })), [isThunder]);

  return (
    <div className="absolute inset-0 z-[5] overflow-hidden pointer-events-none">
      {drops.map((d, i) => (
        <motion.div
           key={i}
           className="absolute top-0 mix-blend-multiply"
           style={{ left: `${d.x}%`, width: d.width, height: d.length, backgroundColor: isThunder ? '#777' : '#0000ff' }}
           animate={{ y: [-50, 400] }}
           transition={{ repeat: Infinity, delay: d.delay, duration: d.duration, ease: 'linear' }}
        />
      ))}
    </div>
  );
};

const Snow = () => {
  const flakes = useMemo(() => Array.from({ length: 40 }).map(() => ({
    x: Math.random() * 100,
    delay: Math.random() * 5,
    duration: 3 + Math.random() * 5,
    size: 4 + Math.random() * 4
  })), []);
  return (
    <div className="absolute inset-0 z-[5] overflow-hidden pointer-events-none">
      {flakes.map((f, i) => (
        <motion.div
           key={i}
           className="absolute top-0 bg-white rounded-full opacity-80 shadow-sm"
           style={{ left: `${f.x}%`, width: f.size, height: f.size }}
           animate={{ y: [-10, 400], x: ['0px', '20px', '-20px', '0px'] }}
           transition={{ 
             y: { repeat: Infinity, delay: f.delay, duration: f.duration, ease: 'linear' },
             x: { repeat: Infinity, delay: f.delay, duration: f.duration * 0.8, ease: 'easeInOut' }
           }}
        />
      ))}
    </div>
  );
};

const Lightning = () => {
  return (
    <motion.div 
      className="absolute inset-0 bg-white z-[8] pointer-events-none mix-blend-overlay"
      animate={{ opacity: [0, 0.8, 0, 0.5, 0] }}
      transition={{ repeat: Infinity, repeatDelay: 3 + Math.random() * 4, duration: 0.4 }}
    />
  );
};

const Sun = () => {
   return (
     <>
       <motion.div 
         className="absolute bg-[#F7ED47] rounded-full z-[1] shadow-[0_0_60px_rgba(247,237,71,0.8)]"
         style={{ width: 80, height: 80, top: '20%', right: '20%' }}
         initial={{ y: 150, opacity: 0 }}
         animate={{ y: 0, opacity: 1 }}
         transition={{ duration: 1.5, ease: 'easeOut' }}
       />
       <motion.div 
         className="absolute inset-0 z-0 opacity-40 pointer-events-none mix-blend-overlay bg-[radial-gradient(circle_at_80%_30%,rgba(247,237,71,0.4),transparent_60%)]"
         animate={{ rotate: [0, 360] }}
         transition={{ repeat: Infinity, duration: 60, ease: 'linear' }}
       />
     </>
   );
};

const Weather = ({
  location,
  current,
  daily,
  timezone,
}: WeatherWidgetProps) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [unitOverride, setUnitOverride] = useState<'imperial' | 'metric' | null>(null);

  const defaultUnit = getMeasurementUnit();
  const currentUnit = unitOverride || defaultUnit;
  const isImperial = currentUnit === 'imperial';
  const tempUnitLabel = isImperial ? '°F' : '°C';
  const windUnitLabel = isImperial ? 'mph' : 'km/h';

  const formatTemp = (celsius: number) => {
    if (!Number.isFinite(celsius)) return 0;
    return Math.round(isImperial ? (celsius * 9) / 5 + 32 : celsius);
  };

  const formatWind = (speedKmh: number) => {
    if (!Number.isFinite(speedKmh)) return 0;
    return Math.round(isImperial ? speedKmh * 0.621371 : speedKmh);
  };

  useEffect(() => {
    const checkDarkMode = () => setIsDarkMode(document.documentElement.classList.contains('dark'));
    checkDarkMode();
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const type = getWeatherType(current?.weather_code || 0, current?.wind_speed_10m || 0, current?.is_day === 1);
  const theme = ThemeConfig[type] || ThemeConfig.cloudy;
  const description = WeatherDescriptions[current?.weather_code || 0] || 'Unknown';

  const forecast = useMemo(() => {
    if (!daily?.time || daily.time.length === 0) return [];
    return daily.time.slice(1, 7).map((time, idx) => {
      const date = new Date(time);
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
      return {
        day: dayName,
        high: formatTemp(daily.temperature_2m_max[idx + 1]),
        low: formatTemp(daily.temperature_2m_min[idx + 1]),
        precipitation: daily.precipitation_probability_max[idx + 1] || 0,
        code: daily.weather_code[idx + 1]
      };
    });
  }, [daily, isImperial]);

  if (!current || !daily || !daily.time || daily.time.length === 0) {
    return (
      <div className="relative overflow-hidden rounded-lg shadow-md bg-gray-200 dark:bg-gray-800">
        <div className="p-4 text-black dark:text-white">
          <p className="text-sm">Weather data unavailable for {location}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full overflow-hidden rounded-lg shadow-xl font-sans tracking-wide bg-subtlest border border-border">
      
      {/* Animated Hero Section Matching Codepen */}
      <motion.div 
        className="relative w-full h-64 overflow-hidden transition-colors duration-[2000ms] shadow-inner"
        style={{ backgroundColor: theme.bg }}
      >
        {type === 'sun' && <Sun />}
        {type === 'thunder' && <Lightning />}
        {(type === 'rain' || type === 'thunder') && <Rain isThunder={type === 'thunder'} />}
        {type === 'snow' && <Snow />}

        {/* Clouds Overlay */}
        <div className="absolute bottom-0 left-0 right-0 h-32 z-10 pointer-events-none">
          <CloudPath i={2} color={theme.c3} type={type} />
          <CloudPath i={1} color={theme.c2} type={type} />
          <CloudPath i={0} color={theme.c1} type={type} />
        </div>

        {/* Info Layout */}
        <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-start z-20 pointer-events-none">
           <div>
             <div className="flex items-baseline" style={{ color: theme.details }}>
               <AnimatePresence mode="wait">
                 <motion.span 
                   key={current.temperature_2m + tempUnitLabel}
                   initial={{ opacity: 0, scale: 0.8 }}
                   animate={{ opacity: 1, scale: 1 }}
                   className="text-7xl font-light leading-none tracking-tighter"
                 >
                   {formatTemp(current.temperature_2m)}
                 </motion.span>
               </AnimatePresence>
               <span className="text-xl font-normal ml-2">{tempUnitLabel}</span>
             </div>
           </div>
           
           <div className="text-right pointer-events-auto">
             <button 
               onClick={() => setUnitOverride(isImperial ? 'metric' : 'imperial')}
               className="mb-1 px-3 py-1 bg-black/5 hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/20 rounded-full text-xs font-bold transition-colors backdrop-blur-md border border-black/10 dark:border-white/10"
               style={{ color: theme.details }}
             >
               Switch to {isImperial ? '°C' : '°F'}
             </button>
             <div className="text-sm font-medium pt-1 tracking-wide" style={{ color: theme.details, opacity: 0.8 }}>
               {new Date(current.time).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short' })}
             </div>
             <div className="text-2xl font-semibold mt-1" style={{ color: theme.details }}>
               {description}
             </div>
             <div className="text-sm font-bold mt-1" style={{ color: theme.details, opacity: 0.9 }}>
               {location}
             </div>
           </div>
        </div>
      </motion.div>

      {/* Forecast Data Below matching Vane's robust features */}
      <div className="p-4 bg-transparent mt-1">
        <div className="grid grid-cols-6 gap-2 mb-4 pb-4 border-b border-border/70">
          {forecast.map((day, idx) => (
            <div key={idx} className="flex flex-col items-center bg-raised rounded-lg p-3 shadow-sm hover:shadow transition border border-border/40">
              <p className="text-xs font-semibold mb-2 text-super">{day.day}</p>
              <div className="flex flex-col items-center gap-1 text-sm font-bold text-nero">
                <span>{day.high}°</span>
                <span className="text-[10px] text-subtle font-medium">{day.low}°</span>
              </div>
              {day.precipitation > 0 && (
                <div className="flex items-center gap-0.5 mt-2 text-blue-500">
                  <Droplets className="w-3 h-3" />
                  <span className="text-[10px] font-bold">{day.precipitation}%</span>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="flex items-center gap-3 bg-raised rounded-lg p-3 border border-border/40 hover:border-border/80 transition-colors">
            <Wind className="w-5 h-5 text-super" />
            <div>
              <p className="text-[10px] text-subtle font-medium uppercase tracking-wider">Wind</p>
              <p className="font-bold text-nero">{formatWind(current.wind_speed_10m)} {windUnitLabel}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-raised rounded-lg p-3 border border-border/40 hover:border-border/80 transition-colors">
            <Droplets className="w-5 h-5 text-super" />
            <div>
              <p className="text-[10px] text-subtle font-medium uppercase tracking-wider">Humidity</p>
              <p className="font-bold text-nero">{Math.round(current.relative_humidity_2m)}%</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-raised rounded-lg p-3 border border-border/40 hover:border-border/80 transition-colors">
            <Gauge className="w-5 h-5 text-super" />
            <div>
              <p className="text-[10px] text-subtle font-medium uppercase tracking-wider">Feels Like</p>
              <p className="font-bold text-nero">{formatTemp(current.apparent_temperature)}°</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Weather;

