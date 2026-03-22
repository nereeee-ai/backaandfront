"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FixedSizeList as List } from "react-window";
import { ProductCard } from "@/components/ProductCard";

function columnsForWidth(w) {
  if (w >= 1024) return 3;
  if (w >= 640) return 2;
  return 1;
}

export function ProductList({ products }) {
  const containerRef = useRef(null);
  const [size, setSize] = useState({ width: 360, height: 520 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const width = el.clientWidth || 360;
      const vh = typeof window !== "undefined" ? window.innerHeight : 800;
      setSize({
        width,
        height: Math.min(720, Math.max(400, vh - 220)),
      });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const cols = useMemo(() => columnsForWidth(size.width), [size.width]);
  const rowCount = Math.ceil(products.length / cols) || 1;
  const gap = 16;
  const rowHeight = cols === 1 ? 440 : cols === 2 ? 420 : 400;

  const Row = useCallback(
    ({ index, style }) => {
      const start = index * cols;
      const slice = products.slice(start, start + cols);
      return (
        <div
          style={{
            ...style,
            paddingBottom: gap,
            boxSizing: "border-box",
          }}
        >
          <div
            className="grid h-full"
            style={{
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              gap,
            }}
          >
            {slice.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
            {slice.length < cols &&
              Array.from({ length: cols - slice.length }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
          </div>
        </div>
      );
    },
    [cols, products]
  );

  if (!products.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 py-20 text-center text-slate-600">
        Нет товаров по выбранным условиям.
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full">
      <List
        height={size.height}
        itemCount={rowCount}
        itemSize={rowHeight}
        width={size.width}
        overscanCount={2}
      >
        {Row}
      </List>
    </div>
  );
}
