"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { buildCatalogSearchParams, readCatalogParams, totalPagesFromCount } from "@/utils/helpers";

export function Pagination({ count, limit }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = readCatalogParams(searchParams);
  const totalPages = totalPagesFromCount(count, limit);
  const page = Math.min(params.page, totalPages);

  function go(p) {
    const next = buildCatalogSearchParams({ ...params, page: p });
    const qs = next.toString();
    router.push(qs ? `/?${qs}` : "/");
  }

  if (totalPages <= 1) return null;

  const pages = [];
  const windowSize = 5;
  let start = Math.max(1, page - 2);
  let end = Math.min(totalPages, start + windowSize - 1);
  start = Math.max(1, end - windowSize + 1);
  for (let i = start; i <= end; i += 1) pages.push(i);

  return (
    <nav
      className="flex flex-wrap items-center justify-center gap-2 py-6"
      aria-label="Страницы каталога"
    >
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => go(page - 1)}
        className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition enabled:hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Назад
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => go(p)}
          className={`min-w-[2.25rem] rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
            p === page
              ? "bg-indigo-600 text-white shadow-sm"
              : "border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => go(page + 1)}
        className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition enabled:hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Вперёд
      </button>
      <span className="text-xs text-slate-500">
        Стр. {page} из {totalPages} · всего {count}
      </span>
    </nav>
  );
}
