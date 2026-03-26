/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useRef, useState } from 'react';
import Lightbox, { GenericSlide, VideoSlide } from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';
import { ChevronRight, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type Video = {
  url: string;
  img_src: string;
  title: string;
  iframe_src: string;
};

declare module 'yet-another-react-lightbox' {
  export interface VideoSlide extends GenericSlide {
    type: 'video-slide';
    src: string;
    iframe_src: string;
  }
  interface SlideTypes {
    'video-slide': VideoSlide;
  }
}

// ── Skeleton card while loading ──────────────────────────────────
const VideoSkeleton = ({ count = 3 }: { count?: number }) => (
  <div className="flex gap-2 overflow-hidden">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="flex-shrink-0 rounded-xl bg-subtle animate-pulse"
        style={{ width: 235, height: 132 }}
      />
    ))}
  </div>
);

const Searchvideos = ({
  query,
  chatHistory,
  messageId,
}: {
  query: string;
  chatHistory: [string, string][];
  messageId: string;
}) => {
  const [videos, setVideos] = useState<Video[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [slides, setSlides] = useState<VideoSlide[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const videoRefs = useRef<(HTMLIFrameElement | null)[]>([]);
  const hasFetched = useRef(false);

  // ── Auto-fetch on mount ──────────────────────────────────────
  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    const load = async () => {
      setLoading(true);
      try {
        const chatModelProvider = localStorage.getItem('chatModelProviderId');
        const chatModel = localStorage.getItem('chatModelKey');

        const res = await fetch('/api/videos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query,
            chatHistory,
            chatModel: { providerId: chatModelProvider, key: chatModel },
          }),
        });

        const data = await res.json();
        const vids: Video[] = data.videos ?? [];
        setVideos(vids);
        setSlides(
          vids.map((v) => ({
            type: 'video-slide',
            iframe_src: v.iframe_src,
            src: v.img_src,
          })),
        );
      } catch {
        setVideos([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [query, chatHistory]);

  const openAt = (i: number) => {
    setCurrentIndex(0);
    setSlides([slides[i], ...slides.slice(0, i), ...slides.slice(i + 1)]);
    setOpen(true);
  };

  if (!loading && videos !== null && videos.length === 0) return null;

  // How many to show inline (rest via lightbox)
  const SHOW = 3;
  const visibleVideos = videos?.slice(0, SHOW) ?? [];
  const hiddenCount = (videos?.length ?? 0) - SHOW;

  return (
    <AnimatePresence>
      <motion.div
        id={`search-videos-${messageId}`}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="mb-1"
      >
        {/* Loading skeletons */}
        {loading && <VideoSkeleton count={3} />}

        {/* Loaded: horizontal scrolling strip + "more" button */}
        {!loading && videos !== null && videos.length > 0 && (
          <div className="relative flex items-center gap-2">
            {/* Scrollable video strip */}
            <div className="flex gap-2 overflow-x-auto scrollbar-none flex-1 -mx-0">
              {visibleVideos.map((video, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2, delay: i * 0.06 }}
                  onClick={() => openAt(i)}
                  className="group relative flex-shrink-0 rounded-xl overflow-hidden border border-subtlest bg-raised focus:outline-none"
                  style={{ width: 235, height: 132 }}
                >
                  {/* Inset border overlay */}
                  <div className="rounded-[inherit] pointer-events-none absolute inset-0 z-[1] border border-black/5 dark:border-white/5" />

                  {/* Thumbnail */}
                  <img
                    src={video.img_src}
                    alt={video.title}
                    className="absolute inset-0 w-full h-full object-cover"
                  />

                  {/* Top gradient + title (hover reveal) */}
                  <div className="absolute inset-x-0 top-0 p-2 bg-gradient-to-b from-black/60 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 z-[2]">
                    <p className="text-left text-xs font-medium text-white line-clamp-1 font-sans">
                      {video.title}
                    </p>
                  </div>

                  {/* Bottom shadow + play button */}
                  <div className="absolute inset-0 flex items-center justify-center z-[2]">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="relative flex h-11 w-11 items-center justify-center rounded-full bg-black/50 backdrop-blur-sm backdrop-saturate-200 transition-transform duration-200 group-hover:scale-110">
                      <Play
                        className="fill-white text-white ml-0.5"
                        size={18}
                      />
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>

            {/* "More videos" button — Perplexity style pill */}
            {hiddenCount > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, delay: 0.2 }}
                className="flex-shrink-0"
              >
                <button
                  type="button"
                  aria-label="More videos"
                  onClick={() => setOpen(true)}
                  className="reset inline-flex items-center justify-center h-8 w-8 rounded-full bg-raised border border-subtlest hover:bg-subtle transition-colors duration-150 shadow-sm text-quiet hover:text-nero"
                >
                  <ChevronRight size={16} />
                </button>
              </motion.div>
            )}
          </div>
        )}

        {/* Lightbox */}
        <Lightbox
          open={open}
          close={() => setOpen(false)}
          slides={slides}
          index={currentIndex}
          on={{
            view: ({ index }) => {
              const prev = videoRefs.current[currentIndex];
              if (prev?.contentWindow) {
                prev.contentWindow.postMessage(
                  '{"event":"command","func":"pauseVideo","args":""}',
                  '*',
                );
              }
              setCurrentIndex(index);
            },
          }}
          render={{
            slide: ({ slide }) => {
              const index = slides.findIndex((s) => s === slide);
              return slide.type === 'video-slide' ? (
                <div className="h-full w-full flex items-center justify-center">
                  <iframe
                    src={`${slide.iframe_src}${slide.iframe_src.includes('?') ? '&' : '?'}enablejsapi=1`}
                    ref={(el) => {
                      if (el) videoRefs.current[index] = el;
                    }}
                    className="aspect-video max-h-[95vh] w-[95vw] rounded-2xl md:w-[80vw]"
                    allowFullScreen
                    allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                  />
                </div>
              ) : null;
            },
          }}
        />
      </motion.div>
    </AnimatePresence>
  );
};

export default Searchvideos;
