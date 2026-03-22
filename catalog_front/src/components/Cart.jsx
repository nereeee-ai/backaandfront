"use client";

import { useDroppable } from "@dnd-kit/core";
import { useEffect, useState } from "react";
import { formatPrice } from "@/utils/helpers";
import { useCart } from "@/context/CartContext";

export function Cart() {
  const { items, total, updateQuantity, removeItem, clearCart } = useCart();
  const [open, setOpen] = useState(false);
  const { setNodeRef, isOver } = useDroppable({ id: "cart-drop" });

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div ref={setNodeRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`relative flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition ${
          isOver
            ? "border-indigo-500 bg-indigo-50 text-indigo-800 ring-2 ring-indigo-400"
            : "border-slate-200 bg-white text-slate-800 hover:border-slate-300"
        }`}
        aria-expanded={open}
      >
        Корзина
        {items.length > 0 && (
          <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-xs text-white">
            {items.length}
          </span>
        )}
      </button>
      {open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 bg-slate-900/20"
            aria-label="Закрыть корзину"
            onClick={() => setOpen(false)}
          />
          <aside className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <h2 className="text-lg font-bold text-slate-900">Корзина</h2>
              <button
                type="button"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                onClick={() => setOpen(false)}
              >
                ✕
              </button>
            </div>
            <p className="px-4 py-2 text-xs text-slate-500">
              Перетащите карточку сюда или на кнопку «Корзина», чтобы добавить товар.
            </p>
            <div className="flex-1 overflow-y-auto px-4 py-2">
              {items.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">Пока пусто</p>
              ) : (
                <ul className="space-y-3">
                  {items.map((line) => (
                    <li
                      key={line.id}
                      className="rounded-xl border border-slate-100 bg-slate-50/80 p-3"
                    >
                      <div className="flex justify-between gap-2">
                        <span className="text-sm font-medium text-slate-900">
                          {line.product_name}
                        </span>
                        <button
                          type="button"
                          className="text-xs text-red-600 hover:underline"
                          onClick={() => removeItem(line.id)}
                        >
                          Удалить
                        </button>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <label className="flex items-center gap-2 text-xs text-slate-600">
                          Кол-во
                          <input
                            type="number"
                            min={1}
                            max={9999}
                            className="w-16 rounded border border-slate-200 px-2 py-1 text-sm"
                            value={line.quantity}
                            onChange={(e) => {
                              const n = Number(e.target.value);
                              if (n >= 1) updateQuantity(line.id, n);
                            }}
                          />
                        </label>
                        <span className="text-sm font-semibold text-slate-900">
                          {formatPrice(line.line_total)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="border-t border-slate-100 p-4">
              <div className="flex items-center justify-between text-base font-bold text-slate-900">
                <span>Итого</span>
                <span>{formatPrice(total)}</span>
              </div>
              <button
                type="button"
                disabled={items.length === 0}
                onClick={() => clearCart()}
                className="mt-3 w-full rounded-xl border border-slate-200 py-2 text-sm font-semibold text-slate-700 transition enabled:hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Очистить корзину
              </button>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}
