/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Lightbox, { GenericSlide, VideoSlide } from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// ─── Types ───────────────────────────────────────────────────────
type Video = { url: string; img_src: string; title: string; iframe_src: string };
type Image = { url: string; img_src: string; title: string };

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

type AnySlide = VideoSlide | { src: string };

// ─── Card height (all items same height for unified row) ─────────
const CARD_H = 132;
const VIDEO_W = 235;
const IMAGE_W = 160;
const SCROLL_AMOUNT = 480;

// ─── Skeleton ────────────────────────────────────────────────────
const MediaSkeleton = () => (
  <div className="flex gap-2">
    {[235, 235, 160, 160, 235].map((w, i) => (
      <div
        key={i}
        className="flex-shrink-0 rounded-xl bg-subtle animate-pulse"
        style={{ width: w, height: CARD_H }}
      />
    ))}
  </div>
);

// ─── Scroll arrow button ─────────────────────────────────────────
const ScrollBtn = ({
  dir,
  visible,
  onClick,
}: {
  dir: 'left' | 'right';
  visible: boolean;
  onClick: () => void;
}) => (
  <AnimatePresence>
    {visible && (
      <motion.button
        key={dir}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        transition={{ duration: 0.15 }}
        type="button"
        aria-label={dir === 'left' ? 'Scroll left' : 'Scroll right'}
        onClick={onClick}
        className={`absolute top-1/2 -translate-y-1/2 z-[20] flex h-9 w-9 items-center justify-center rounded-full bg-raised/90 backdrop-blur-md border border-subtlest shadow-lg text-nero hover:bg-subtle transition-all duration-200 hover:scale-105 active:scale-95 ${
          dir === 'left' ? 'left-3' : 'right-3'
        }`}
      >
        {dir === 'left' ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
      </motion.button>
    )}
  </AnimatePresence>
);

// ═══════════════════════════════════════════════════════════════════
// MAIN: MediaSection
// ═══════════════════════════════════════════════════════════════════
const MediaSection = ({
  query,
  chatHistory,
  messageId,
}: {
  query: string;
  chatHistory: [string, string][];
  messageId: string;
}) => {
  const [videos, setVideos] = useState<Video[] | null>(null);
  const [images, setImages] = useState<Image[] | null>(null);
  const [loading, setLoading] = useState(true);

  // Lightbox state
  const [open, setOpen] = useState(false);
  const [slides, setSlides] = useState<AnySlide[]>([]);
  const [startIndex, setStartIndex] = useState(0);
  const videoRefs = useRef<(HTMLIFrameElement | null)[]>([]);

  // Scroll state
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);
  const hasFetched = useRef(false);

  // ── Fetch both in parallel on mount ──────────────────────────
  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    const chatModelProvider = localStorage.getItem('chatModelProviderId');
    const chatModel = localStorage.getItem('chatModelKey');
    const body = JSON.stringify({
      query,
      chatHistory,
      chatModel: { providerId: chatModelProvider, key: chatModel },
    });

    Promise.allSettled([
      fetch('/api/videos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }).then((r) => r.json()),
      fetch('/api/images', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }).then((r) => r.json()),
    ]).then(([vRes, iRes]) => {
      const vids: Video[] = vRes.status === 'fulfilled' ? (vRes.value.videos ?? []) : [];
      const imgs: Image[] = iRes.status === 'fulfilled' ? (iRes.value.images ?? []) : [];
      setVideos(vids);
      setImages(imgs);
      setLoading(false);

      // Build unified slides: videos first, then images
      const videoSlides: VideoSlide[] = vids.map((v) => ({
        type: 'video-slide',
        src: v.img_src,
        iframe_src: v.iframe_src,
      }));
      const imageSlides = imgs.map((img) => ({ src: img.img_src }));
      setSlides([...videoSlides, ...imageSlides]);
    });
  }, [query, chatHistory]);

  // ── Scroll tracking ───────────────────────────────────────────
  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateScrollState();
    el.addEventListener('scroll', updateScrollState, { passive: true });
    const ro = new ResizeObserver(updateScrollState);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', updateScrollState);
      ro.disconnect();
    };
  }, [loading, updateScrollState]);

  const scroll = (dir: 'left' | 'right') => {
    scrollRef.current?.scrollBy({
      left: dir === 'right' ? SCROLL_AMOUNT : -SCROLL_AMOUNT,
      behavior: 'smooth',
    });
  };

  // ── Open lightbox at a specific card ─────────────────────────
  const openAt = (globalIndex: number) => {
    setStartIndex(0);
    setSlides((prev) => [
      prev[globalIndex],
      ...prev.slice(0, globalIndex),
      ...prev.slice(globalIndex + 1),
    ]);
    setOpen(true);
  };

  // Nothing to show
  const noContent =
    !loading &&
    (videos === null || videos.length === 0) &&
    (images === null || images.length === 0);
  if (noContent) return null;

  const videoCount = videos?.length ?? 0;

  return (
    <motion.div
      id={`media-section-${messageId}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="w-full"
    >
      {/* Loading skeletons */}
      {loading && <MediaSkeleton />}

      {/* Loaded: single unified scroll row */}
      {!loading && (
        <div className="relative">
          {/* Left scroll arrow */}
          <ScrollBtn dir="left" visible={canLeft} onClick={() => scroll('left')} />

          {/* Edge fade — left */}
          {canLeft && (
            <div className="pointer-events-none absolute left-0 top-0 h-full w-10 bg-gradient-to-r from-base to-transparent z-[5]" />
          )}

          {/* Scrollable row */}
          <div
            ref={scrollRef}
            className="flex gap-2 overflow-x-auto scrollbar-none"
            style={{ scrollSnapType: 'x mandatory' }}
          >
            {/* ── Video cards ─────────────────────────────── */}
            {(videos ?? []).map((video, i) => (
              <motion.button
                key={`v-${i}`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22, delay: i * 0.05 }}
                onClick={() => openAt(i)}
                className="group relative flex-shrink-0 rounded-xl overflow-hidden border border-subtlest bg-raised focus:outline-none"
                style={{ width: VIDEO_W, height: CARD_H, scrollSnapAlign: 'start' }}
              >
                {/* Inset subtle border */}
                <div className="rounded-[inherit] pointer-events-none absolute inset-0 z-[1] border border-black/5 dark:border-white/5" />

                {/* Thumbnail */}
                <img
                  src={video.img_src}
                  alt={video.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />

                {/* Top: title on hover */}
                <div className="absolute inset-x-0 top-0 px-2.5 py-2 bg-gradient-to-b from-black/65 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 z-[2]">
                  <p className="text-left text-xs font-medium text-white line-clamp-1 font-sans">
                    {video.title}
                  </p>
                </div>

                {/* Bottom gradient + centred play button */}
                <div className="absolute inset-0 flex items-center justify-center z-[2]">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                  <div className="relative flex h-11 w-11 items-center justify-center rounded-full bg-black/50 backdrop-blur-sm transition-transform duration-200 group-hover:scale-110 group-active:scale-95">
                    <Play className="fill-white text-white ml-0.5" size={18} />
                  </div>
                </div>
              </motion.button>
            ))}

            {/* ── Image cards ─────────────────────────────── */}
            {(images ?? []).map((image, i) => (
              <motion.button
                key={`img-${i}`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22, delay: (videoCount + i) * 0.04 }}
                onClick={() => openAt(videoCount + i)}
                className="group relative flex-shrink-0 rounded-xl overflow-hidden border border-subtlest bg-raised focus:outline-none cursor-zoom-in"
                style={{ width: IMAGE_W, height: CARD_H, scrollSnapAlign: 'start' }}
              >
                {/* Inset border */}
                <div className="rounded-[inherit] pointer-events-none absolute inset-0 z-[1] border border-black/5 dark:border-white/5" />

                {/* Image */}
                <img
                  src={image.img_src}
                  alt={image.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                {/* Bottom: title on hover */}
                <div className="absolute inset-x-0 bottom-0 px-2.5 py-2 bg-gradient-to-t from-black/65 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 z-[2]">
                  <p className="text-left text-xs font-medium text-white line-clamp-1 font-sans">
                    {image.title}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>

          {/* Edge fade — right */}
          {canRight && (
            <div className="pointer-events-none absolute right-0 top-0 h-full w-10 bg-gradient-to-l from-base to-transparent z-[5]" />
          )}

          {/* Right scroll arrow */}
          <ScrollBtn dir="right" visible={canRight} onClick={() => scroll('right')} />
        </div>
      )}

      {/* ── Unified Lightbox ───────────────────────────────────── */}
      <Lightbox
        open={open}
        close={() => setOpen(false)}
        slides={slides}
        index={startIndex}
        on={{
          view: ({ index }) => {
            // Pause video when navigating away
            const prev = videoRefs.current[startIndex];
            if (prev?.contentWindow) {
              prev.contentWindow.postMessage(
                '{"event":"command","func":"pauseVideo","args":""}',
                '*',
              );
            }
            setStartIndex(index);
          },
        }}
        render={{
          slide: ({ slide }) => {
            if (slide.type !== 'video-slide') return undefined;
            const index = slides.findIndex((s) => s === slide);
            return (
              <div className="h-full w-full flex items-center justify-center">
                <iframe
                  src={`${slide.iframe_src}${slide.iframe_src.includes('?') ? '&' : '?'}enablejsapi=1`}
                  ref={(el) => { if (el) videoRefs.current[index] = el; }}
                  className="aspect-video max-h-[95vh] w-[95vw] rounded-2xl md:w-[80vw]"
                  allowFullScreen
                  allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                />
              </div>
            );
          },
        }}
      />
    </motion.div>
  );
};

export default MediaSection;
