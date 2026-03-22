const BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

function buildQuery(params) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    q.set(k, String(v));
  });
  const s = q.toString();
  return s ? `?${s}` : "";
}

export function getApiErrorMessage(err) {
  if (!err) return "Неизвестная ошибка";
  if (typeof err === "string") return err;
  const d = err.data?.detail;
  if (typeof d === "string") return d;
  if (Array.isArray(d) && d[0]?.msg) return d.map((x) => x.msg).join(", ");
  if (err.status === 404) return "Не найдено";
  if (err.status === 400) return typeof d === "string" ? d : "Некорректный запрос";
  return "Ошибка сети или сервера";
}

async function parseResponse(res) {
  if (res.status === 204) return null;
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { detail: text || "Некорректный ответ" };
  }
  if (!res.ok) {
    const err = new Error(getApiErrorMessage({ status: res.status, data }));
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export async function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers,
    cache: options.cache ?? "no-store",
  });
  return parseResponse(res);
}

export function getProductsUrl(params) {
  return `${BASE}/api/products/${buildQuery(params)}`;
}

export async function fetchProducts(params) {
  return apiFetch(`/api/products/${buildQuery(params)}`);
}

export async function fetchProduct(id) {
  return apiFetch(`/api/products/${id}/`);
}

export async function fetchCart(sessionId) {
  return apiFetch(`/api/cart/`, {
    headers: { "X-Session-Id": sessionId },
  });
}

export async function addToCartApi(sessionId, productId, quantity = 1) {
  const headers = {};
  if (sessionId) headers["X-Session-Id"] = sessionId;
  const res = await fetch(`${BASE}/api/cart/`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify({ product_id: productId, quantity }),
    cache: "no-store",
  });
  const newSession = res.headers.get("X-Session-Id");
  const data = await parseResponse(res);
  return { data, newSessionHeader: newSession };
}

export async function updateCartItemApi(sessionId, itemId, quantity) {
  return apiFetch(`/api/cart/${itemId}/`, {
    method: "PUT",
    headers: { "X-Session-Id": sessionId },
    body: JSON.stringify({ quantity }),
  });
}

export async function deleteCartItemApi(sessionId, itemId) {
  return apiFetch(`/api/cart/${itemId}/`, {
    method: "DELETE",
    headers: { "X-Session-Id": sessionId },
  });
}

export async function fetchSearchSuggestions(query) {
  if (!query?.trim()) return { results: [] };
  return fetchProducts({ search: query.trim(), limit: 8, offset: 0 });
}

export async function fetchCategoriesSample() {
  const data = await fetchProducts({ limit: 100, offset: 0 });
  const set = new Set();
  (data.results || []).forEach((p) => set.add(p.category));
  return Array.from(set).sort();
}

export { BASE };
