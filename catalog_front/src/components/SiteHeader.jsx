"use client";

import Link from "next/link";
import { useState } from "react";
import { Cart } from "@/components/Cart";
import { CompareTable } from "@/components/CompareTable";
import { useCompare } from "@/context/CompareContext";

export function SiteHeader() {
  const { ids, clear, count } = useCompare();
  const [compareOpen, setCompareOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="text-lg font-bold tracking-tight text-slate-900">
            Каталог
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              disabled={count === 0}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 transition hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Сравнение
              {count > 0 && (
                <span className="ml-1 rounded-full bg-slate-900 px-2 py-0.5 text-xs text-white">
                  {count}
                </span>
              )}
            </button>
            <Cart />
          </div>
        </div>
      </header>
      {compareOpen && (
        <CompareTable ids={ids} onClose={() => setCompareOpen(false)} onClear={clear} />
      )}
    </>
  );
}
