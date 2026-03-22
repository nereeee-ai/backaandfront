"use client";

import Image from "next/image";
import Link from "next/link";
import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { formatPrice } from "@/utils/helpers";
import { useCart } from "@/context/CartContext";
import { useCompare } from "@/context/CompareContext";
import { notifyInfo } from "@/components/Notifications";

export function ProductCard({ product }) {
  const { addProduct } = useCart();
  const { toggle, has, max, count } = useCompare();
  const dragId = `drag-product-${product.id}`;
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: dragId,
    data: { type: "product", product },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.85 : 1,
    zIndex: isDragging ? 50 : undefined,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
        isDragging ? "ring-2 ring-indigo-400" : ""
      }`}
    >
      <Link href={`/product/${product.id}`} className="block flex-1">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
          {product.image ? (
            <Image
              src={product.image}
              alt=""
              fill
              className="object-cover transition duration-500 group-hover:scale-[1.04]"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-slate-400">Нет фото</div>
          )}
        </div>
        <div className="flex flex-1 flex-col p-4">
          <h3 className="line-clamp-2 text-sm font-semibold text-slate-900 group-hover:text-indigo-700">
            {product.name}
          </h3>
          <p className="mt-1 text-xs text-slate-500">{product.category}</p>
          <p className="mt-auto pt-3 text-lg font-bold text-slate-900">
            {formatPrice(product.price)}
          </p>
        </div>
      </Link>
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-4 py-3">
        <button
          type="button"
          className="cursor-grab touch-none rounded-lg border border-dashed border-slate-300 px-2 py-1 text-xs font-medium text-slate-600 active:cursor-grabbing"
          {...listeners}
          {...attributes}
          aria-label="Перетащить в корзину"
        >
          ⠿ В корзину
        </button>
        <button
          type="button"
          onClick={() => addProduct(product, 1)}
          className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.97]"
        >
          + В корзину
        </button>
        <label className="ml-auto flex cursor-pointer items-center gap-1 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={has(product.id)}
            onChange={() => {
              if (!has(product.id) && count >= max) {
                notifyInfo(`Сравнение: не более ${max} товаров`);
                return;
              }
              toggle(product.id);
            }}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Сравнить
        </label>
      </div>
    </article>
  );
}
