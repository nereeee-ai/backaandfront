import { HomePage } from "@/views/HomePage";
import { getProductsUrl } from "@/services/api";
import { readCatalogParamsFromNext } from "@/utils/helpers";

async function loadCatalog(searchParams) {
  const catalogParams = readCatalogParamsFromNext(searchParams);
  const url = getProductsUrl({
    limit: catalogParams.limit,
    offset: catalogParams.offset,
    category: catalogParams.category,
    min_price: catalogParams.min_price,
    max_price: catalogParams.max_price,
    search: catalogParams.search,
    sort_by: catalogParams.sort_by,
    sort_order: catalogParams.sort_order,
  });
  const res = await fetch(url, { next: { revalidate: 30 } });
  if (!res.ok) {
    throw new Error(`Ошибка загрузки каталога: ${res.status}`);
  }
  return res.json();
}

export default async function Page({ searchParams }) {
  const initialData = await loadCatalog(searchParams || {});
  const catalogParams = readCatalogParamsFromNext(searchParams || {});

  return <HomePage initialData={initialData} catalogParams={catalogParams} />;
}
