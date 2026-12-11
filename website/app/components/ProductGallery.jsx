'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, X, Maximize2 } from 'lucide-react';

export default function ProductGallery({
  images = [],
  captions = [],
  themeColor = '#FF6A00',
  softBg = '#FFF4DD',
  stickerText = '30 SACHETS',
}) {
  const safeImages = images.length > 0 ? images : ['/products/orange/Image 1.jpg'];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isHoverZoomed, setIsHoverZoomed] = useState(false);
  const [hoverPos, setHoverPos] = useState({ x: 50, y: 50 });

  // Fullscreen tap/pinch/pan zoom lightbox (works cleanly on mobile & desktop)
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxScale, setLightboxScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [swipeOffset, setSwipeOffset] = useState(0);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, baseX: 0, baseY: 0, moved: false });
  const pinchRef = useRef({ active: false, startDist: 0, startScale: 1 });
  const lightboxSwipeRef = useRef({ active: false, startX: 0, startY: 0, dx: 0, dy: 0 });

  const trackRef = useRef(null);
  const thumbsRef = useRef(null);
  const lastTapRef = useRef(0);
  const swipeMovedRef = useRef(false);
  const touchStartRef = useRef({ x: 0, y: 0 });

  const activeCaption = captions[selectedIndex] || `Product View ${selectedIndex + 1}`;

  const scrollToIndex = useCallback(
    (idx, behavior = 'smooth') => {
      const clamped = Math.max(0, Math.min(safeImages.length - 1, idx));
      setSelectedIndex(clamped);
      const track = trackRef.current;
      if (track) {
        track.scrollTo({ left: clamped * track.clientWidth, behavior });
      }
    },
    [safeImages.length]
  );

  // Sync thumbnail strip horizontally without scrolling the page vertically
  useEffect(() => {
    const strip = thumbsRef.current;
    if (!strip) return;
    const btn = strip.children[selectedIndex];
    if (!btn) return;
    const targetLeft = btn.offsetLeft - strip.clientWidth / 2 + btn.clientWidth / 2;
    strip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [selectedIndex]);

  // Keep slide aligned on orientation/resize change
  useEffect(() => {
    const onResize = () => {
      const track = trackRef.current;
      if (track) {
        track.scrollTo({ left: selectedIndex * track.clientWidth, behavior: 'auto' });
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [selectedIndex]);

  // Lock background scroll and bind Escape/Arrow keys when lightbox is open
  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') {
        const next = selectedIndex === 0 ? safeImages.length - 1 : selectedIndex - 1;
        setLightboxScale(1);
        setPan({ x: 0, y: 0 });
        scrollToIndex(next, 'auto');
      }
      if (e.key === 'ArrowRight') {
        const next = selectedIndex === safeImages.length - 1 ? 0 : selectedIndex + 1;
        setLightboxScale(1);
        setPan({ x: 0, y: 0 });
        scrollToIndex(next, 'auto');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen, selectedIndex, safeImages.length, scrollToIndex]);

  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    const idx = Math.round(track.scrollLeft / track.clientWidth);
    if (idx !== selectedIndex && idx >= 0 && idx < safeImages.length) {
      setSelectedIndex(idx);
    }
  };

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    setHoverPos({
      x: Math.max(0, Math.min(100, ((e.clientX - left) / width) * 100)),
      y: Math.max(0, Math.min(100, ((e.clientY - top) / height) * 100)),
    });
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    const nextIdx = selectedIndex === 0 ? safeImages.length - 1 : selectedIndex - 1;
    scrollToIndex(nextIdx);
  };

  const handleNext = (e) => {
    e.stopPropagation();
    const nextIdx = selectedIndex === safeImages.length - 1 ? 0 : selectedIndex + 1;
    scrollToIndex(nextIdx);
  };

  const openLightbox = () => {
    setIsHoverZoomed(false);
    setLightboxScale(1);
    setPan({ x: 0, y: 0 });
    setSwipeOffset(0);
    setLightboxOpen(true);
  };

  const stepLightboxImage = useCallback(
    (delta) => {
      if (safeImages.length <= 1) return;
      const next = (selectedIndex + delta + safeImages.length) % safeImages.length;
      setLightboxScale(1);
      setPan({ x: 0, y: 0 });
      setSwipeOffset(0);
      scrollToIndex(next, 'auto');
    },
    [safeImages.length, selectedIndex, scrollToIndex]
  );

  const cycleLightboxZoom = () => {
    setSwipeOffset(0);
    if (lightboxScale < 1.5) {
      setLightboxScale(2.2);
    } else if (lightboxScale < 2.6) {
      setLightboxScale(3);
    } else {
      setLightboxScale(1);
      setPan({ x: 0, y: 0 });
    }
  };

  const clampPan = (x, y, scale) => {
    const maxOffset = Math.max(0, (scale - 1) * 180);
    return {
      x: Math.max(-maxOffset, Math.min(maxOffset, x)),
      y: Math.max(-maxOffset, Math.min(maxOffset, y)),
    };
  };

  const handleLightboxTouchStart = (e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = {
        active: true,
        startDist: Math.hypot(dx, dy) || 1,
        startScale: lightboxScale,
      };
      dragRef.current.active = false;
      lightboxSwipeRef.current.active = false;
      setSwipeOffset(0);
      return;
    }
    if (e.touches.length === 1) {
      const t = e.touches[0];
      if (lightboxScale > 1.05) {
        dragRef.current = {
          active: true,
          startX: t.clientX,
          startY: t.clientY,
          baseX: pan.x,
          baseY: pan.y,
          moved: false,
        };
        lightboxSwipeRef.current.active = false;
      } else {
        dragRef.current.active = false;
        lightboxSwipeRef.current = {
          active: true,
          startX: t.clientX,
          startY: t.clientY,
          dx: 0,
          dy: 0,
        };
      }
    }
  };

  const handleLightboxTouchMove = (e) => {
    if (e.touches.length === 2 && pinchRef.current.active) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const nextScale = Math.max(1, Math.min(3.5, (dist / pinchRef.current.startDist) * pinchRef.current.startScale));
      setLightboxScale(nextScale);
      if (nextScale <= 1.02) {
        setPan({ x: 0, y: 0 });
      } else {
        setPan((prev) => clampPan(prev.x, prev.y, nextScale));
      }
      return;
    }
    if (e.touches.length === 1 && dragRef.current.active && lightboxScale > 1.05) {
      e.preventDefault();
      const t = e.touches[0];
      const dx = t.clientX - dragRef.current.startX;
      const dy = t.clientY - dragRef.current.startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragRef.current.moved = true;
      setPan(clampPan(dragRef.current.baseX + dx, dragRef.current.baseY + dy, lightboxScale));
      return;
    }
    if (e.touches.length === 1 && lightboxSwipeRef.current.active && lightboxScale <= 1.05) {
      const t = e.touches[0];
      const dx = t.clientX - lightboxSwipeRef.current.startX;
      const dy = t.clientY - lightboxSwipeRef.current.startY;
      lightboxSwipeRef.current.dx = dx;
      lightboxSwipeRef.current.dy = dy;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 6) {
        e.preventDefault();
        setSwipeOffset(dx);
      }
    }
  };

  const handleLightboxTouchEnd = (e) => {
    if (e.touches.length < 2) {
      pinchRef.current.active = false;
    }
    if (e.touches.length === 0) {
      if (lightboxSwipeRef.current.active && lightboxScale <= 1.05) {
        const { dx, dy } = lightboxSwipeRef.current;
        lightboxSwipeRef.current.active = false;
        setSwipeOffset(0);
        if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 0.9 && safeImages.length > 1) {
          stepLightboxImage(dx < 0 ? 1 : -1);
          lastTapRef.current = 0;
          return;
        }
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
          const now = Date.now();
          if (now - lastTapRef.current < 280) {
            cycleLightboxZoom();
            lastTapRef.current = 0;
          } else {
            lastTapRef.current = now;
          }
        }
        return;
      }

      const wasMoved = dragRef.current.moved;
      dragRef.current.active = false;
      if (!wasMoved) {
        const now = Date.now();
        if (now - lastTapRef.current < 280) {
          cycleLightboxZoom();
          lastTapRef.current = 0;
        } else {
          lastTapRef.current = now;
        }
      }
    }
  };

  const handleLightboxMouseDown = (e) => {
    if (lightboxScale <= 1) return;
    e.preventDefault();
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      baseX: pan.x,
      baseY: pan.y,
      moved: false,
    };
  };

  const handleLightboxMouseMove = (e) => {
    if (!dragRef.current.active || lightboxScale <= 1) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragRef.current.moved = true;
    setPan(clampPan(dragRef.current.baseX + dx, dragRef.current.baseY + dy, lightboxScale));
  };

  const handleLightboxMouseUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div className="pdp-gallery-root">
      {/* Main Image Frame - Swipeable Scroll-Snap Track + Hover/Tap Zoom */}
      <div
        className="pdp-gallery-frame"
        onMouseEnter={(e) => {
          if (e.pointerType !== 'touch') setIsHoverZoomed(true);
        }}
        onMouseLeave={() => setIsHoverZoomed(false)}
        onMouseMove={handleMouseMove}
        style={{ background: softBg }}
      >
        <div
          ref={trackRef}
          className="pdp-gallery-track"
          onScroll={handleTrackScroll}
          onTouchStart={(e) => {
            if (e.touches[0]) {
              swipeMovedRef.current = false;
              touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
            }
          }}
          onTouchMove={(e) => {
            if (e.touches[0]) {
              const dx = Math.abs(e.touches[0].clientX - touchStartRef.current.x);
              const dy = Math.abs(e.touches[0].clientY - touchStartRef.current.y);
              if (dx > 8 || dy > 8) swipeMovedRef.current = true;
            }
          }}
        >
          {safeImages.map((imgSrc, idx) => {
            const isCurrent = idx === selectedIndex;
            const zoomedThis = isCurrent && isHoverZoomed;
            return (
              <div
                key={`${imgSrc}-${idx}`}
                className="pdp-gallery-slide"
                onClick={() => {
                  if (!swipeMovedRef.current) openLightbox();
                }}
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${captions[idx] || `Product View ${idx + 1}`}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openLightbox();
                  }
                }}
              >
                <img
                  src={imgSrc}
                  alt={captions[idx] || `Product View ${idx + 1}`}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                  decoding="async"
                  draggable={false}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    display: 'block',
                    transformOrigin: `${hoverPos.x}% ${hoverPos.y}%`,
                    transform: zoomedThis ? 'scale(1.95)' : 'scale(1)',
                    transition: zoomedThis ? 'transform 0.05s linear' : 'transform 0.25s ease',
                    userSelect: 'none',
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Top-Left Rotated Sticker Badge */}
        <div className="pdp-gallery-sticker">{stickerText}</div>

        {/* Top-Right Always-Available Zoom Trigger */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openLightbox();
          }}
          aria-label="Open full-screen zoom"
          className="pdp-gallery-zoom-btn"
        >
          <Maximize2 size={15} strokeWidth={2.6} />
          <span>ZOOM</span>
        </button>

        {/* Left / Right Navigation Arrows */}
        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous image"
              className="pdp-gallery-arrow pdp-gallery-arrow-prev"
            >
              <ChevronLeft size={20} strokeWidth={3} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next image"
              className="pdp-gallery-arrow pdp-gallery-arrow-next"
            >
              <ChevronRight size={20} strokeWidth={3} />
            </button>
          </>
        )}

        {/* Bottom Caption & Swipe/Zoom Hint */}
        <div className="pdp-gallery-bottom-bar">
          <span className="pdp-gallery-caption-pill">
            {selectedIndex + 1}/{safeImages.length} • {activeCaption}
          </span>
          <span className="pdp-gallery-hint-pill pdp-hide-mobile-cta">
            <ZoomIn size={13} /> HOVER OR CLICK TO ZOOM
          </span>
        </div>
      </div>

      {/* Scrollable Thumbnails Row */}
      {safeImages.length > 1 && (
        <div ref={thumbsRef} className="pdp-gallery-thumbs" role="tablist" aria-label="Product image thumbnails">
          {safeImages.map((img, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={`${img}-thumb-${idx}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`View image ${idx + 1}: ${captions[idx] || ''}`}
                onClick={() => scrollToIndex(idx)}
                className="pdp-gallery-thumb-btn"
                style={{
                  border: isSelected ? `4px solid ${themeColor}` : '3px solid #171717',
                  boxShadow: isSelected ? `4px 4px 0px ${themeColor}` : '3px 3px 0px #171717',
                  opacity: isSelected ? 1 : 0.78,
                }}
              >
                <img
                  src={img}
                  alt={captions[idx] || `View ${idx + 1}`}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Pinch / Double-Tap / Drag Zoom Lightbox */}
      {lightboxOpen && (
        <div
          className="pdp-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Product image zoom viewer"
          onClick={() => setLightboxOpen(false)}
        >
          <div className="pdp-lightbox-topbar" onClick={(e) => e.stopPropagation()}>
            <div className="pdp-lightbox-counter">
              {selectedIndex + 1}/{safeImages.length} • {activeCaption}
            </div>
            <div className="pdp-lightbox-actions">
              <button
                type="button"
                className="pdp-lightbox-btn"
                onClick={() => {
                  const next = Math.max(1, Number((lightboxScale - 0.6).toFixed(2)));
                  setLightboxScale(next);
                  if (next <= 1) setPan({ x: 0, y: 0 });
                  else setPan((prev) => clampPan(prev.x, prev.y, next));
                }}
                aria-label="Zoom out"
              >
                <ZoomOut size={17} />
              </button>
              <button
                type="button"
                className="pdp-lightbox-btn"
                onClick={cycleLightboxZoom}
                aria-label="Cycle zoom level"
              >
                {lightboxScale.toFixed(1)}×
              </button>
              <button
                type="button"
                className="pdp-lightbox-btn"
                onClick={() => {
                  const next = Math.min(3.5, Number((lightboxScale + 0.6).toFixed(2)));
                  setLightboxScale(next);
                }}
                aria-label="Zoom in"
              >
                <ZoomIn size={17} />
              </button>
              <button
                type="button"
                className="pdp-lightbox-btn pdp-lightbox-close"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close zoom viewer"
              >
                <X size={19} strokeWidth={3} />
              </button>
            </div>
          </div>

          <div
            className="pdp-lightbox-stage"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleLightboxTouchStart}
            onTouchMove={handleLightboxTouchMove}
            onTouchEnd={handleLightboxTouchEnd}
            onMouseDown={handleLightboxMouseDown}
            onMouseMove={handleLightboxMouseMove}
            onMouseUp={handleLightboxMouseUp}
            onMouseLeave={handleLightboxMouseUp}
            onDoubleClick={cycleLightboxZoom}
          >
            <img
              src={safeImages[selectedIndex]}
              alt={activeCaption}
              draggable={false}
              style={{
                maxWidth: '94vw',
                maxHeight: '76vh',
                objectFit: 'contain',
                transform: `translate3d(${(lightboxScale > 1.05 ? pan.x : swipeOffset)}px, ${lightboxScale > 1.05 ? pan.y : 0}px, 0) scale(${lightboxScale})`,
                transition: dragRef.current.active || pinchRef.current.active || lightboxSwipeRef.current.active ? 'none' : 'transform 0.18s ease-out',
                cursor: lightboxScale > 1 ? 'grab' : 'zoom-in',
                userSelect: 'none',
                touchAction: 'none',
              }}
            />

            {safeImages.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image in zoom viewer"
                  className="pdp-lightbox-nav pdp-lightbox-prev"
                  onTouchStart={(e) => e.stopPropagation()}
                  onTouchEnd={(e) => e.stopPropagation()}
                  onClick={() => stepLightboxImage(-1)}
                >
                  <ChevronLeft size={22} strokeWidth={3} />
                </button>
                <button
                  type="button"
                  aria-label="Next image in zoom viewer"
                  className="pdp-lightbox-nav pdp-lightbox-next"
                  onTouchStart={(e) => e.stopPropagation()}
                  onTouchEnd={(e) => e.stopPropagation()}
                  onClick={() => stepLightboxImage(1)}
                >
                  <ChevronRight size={22} strokeWidth={3} />
                </button>
              </>
            )}
          </div>

          <div className="pdp-lightbox-hint" onClick={(e) => e.stopPropagation()}>
            {lightboxScale > 1.05
              ? 'Drag to pan • Pinch or double-tap to zoom'
              : 'Swipe left/right to switch • Pinch or double-tap to zoom'}
          </div>
        </div>
      )}
    </div>
  );
}
