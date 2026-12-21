"use client";

import { useSyncExternalStore } from "react";

export type CartItem = {
  id: number;
  name_ar: string;
  name_en: string;
  price?: number;
  image_url?: string;
  quantity: number;
};

const KEY = "cart";
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();
let items: CartItem[] | null = null;

function read() {
  if (items) return items;
  try {
    items = JSON.parse(localStorage.getItem(KEY) ?? "[]") as CartItem[];
  } catch {
    items = [];
  }
  return items;
}

function write(next: CartItem[]) {
  items = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

export function addToCart(product: Omit<CartItem, "quantity">) {
  const list = read();
  write(
    list.some((i) => i.id === product.id)
      ? list.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i))
      : [...list, { ...product, quantity: 1 }],
  );
}

export function setQuantity(id: number, quantity: number) {
  write(
    quantity <= 0
      ? read().filter((i) => i.id !== id)
      : read().map((i) => (i.id === id ? { ...i, quantity } : i)),
  );
}

export function clearCart() {
  write([]);
}

export function useCart() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => EMPTY,
  );
}