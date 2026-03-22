import { notFound } from "next/navigation";
import { ProductPage } from "@/views/ProductPage";
import { BASE } from "@/services/api";

async function loadProduct(id) {
  const res = await fetch(`${BASE}/api/products/${id}/`, {
    next: { revalidate: 60 },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Ошибка загрузки товара: ${res.status}`);
  return res.json();
}

export async function generateMetadata({ params }) {
  const product = await loadProduct(params.id);
  if (!product) return { title: "Товар не найден" };
  return {
    title: `${product.name} — Каталог`,
    description: product.description?.slice(0, 160) || product.name,
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.image ? [product.image] : [],
    },
  };
}

export default async function Page({ params }) {
  const product = await loadProduct(params.id);
  if (!product) notFound();
  return <ProductPage product={product} />;
}
