"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ZoomIn, Share2 } from "lucide-react";

// The ProductImageGallery component expects an array of image URLs as per the Product model's "images" field.
interface ProductImageGalleryProps {
  images: string[];
}

export default function ProductImageGallery({ images }: ProductImageGalleryProps) {
  const [currentImage, setCurrentImage] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);

  // Go to the next image in the gallery
  const nextImage = () => {
    setCurrentImage((prev) => (prev + 1) % images.length);
  };

  // Go to the previous image in the gallery
  const prevImage = () => {
    setCurrentImage((prev) => (prev - 1 + images.length) % images.length);
  };

  // If no images are provided, render a placeholder
  if (!images || images.length === 0) {
    return (
      <div className="flex items-center justify-center bg-neutral-100 rounded-2xl aspect-square shadow-luxury">
        <span className="text-neutral-400 text-lg">No Image Available</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative bg-white rounded-2xl overflow-hidden shadow-luxury">
        <div className="aspect-square relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`http://localhost:5000${images[currentImage]}`}
            alt={`Product image ${currentImage + 1}`}
            className="w-full h-full object-cover object-top"
          />

          {/* Navigation Arrows */}
          {images.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute cursor-pointer left-4 top-1/2 transform -translate-y-1/2 p-2 bg-white/80 backdrop-blur-sm hover:bg-white rounded-full transition-all duration-300 shadow-luxury"
                type="button"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-5 w-5 text-neutral-700" />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-4 cursor-pointer top-1/2 transform -translate-y-1/2 p-2 bg-white/80 backdrop-blur-sm hover:bg-white rounded-full transition-all duration-300 shadow-luxury"
                type="button"
                aria-label="Next image"
              >
                <ChevronRight className="h-5 w-5 text-neutral-700" />
              </button>
            </>
          )}

          {/* Action Buttons */}
          <div className="absolute top-4 right-4 flex space-x-2">
            <button
              onClick={() => setIsZoomed(true)}
              className="p-2 cursor-pointer bg-white/80 backdrop-blur-sm hover:bg-white rounded-full transition-all duration-300 shadow-luxury"
              type="button"
              aria-label="Zoom image"
            >
              <ZoomIn className="h-5 w-5 text-neutral-700" />
            </button>
            <button
              className="p-2 bg-white/80 cursor-pointer backdrop-blur-sm hover:bg-white rounded-full transition-all duration-300 shadow-luxury"
              type="button"
              aria-label="Share image"
              onClick={() => {
                if (typeof window !== "undefined" && navigator.share) {
                  navigator.share({
                    title: "Check out this product",
                    url: images[currentImage],
                  });
                } else {
                  window.open(images[currentImage], "_blank");
                }
              }}
            >
              <Share2 className="h-5 w-5 text-neutral-700" />
            </button>
          </div>

          {/* Image Counter */}
          {images.length > 1 && (
            <div className="absolute bottom-4 left-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
              {currentImage + 1} / {images.length}
            </div>
          )}
        </div>
      </div>

      {/* Thumbnail Grid */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => setCurrentImage(index)}
              className={`aspect-square cursor-pointer rounded-lg overflow-hidden transition-all duration-300 ${
                index === currentImage
                  ? "ring-2 ring-gold-500 shadow-luxury"
                  : "hover:shadow-luxury"
              }`}
              type="button"
              aria-label={`Show image ${index + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`http://localhost:5000${image}`}
                alt={`Thumbnail ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Zoom Modal */}
      {isZoomed && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <button
            onClick={() => setIsZoomed(false)}
            className="absolute top-4 right-4 text-white hover:text-gold-300 transition-colors duration-300"
            type="button"
            aria-label="Close zoom"
          >
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <motion.img
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            src={`http://localhost:5000${images[currentImage]}`}
            alt="Zoomed product image"
            className="max-w-full max-h-full object-contain"
          />
        </div>
      )}
    </div>
  );
}