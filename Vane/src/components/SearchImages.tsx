/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useRef, useState } from 'react';
import Lightbox from 'yet-another-react-lightbox';
import 'yet-another-react-lightbox/styles.css';
import { ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type Image = {
  url: string;
  img_src: string;
  title: string;
};

// ── Skeleton card while loading ──────────────────────────────────
const ImageSkeleton = ({ count = 4 }: { count?: number }) => (
  <div className="flex gap-2 overflow-hidden">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="flex-shrink-0 rounded-xl bg-subtle animate-pulse"
        style={{ width: 160, height: 112 }}
      />
    ))}
  </div>
);

const SearchImages = ({
  query,
  chatHistory,
  messageId,
}: {
  query: string;
  chatHistory: [string, string][];
  messageId: string;
}) => {
  const [images, setImages] = useState<Image[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [slides, setSlides] = useState<{ src: string }[]>([]);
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

        const res = await fetch('/api/images', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query,
            chatHistory,
            chatModel: { providerId: chatModelProvider, key: chatModel },
          }),
        });

        const data = await res.json();
        const imgs: Image[] = data.images ?? [];
        setImages(imgs);
        setSlides(imgs.map((img) => ({ src: img.img_src })));
      } catch {
        setImages([]);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [query, chatHistory]);

  const openAt = (i: number) => {
    setSlides((prev) => [prev[i], ...prev.slice(0, i), ...prev.slice(i + 1)]);
    setOpen(true);
  };

  if (!loading && images !== null && images.length === 0) return null;

  // Show first 4 images inline; rest via lightbox
  const SHOW = 4;
  const visibleImages = images?.slice(0, SHOW) ?? [];
  const hiddenCount = (images?.length ?? 0) - SHOW;

  return (
    <AnimatePresence>
      <motion.div
        id={`search-images-${messageId}`}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut', delay: 0.05 }}
        className="mb-1"
      >
        {/* Loading skeletons */}
        {loading && <ImageSkeleton count={4} />}

        {/* Loaded grid */}
        {!loading && images !== null && images.length > 0 && (
          <div className="relative flex items-center gap-2">
            {/* Scrollable image strip */}
            <div className="flex gap-2 overflow-x-auto scrollbar-none flex-1">
              {visibleImages.map((image, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2, delay: i * 0.05 }}
                  onClick={() => openAt(i)}
                  className="group relative flex-shrink-0 rounded-xl overflow-hidden border border-subtlest bg-raised focus:outline-none cursor-zoom-in"
                  style={{ width: 160, height: 112 }}
                >
                  {/* Inset border overlay */}
                  <div className="rounded-[inherit] pointer-events-none absolute inset-0 z-[1] border border-black/5 dark:border-white/5" />

                  {/* Image */}
                  <img
                    src={image.img_src}
                    alt={image.title}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />

                  {/* Title overlay on hover */}
                  <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/60 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 z-[2]">
                    <p className="text-left text-xs font-medium text-white line-clamp-1 font-sans">
                      {image.title}
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>

            {/* "More images" chevron pill */}
            {hiddenCount > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2, delay: 0.22 }}
                className="flex-shrink-0"
              >
                <button
                  type="button"
                  aria-label="More images"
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
        />
      </motion.div>
    </AnimatePresence>
  );
};

export default SearchImages;
