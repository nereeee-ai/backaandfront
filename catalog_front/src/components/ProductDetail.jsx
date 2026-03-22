"use client";

import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/utils/helpers";
import { useCart } from "@/context/CartContext";

export function ProductDetail({ product }) {
  const { addProduct } = useCart();

  return (
    <article className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="mb-6 inline-flex text-sm font-medium text-indigo-600 hover:text-indigo-800"
      >
        ← В каталог
      </Link>
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-card">
          {product.image ? (
            <Image
              src={product.image}
              alt=""
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-slate-400">Нет фото</div>
          )}
        </div>
        <div>
          <p className="text-sm font-medium text-indigo-600">{product.category}</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-6 text-3xl font-bold text-slate-900">{formatPrice(product.price)}</p>
          <div className="mt-8 rounded-2xl border border-slate-100 bg-slate-50/80 p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Описание
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {product.description || "Описание появится позже."}
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => addProduct(product, 1)}
              className="rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 active:scale-[0.98]"
            >
              Добавить в корзину
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
