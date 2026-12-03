"use client";

import React, { useEffect, useRef, useState } from "react";

const COLS = 10;
const ROWS = 8;
const CELLS = Array.from({ length: COLS * ROWS }, (_, index) => {
  const row = Math.floor(index / COLS);
  const col = index % COLS;
  // Deterministic pseudo-random delay between 0ms and 620ms
  const seed = ((row * 37 + col * 53 + row * col * 11) % 29) * 22;
  return { id: index, delay: seed };
});

export function PixelReveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.22 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative h-full w-full">
      {children}

      {/* Pixel-by-pixel opening mask */}
      <div
        className="pointer-events-none absolute inset-0 z-20 grid motion-reduce:hidden"
        style={{
          gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
        }}
        aria-hidden="true"
      >
        {CELLS.map((cell) => (
          <span
            key={cell.id}
            className="bg-white transition-all duration-200 ease-out"
            style={{
              transitionDelay: revealed ? `${cell.delay}ms` : "0ms",
              opacity: revealed ? 0 : 1,
              transform: revealed ? "scale(0.65)" : "scale(1.02)",
            }}
          />
        ))}
      </div>
    </div>
  );
}
