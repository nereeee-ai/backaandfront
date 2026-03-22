"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  addToCartApi,
  deleteCartItemApi,
  fetchCart,
  getApiErrorMessage,
  updateCartItemApi,
} from "@/services/api";
import { notifyError, notifySuccess } from "@/components/Notifications";

const STORAGE_KEY = "catalog_session_id";

const CartContext = createContext(null);

function num(v) {
  return Number(v);
}

function mergeLine(items, product, qty) {
  const pid = String(product.id);
  const ix = items.findIndex((i) => String(i.product_id) === pid);
  const unit = num(product.price);
  const next = items.map((i) => ({ ...i }));
  if (ix >= 0) {
    const q = next[ix].quantity + qty;
    next[ix] = {
      ...next[ix],
      quantity: q,
      line_total: num(next[ix].unit_price) * q,
    };
  } else {
    next.push({
      id: -Date.now(),
      product_id: product.id,
      product_name: product.name,
      quantity: qty,
      unit_price: unit,
      line_total: unit * qty,
    });
  }
  const total = next.reduce((s, i) => s + num(i.line_total), 0);
  return { items: next, total };
}

export function CartProvider({ children }) {
  const [sessionId, setSessionId] = useState(null);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    if (typeof window === "undefined") return;
    const sid = localStorage.getItem(STORAGE_KEY);
    if (sid) setSessionId(sid);
  }, []);

  const applyServerCart = useCallback((data) => {
    if (!data) return;
    setSessionId(data.session_id);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, data.session_id);
    }
    setItems(data.items || []);
    setTotal(num(data.total));
  }, []);

  const refreshCart = useCallback(async () => {
    const sid = typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
    if (!sid) {
      setItems([]);
      setTotal(0);
      return;
    }
    setLoading(true);
    try {
      const data = await fetchCart(sid);
      if (mounted.current) applyServerCart(data);
    } catch (e) {
      if (mounted.current) {
        notifyError(getApiErrorMessage(e));
        localStorage.removeItem(STORAGE_KEY);
        setSessionId(null);
        setItems([]);
        setTotal(0);
      }
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [applyServerCart]);

  useEffect(() => {
    if (sessionId) refreshCart();
  }, [sessionId, refreshCart]);

  const addProduct = useCallback(
    async (product, quantity = 1) => {
      const sid =
        typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY) : sessionId;
      const snapshot = { items: items.map((i) => ({ ...i })), total };
      const optimistic = mergeLine(items, product, quantity);
      setItems(optimistic.items);
      setTotal(optimistic.total);
      try {
        const { data, newSessionHeader } = await addToCartApi(sid, product.id, quantity);
        const nextSid = data?.session_id || newSessionHeader || sid;
        if (nextSid && typeof window !== "undefined") {
          localStorage.setItem(STORAGE_KEY, nextSid);
          setSessionId(nextSid);
        }
        const fresh = await fetchCart(nextSid);
        applyServerCart(fresh);
        notifySuccess("Товар добавлен в корзину");
      } catch (e) {
        setItems(snapshot.items);
        setTotal(snapshot.total);
        notifyError(getApiErrorMessage(e));
      }
    },
    [applyServerCart, items, sessionId, total]
  );

  const updateQuantity = useCallback(
    async (itemId, quantity) => {
      const sid = localStorage.getItem(STORAGE_KEY);
      if (!sid) return;
      const snapshot = { items: items.map((i) => ({ ...i })), total };
      const nextItems = items.map((i) =>
        i.id === itemId
          ? {
              ...i,
              quantity,
              line_total: num(i.unit_price) * quantity,
            }
          : i
      );
      const nextTotal = nextItems.reduce((s, i) => s + num(i.line_total), 0);
      setItems(nextItems);
      setTotal(nextTotal);
      try {
        await updateCartItemApi(sid, itemId, quantity);
        const fresh = await fetchCart(sid);
        applyServerCart(fresh);
      } catch (e) {
        setItems(snapshot.items);
        setTotal(snapshot.total);
        notifyError(getApiErrorMessage(e));
      }
    },
    [applyServerCart, items, total]
  );

  const removeItem = useCallback(
    async (itemId) => {
      const sid = localStorage.getItem(STORAGE_KEY);
      if (!sid) return;
      const snapshot = { items: items.map((i) => ({ ...i })), total };
      const nextItems = items.filter((i) => i.id !== itemId);
      const nextTotal = nextItems.reduce((s, i) => s + num(i.line_total), 0);
      setItems(nextItems);
      setTotal(nextTotal);
      try {
        await deleteCartItemApi(sid, itemId);
        const fresh = await fetchCart(sid);
        applyServerCart(fresh);
        notifySuccess("Позиция удалена");
      } catch (e) {
        setItems(snapshot.items);
        setTotal(snapshot.total);
        notifyError(getApiErrorMessage(e));
      }
    },
    [applyServerCart, items, total]
  );

  const clearCart = useCallback(async () => {
    const sid = localStorage.getItem(STORAGE_KEY);
    if (!sid || items.length === 0) return;
    const snapshot = { items: items.map((i) => ({ ...i })), total };
    setItems([]);
    setTotal(0);
    try {
      await Promise.all(items.map((i) => deleteCartItemApi(sid, i.id)));
      const fresh = await fetchCart(sid);
      applyServerCart(fresh);
      notifySuccess("Корзина очищена");
    } catch (e) {
      setItems(snapshot.items);
      setTotal(snapshot.total);
      notifyError(getApiErrorMessage(e));
    }
  }, [applyServerCart, items, total]);

  const value = useMemo(
    () => ({
      sessionId,
      items,
      total,
      loading,
      refreshCart,
      addProduct,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      sessionId,
      items,
      total,
      loading,
      refreshCart,
      addProduct,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
