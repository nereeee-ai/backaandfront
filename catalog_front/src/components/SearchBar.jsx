"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  buildCatalogSearchParams,
  debounce,
  readCatalogParams,
} from "@/utils/helpers";
import { fetchSearchSuggestions, getApiErrorMessage } from "@/services/api";
import { notifyError } from "@/components/Notifications";

export function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = readCatalogParams(searchParams);
  const [value, setValue] = useState(params.search || "");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const wrapRef = useRef(null);

  useEffect(() => {
    setValue(params.search || "");
  }, [params.search]);

  const runSuggest = useCallback(async (q) => {
    if (!q.trim()) {
      setSuggestions([]);
      return;
    }
    setLoading(true);
    try {
      const data = await fetchSearchSuggestions(q);
      setSuggestions(data.results || []);
    } catch (e) {
      notifyError(getApiErrorMessage(e));
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const debouncedSuggest = useRef(debounce((q) => runSuggest(q), 280)).current;

  useEffect(() => {
    debouncedSuggest(value);
  }, [value, debouncedSuggest]);

  useEffect(() => {
    const onDoc = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, []);

  function applyQuery(nextSearch) {
    const p = buildCatalogSearchParams({
      ...params,
      search: nextSearch || undefined,
      page: 1,
    });
    const qs = p.toString();
    router.push(qs ? `/?${qs}` : "/");
    setOpen(false);
  }

  return (
    <div ref={wrapRef} className="relative w-full max-w-xl">
      <label className="sr-only" htmlFor="catalog-search">
        Поиск товаров
      </label>
      <div className="flex gap-2">
        <input
          id="catalog-search"
          type="search"
          autoComplete="off"
          placeholder="Поиск по названию и описанию…"
          className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm shadow-sm outline-none ring-slate-400 transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              applyQuery(value.trim());
            }
          }}
        />
        <button
          type="button"
          onClick={() => applyQuery(value.trim())}
          className="shrink-0 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.98]"
        >
          Найти
        </button>
      </div>
      {open && (value.trim() || loading) && (
        <div className="absolute z-40 mt-2 max-h-72 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-card">
          {loading && (
            <div className="px-4 py-3 text-sm text-slate-500">Загрузка…</div>
          )}
          {!loading && suggestions.length === 0 && value.trim() && (
            <div className="px-4 py-3 text-sm text-slate-500">Ничего не найдено</div>
          )}
          {!loading &&
            suggestions.map((p) => (
              <Link
                key={p.id}
                href={`/product/${p.id}`}
                className="block px-4 py-2 text-sm text-slate-800 hover:bg-slate-50"
                onClick={() => setOpen(false)}
              >
                <span className="font-medium">{p.name}</span>
                <span className="ml-2 text-slate-500">{p.category}</span>
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}
