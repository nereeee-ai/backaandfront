"use client";

import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { CartProvider, useCart } from "@/context/CartContext";
import { CompareProvider } from "@/context/CompareContext";

function DndBridge({ children }) {
  const { addProduct } = useCart();
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  return (
    <DndContext
      sensors={sensors}
      onDragEnd={({ active, over }) => {
        if (over?.id !== "cart-drop") return;
        const product = active.data?.current?.product;
        if (product) addProduct(product, 1);
      }}
    >
      {children}
    </DndContext>
  );
}

export function AppProviders({ children }) {
  return (
    <CartProvider>
      <CompareProvider>
        <DndBridge>{children}</DndBridge>
      </CompareProvider>
    </CartProvider>
  );
}
