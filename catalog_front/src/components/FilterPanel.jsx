"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchCategoriesSample, getApiErrorMessage } from "@/services/api";
import { notifyError } from "@/components/Notifications";
import { buildCatalogSearchParams, readCatalogParams } from "@/utils/helpers";

export function FilterPanel() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = readCatalogParams(searchParams);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const c = await fetchCategoriesSample();
        if (!cancelled) setCategories(c);
      } catch (e) {
        notifyError(getApiErrorMessage(e));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function push(next) {
    const p = buildCatalogSearchParams({ ...params, ...next, page: 1 });
    const qs = p.toString();
    router.push(qs ? `/?${qs}` : "/");
  }

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
      <h2 className="text-sm font-semibold text-slate-900">Фильтры</h2>
      <div className="mt-4 space-y-4">
        <div>
          <label className="text-xs font-medium text-slate-600" htmlFor="cat">
            Категория
          </label>
          <select
            id="cat"
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
            value={params.category || ""}
            onChange={(e) =>
              push({ category: e.target.value || undefined })
            }
          >
            <option value="">Все</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs font-medium text-slate-600" htmlFor="minp">
              Цена от
            </label>
            <input
              id="minp"
              type="number"
              min={0}
              inputMode="numeric"
              placeholder="0"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
              value={params.min_price || ""}
              onChange={(e) =>
                push({ min_price: e.target.value || undefined })
              }
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600" htmlFor="maxp">
              Цена до
            </label>
            <input
              id="maxp"
              type="number"
              min={0}
              inputMode="numeric"
              placeholder="∞"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
              value={params.max_price || ""}
              onChange={(e) =>
                push({ max_price: e.target.value || undefined })
              }
            />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-600" htmlFor="sort">
            Сортировка
          </label>
          <select
            id="sort"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
            value={`${params.sort_by}-${params.sort_order}`}
            onChange={(e) => {
              const [sort_by, sort_order] = e.target.value.split("-");
              push({ sort_by, sort_order });
            }}
          >
            <option value="name-asc">Название ↑</option>
            <option value="name-desc">Название ↓</option>
            <option value="price-asc">Цена ↑</option>
            <option value="price-desc">Цена ↓</option>
          </select>
        </div>
        <button
          type="button"
          className="w-full rounded-lg border border-slate-200 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          onClick={() => router.push("/")}
        >
          Сбросить
        </button>
      </div>
    </aside>
  );
}
