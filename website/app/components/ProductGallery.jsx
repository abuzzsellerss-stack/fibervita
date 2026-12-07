'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';

export default function ProductGallery({
  images = [],
  captions = [],
  themeColor = '#FF6A00',
  softBg = '#FFF4DD',
  stickerText = '30 SACHETS',
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });

  const activeImage = images[selectedIndex] || images[0] || '/products/orange/Image 1.jpg';
  const activeCaption = captions[selectedIndex] || `Product View ${selectedIndex + 1}`;

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPos({ x, y });
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    setSelectedIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = (e) => {
    e.stopPropagation();
    setSelectedIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative' }}>
      {/* Main Image Frame - Neo-Brutalist Heritage Card */}
      <div
        onMouseEnter={() => setIsZoomed(true)}
        onMouseLeave={() => setIsZoomed(false)}
        onMouseMove={handleMouseMove}
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '1 / 1',
          background: softBg,
          border: '4px solid #171717',
          boxShadow: '10px 10px 0px #171717',
          overflow: 'hidden',
          cursor: isZoomed ? 'zoom-in' : 'default',
        }}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={activeImage}
            src={activeImage}
            alt={activeCaption}
            initial={{ opacity: 0.35, scale: 0.98 }}
            animate={{ opacity: 1, scale: isZoomed ? 1.95 : 1 }}
            exit={{ opacity: 0.35 }}
            transition={{ duration: isZoomed ? 0.05 : 0.25 }}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
              pointerEvents: 'none',
              display: 'block',
            }}
          />
        </AnimatePresence>

        {/* Top-Left Rotated Sticker Badge */}
        <div
          style={{
            position: 'absolute',
            top: '16px',
            left: '16px',
            background: '#2D114D',
            color: '#FFA107',
            border: '3px solid #171717',
            boxShadow: '4px 4px 0px #171717',
            padding: '6px 14px',
            fontWeight: 900,
            fontSize: '0.82rem',
            letterSpacing: '0.06em',
            transform: 'rotate(-3deg)',
            zIndex: 4,
            pointerEvents: 'none',
          }}
        >
          {stickerText}
        </div>

        {/* Left / Right Navigation Arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              aria-label="Previous image"
              style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '40px',
                height: '40px',
                background: '#FAF7F2',
                border: '3px solid #171717',
                boxShadow: '3px 3px 0px #171717',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 5,
                color: '#171717',
              }}
            >
              <ChevronLeft size={20} strokeWidth={3} />
            </button>
            <button
              onClick={handleNext}
              aria-label="Next image"
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '40px',
                height: '40px',
                background: '#FAF7F2',
                border: '3px solid #171717',
                boxShadow: '3px 3px 0px #171717',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 5,
                color: '#171717',
              }}
            >
              <ChevronRight size={20} strokeWidth={3} />
            </button>
          </>
        )}

        {/* Bottom Caption & Zoom Pill */}
        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            left: '12px',
            right: '12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
            pointerEvents: 'none',
            zIndex: 4,
          }}
        >
          <span
            style={{
              background: '#171717',
              color: '#FAF7F2',
              padding: '5px 12px',
              fontSize: '0.78rem',
              fontWeight: 700,
              letterSpacing: '0.03em',
            }}
          >
            {selectedIndex + 1}/{images.length} • {activeCaption}
          </span>
          <span
            className="pdp-hide-mobile-cta"
            style={{
              background: '#FFFFFF',
              border: '2px solid #171717',
              padding: '4px 10px',
              fontSize: '0.75rem',
              fontWeight: 800,
              color: '#171717',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
            }}
          >
            <ZoomIn size={14} /> HOVER TO ZOOM
          </span>
        </div>
      </div>

      {/* Thumbnails Row */}
      {images.length > 1 && (
        <div
          style={{
            display: 'flex',
            gap: '12px',
            overflowX: 'auto',
            padding: '6px 4px 10px 2px',
            scrollbarWidth: 'thin',
          }}
        >
          {images.map((img, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <motion.button
                key={idx}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setSelectedIndex(idx)}
                style={{
                  flex: '0 0 76px',
                  height: '76px',
                  background: '#FFFFFF',
                  border: isSelected ? `4px solid ${themeColor}` : '3px solid #171717',
                  boxShadow: isSelected ? `4px 4px 0px ${themeColor}` : '3px 3px 0px #171717',
                  padding: '2px',
                  cursor: 'pointer',
                  opacity: isSelected ? 1 : 0.78,
                  transition: 'opacity 0.2s',
                }}
              >
                <img
                  src={img}
                  alt={captions[idx] || `View ${idx + 1}`}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}
