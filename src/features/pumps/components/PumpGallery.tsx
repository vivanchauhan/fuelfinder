"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  ShieldCheck,
  X,
} from "lucide-react";

import { PhotosService } from "@/services";
import { usePumpPhotos } from "@/features/photos/hooks/queries";

interface PumpGalleryProps {
  pumpId: string;
  pumpName: string;
  isVerified: boolean;
}

export function PumpGallery({
  pumpId,
  pumpName,
  isVerified,
}: PumpGalleryProps) {
  const { data: photos, isLoading, error } = usePumpPhotos(pumpId);

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  /*
   * Keep the selected photo valid if the photo data changes.
   */
  useEffect(() => {
    if (!photos?.length) {
      setActiveIndex(0);
      return;
    }

    if (activeIndex >= photos.length) {
      setActiveIndex(photos.length - 1);
    }
  }, [photos, activeIndex]);

  /*
   * Keyboard navigation for fullscreen viewer.
   */
  useEffect(() => {
    if (!lightboxOpen || !photos?.length) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setLightboxOpen(false);
        return;
      }

      if (event.key === "ArrowLeft") {
        setActiveIndex((current) =>
          current === 0 ? photos.length - 1 : current - 1,
        );
      }

      if (event.key === "ArrowRight") {
        setActiveIndex((current) =>
          current === photos.length - 1 ? 0 : current + 1,
        );
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxOpen, photos]);

  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="aspect-video animate-pulse rounded-2xl bg-muted" />

        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="aspect-square animate-pulse rounded-lg bg-muted"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex aspect-video items-center justify-center rounded-2xl border">
        <div className="text-center">
          <ImageIcon className="mx-auto h-8 w-8 text-muted-foreground" />

          <p className="mt-2 text-sm text-muted-foreground">
            Unable to load station photos.
          </p>
        </div>
      </div>
    );
  }

  if (!photos?.length) {
    return (
      <div className="flex aspect-video items-center justify-center rounded-2xl bg-muted">
        <div className="text-center">
          <ImageIcon className="mx-auto h-10 w-10 text-muted-foreground" />

          <p className="mt-2 text-sm text-muted-foreground">
            No photos available
          </p>
        </div>
      </div>
    );
  }

  const activePhoto = photos[activeIndex];

  const activePhotoUrl = PhotosService.getPhotoUrl(activePhoto.storage_path);

  const goPrevious = () => {
    setActiveIndex((current) =>
      current === 0 ? photos.length - 1 : current - 1,
    );
  };

  const goNext = () => {
    setActiveIndex((current) =>
      current === photos.length - 1 ? 0 : current + 1,
    );
  };

  return (
    <>
      <div className="space-y-3">
        {/* Main gallery */}
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-muted">
          <div className="group relative h-full w-full">
            {/* Main image */}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="absolute inset-0 z-0 block h-full w-full cursor-zoom-in"
              aria-label={`Open ${pumpName} photo fullscreen`}
            >
              <Image
                src={activePhotoUrl}
                alt={`${pumpName} photo ${activeIndex + 1}`}
                fill
                priority={activeIndex === 0}
                className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                sizes="(max-width: 1024px) 100vw, 65vw"
              />
            </button>

            {/* Verified badge */}
            {isVerified && (
              <div className="pointer-events-none absolute right-4 top-4 z-10 flex items-center gap-1.5 rounded-full bg-background/95 px-3 py-1.5 text-sm font-medium shadow backdrop-blur">
                <ShieldCheck className="h-4 w-4 text-green-600" />
                Verified
              </div>
            )}

            {/* Photo counter */}
            {photos.length > 1 && (
              <div className="pointer-events-none absolute bottom-4 right-4 z-10 rounded-full bg-black/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
                {activeIndex + 1} / {photos.length}
              </div>
            )}

            {/* Previous */}
            {photos.length > 1 && (
              <button
                type="button"
                onClick={goPrevious}
                className="absolute left-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/55 p-2.5 text-white opacity-0 transition-opacity hover:bg-black/75 group-hover:opacity-100 focus:opacity-100"
                aria-label="Previous photo"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}

            {/* Next */}
            {photos.length > 1 && (
              <button
                type="button"
                onClick={goNext}
                className="absolute right-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/55 p-2.5 text-white opacity-0 transition-opacity hover:bg-black/75 group-hover:opacity-100 focus:opacity-100"
                aria-label="Next photo"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}
          </div>
        </div>

        {/* Thumbnail gallery */}
        {photos.length > 1 && (
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
            {photos.map((photo, index) => {
              const photoUrl = PhotosService.getPhotoUrl(photo.storage_path);

              const isActive = index === activeIndex;

              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className={`relative aspect-square overflow-hidden rounded-lg bg-muted transition-all ${
                    isActive
                      ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                      : "hover:opacity-80"
                  }`}
                  aria-label={`View photo ${index + 1} of ${photos.length}`}
                  aria-current={isActive}
                >
                  <Image
                    src={photoUrl}
                    alt={`${pumpName} photo ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 25vw, 15vw"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Fullscreen lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`${pumpName} photo viewer`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setLightboxOpen(false);
            }
          }}
        >
          {/* Close */}
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-4 top-4 z-20 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20"
            aria-label="Close photo viewer"
          >
            <X className="h-6 w-6" />
          </button>

          {/* Previous */}
          {photos.length > 1 && (
            <button
              type="button"
              onClick={goPrevious}
              className="absolute left-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-8 w-8" />
            </button>
          )}

          {/* Fullscreen image */}
          <div className="relative h-[85vh] w-full max-w-6xl">
            <Image
              src={activePhotoUrl}
              alt={`${pumpName} photo ${activeIndex + 1}`}
              fill
              priority
              className="object-contain"
              sizes="100vw"
            />
          </div>

          {/* Next */}
          {photos.length > 1 && (
            <button
              type="button"
              onClick={goNext}
              className="absolute right-4 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
              aria-label="Next photo"
            >
              <ChevronRight className="h-8 w-8" />
            </button>
          )}

          {/* Counter */}
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-4 py-2 text-sm font-medium text-white">
            {activeIndex + 1} / {photos.length}
          </div>
        </div>
      )}
    </>
  );
}
