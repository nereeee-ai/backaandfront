export function debounce(fn, ms) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

export function formatPrice(value) {
  const n = Number(value);
  if (Number.isNaN(n)) return "—";
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(n);
}

export function clampPage(page, totalPages) {
  if (totalPages < 1) return 1;
  return Math.min(Math.max(1, page), totalPages);
}

export function totalPagesFromCount(count, limit) {
  if (!limit || limit < 1) return 1;
  return Math.max(1, Math.ceil(count / limit));
}

export function offsetFromPage(page, limit) {
  return (clampPage(page, totalPagesFromCount(Infinity, limit)) - 1) * limit;
}

/** Next.js searchParams → URLSearchParams */
export function searchParamsObjectToURLSearchParams(sp) {
  const p = new URLSearchParams();
  if (!sp) return p;
  for (const [k, v] of Object.entries(sp)) {
    if (v === undefined) continue;
    if (Array.isArray(v)) v.forEach((x) => p.append(k, String(x)));
    else p.set(k, String(v));
  }
  return p;
}

/** Читает параметры каталога из URLSearchParams */
export function readCatalogParams(searchParams) {
  const limit = Math.min(
    100,
    Math.max(1, Number(searchParams.get("limit") || 12) || 12)
  );
  const page = Math.max(1, Number(searchParams.get("page") || 1) || 1);
  const offset = (page - 1) * limit;
  return {
    page,
    limit,
    offset,
    category: searchParams.get("category") || undefined,
    min_price: searchParams.get("min_price") || undefined,
    max_price: searchParams.get("max_price") || undefined,
    search: searchParams.get("q") || undefined,
    sort_by: searchParams.get("sort_by") || "name",
    sort_order: searchParams.get("sort_order") || "asc",
  };
}

export function readCatalogParamsFromNext(searchParamsObject) {
  return readCatalogParams(searchParamsObjectToURLSearchParams(searchParamsObject));
}

export function buildCatalogSearchParams(state) {
  const p = new URLSearchParams();
  if (state.limit && state.limit !== 12) p.set("limit", String(state.limit));
  if (state.page && state.page !== 1) p.set("page", String(state.page));
  if (state.category) p.set("category", state.category);
  if (state.min_price) p.set("min_price", String(state.min_price));
  if (state.max_price) p.set("max_price", String(state.max_price));
  if (state.search) p.set("q", state.search);
  if (state.sort_by && state.sort_by !== "name") p.set("sort_by", state.sort_by);
  if (state.sort_order && state.sort_order !== "asc") p.set("sort_order", state.sort_order);
  return p;
}
