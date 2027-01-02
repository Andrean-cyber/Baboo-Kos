"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const STORAGE_KEY = "promoJanuariClosedAt";
const HIDE_DURATION_MS = 24 * 60 * 60 * 1000; // 1 hari
const OPEN_DELAY_MS = 600;
const DRAG_CLICK_THRESHOLD = 6;
const EDGE_MARGIN = 12;

const WIDGET_WIDTH = 180; // lebar widget (ubah kalau mau lebih besar)

// Kotak komposisi yang membungkus title + elang + sayap + podium
const COMP_W = 510;
const COMP_H = 536;
const WIDGET_HEIGHT = Math.round(WIDGET_WIDTH * (COMP_H / COMP_W));

// x, y = pojok kiri atas; w, h = ukuran gambar (skala 510x536).
const LAYERS = {
  title:  { src: "/popup/januari/title.webp",  x: 100,  y: -10,  w: 300, h: 326 },
  podium: { src: "/popup/januari/podium.webp", x: 10,  y: 301, w: 500, h: 235 },
  dumbble:  { src: "/popup/januari/dumbble.webp",  x: 139, y: 210, w: 220, h: 68 },
  person:  { src: "/popup/januari/person.webp",  x: 140, y: 210, w: 220, h: 185 },
};

type Layer = (typeof LAYERS)[keyof typeof LAYERS];

function PromoImage({
  layer,
  className = "",
  alt = "",
  onReady,
}: {
  layer: Layer;
  className?: string;
  alt?: string;
  onReady: () => void;
}) {
  return (
    <Image
      src={layer.src}
      alt={alt}
      width={layer.w * 2}
      height={layer.h * 2}
      className={`pointer-events-none absolute h-auto select-none ${className}`}
      style={{
        left: `${(layer.x / COMP_W) * 100}%`,
        top: `${(layer.y / COMP_H) * 100}%`,
        width: `${(layer.w / COMP_W) * 100}%`,
      }}
      draggable={false}
      sizes={`${Math.ceil((layer.w / COMP_W) * WIDGET_WIDTH)}px`}
      priority
      onLoad={onReady}
      onError={onReady}
    />
  );
}

export default function PopUpPromo() {
  const [isOpen, setIsOpen] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  // Animasi baru dimulai setelah semua gambar selesai dimuat
  const [loadedCount, setLoadedCount] = useState(0);
  const ready = loadedCount >= Object.keys(LAYERS).length;
  const handleReady = () => setLoadedCount((n) => n + 1);

  const dragState = useRef({
    dragging: false,
    startClientX: 0,
    startClientY: 0,
    startX: 0,
    startY: 0,
    moved: 0,
  });

  useEffect(() => {
    const isDev = process.env.NODE_ENV === "development";

    if (!isDev) {
      const lastClosed = localStorage.getItem(STORAGE_KEY);
      if (lastClosed && Date.now() - Number(lastClosed) < HIDE_DURATION_MS) {
        return;
      }
    }

    const timer = setTimeout(() => {
      setPos({
        x: window.innerWidth - WIDGET_WIDTH - EDGE_MARGIN,
        y: window.innerHeight - WIDGET_HEIGHT - EDGE_MARGIN - 72,
      });
      setIsOpen(true);
    }, OPEN_DELAY_MS);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem(STORAGE_KEY, Date.now().toString());
  };

  const clamp = (value: number, size: number, viewportSize: number) => {
    const min = EDGE_MARGIN;
    const max = viewportSize - size - EDGE_MARGIN;
    return Math.min(Math.max(value, min), Math.max(min, max));
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (!pos) return;
    dragState.current = {
      dragging: true,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startX: pos.x,
      startY: pos.y,
      moved: 0,
    };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragState.current.dragging) return;
    const deltaX = e.clientX - dragState.current.startClientX;
    const deltaY = e.clientY - dragState.current.startClientY;
    dragState.current.moved = Math.max(
      dragState.current.moved,
      Math.hypot(deltaX, deltaY),
    );

    setPos({
      x: clamp(dragState.current.startX + deltaX, WIDGET_WIDTH, window.innerWidth),
      y: clamp(dragState.current.startY + deltaY, WIDGET_HEIGHT, window.innerHeight),
    });
  };

  const onPointerUp = () => {
    dragState.current.dragging = false;
  };

  // Cegah navigasi kalau user sedang menggeser widget
  const onClickCapture = (e: React.MouseEvent) => {
    if (dragState.current.moved > DRAG_CLICK_THRESHOLD) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  if (!isOpen || !pos) return null;

  return (
    <div
      className={`fixed z-50 select-none touch-none ${ready ? "" : "invisible"}`}
      style={{ left: pos.x, top: pos.y, width: WIDGET_WIDTH }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      role="dialog"
      aria-label="Popup Promo"
    >
      <div className="relative cursor-grab active:cursor-grabbing">
        <button
          onClick={handleClose}
          aria-label="Tutup popup"
          className="absolute -right-2 -top-2 z-20 rounded-full bg-white p-1 shadow-md transition-colors hover:bg-gray-100"
        >
          <X className="h-4 w-4 text-gray-700" />
        </button>

        <Link
          href="/simulation"
          onClick={onClickCapture}
          className="relative block leading-none"
          draggable={false}
          style={{ width: WIDGET_WIDTH, height: WIDGET_HEIGHT }}
        >
          {/* Urutan = tumpukan: yang ditulis pertama ada di paling belakang */}
          <PromoImage
            layer={LAYERS.title}
            className={ready ? "promo-title" : ""}
            onReady={handleReady}
            alt="Flash Sale 20% Discount"
          />

          <PromoImage
            layer={LAYERS.podium}
            className={ready ? "promo-podium" : ""}
            onReady={handleReady}
          />

          {/* Person dan dumbble muncul bareng, lalu hanya dumbble yang bergerak */}
          <div className={`absolute inset-0 ${ready ? "promo-person" : ""}`}>
            <PromoImage layer={LAYERS.person} onReady={handleReady} />
            <PromoImage
              layer={LAYERS.dumbble}
              className={ready ? "promo-dumbble" : ""}
              onReady={handleReady}
            />
          </div>
        </Link>
      </div>
    </div>
  );
}
