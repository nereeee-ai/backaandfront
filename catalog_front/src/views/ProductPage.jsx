import { ProductDetail } from "@/components/ProductDetail";

/** Страница товара (в ТЗ — pages/ProductPage.jsx; см. views/). */
export function ProductPage({ product }) {
  return <ProductDetail product={product} />;
}
