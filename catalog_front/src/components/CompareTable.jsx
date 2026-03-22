"use client";

import { useEffect, useState } from "react";
import { fetchProduct, getApiErrorMessage } from "@/services/api";
import { formatPrice } from "@/utils/helpers";
import { notifyError } from "@/components/Notifications";

export function CompareTable({ ids, onClose, onClear }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!ids.length) {
      setRows([]);
      return;
    }
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const data = await Promise.all(ids.map((id) => fetchProduct(id)));
        if (!cancelled) setRows(data);
      } catch (e) {
        notifyError(getApiErrorMessage(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [ids]);

  if (!ids.length) return null;

  const attrs = [
    { key: "name", label: "Название" },
    { key: "category", label: "Категория" },
    { key: "price", label: "Цена", fmt: (v) => formatPrice(v) },
    { key: "description", label: "Описание" },
  ];

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-slate-900/40"
        aria-label="Закрыть сравнение"
        onClick={onClose}
      />
      <div className="relative z-10 max-h-[90vh] w-full max-w-6xl overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-6">
          <h2 className="text-lg font-bold text-slate-900">Сравнение товаров</h2>
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
              onClick={onClear}
            >
              Очистить
            </button>
            <button
              type="button"
              className="rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-100"
              onClick={onClose}
            >
              Закрыть
            </button>
          </div>
        </div>
        <div className="overflow-x-auto p-4 sm:p-6">
          {loading && <p className="text-sm text-slate-500">Загрузка характеристик…</p>}
          {!loading && rows.length > 0 && (
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr>
                  <th className="sticky left-0 z-10 bg-white py-2 pr-4 text-xs font-semibold uppercase text-slate-500">
                    Характеристика
                  </th>
                  {rows.map((p) => (
                    <th key={p.id} className="min-w-[160px] px-2 py-2 font-semibold text-slate-900">
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {attrs.map((a) => (
                  <tr key={a.key} className="border-t border-slate-100">
                    <th className="sticky left-0 bg-white py-3 pr-4 text-xs font-medium text-slate-500">
                      {a.label}
                    </th>
                    {rows.map((p) => (
                      <td key={`${p.id}-${a.key}`} className="px-2 py-3 align-top text-slate-800">
                        {a.fmt ? a.fmt(p[a.key]) : p[a.key]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
