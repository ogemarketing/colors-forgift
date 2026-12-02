import { useCallback, useEffect, useState } from "react";
import { products as seedProducts, type Product } from "@/data/products";
import { getCloud, startCloud } from "@/lib/cloud";

const CATALOG_KEY = "colors.catalog.v1";
const CART_KEY = "colors.cart.v1";
const WISH_KEY = "colors.wishlist.v1";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("colors:store", { detail: key }));
  } catch {
    /* ignore */
  }
}

/** Catalogue: seed products merged with anything added from /admin. */
export function loadCatalog(): Product[] {
  const extra = read<Product[]>(CATALOG_KEY, []);
  const byId = new Map(seedProducts.map((p) => [p.id, p]));
  for (const p of extra) byId.set(p.id, p);
  // founder changes saved in the backend win over the built-in catalogue
  for (const row of getCloud().products) {
    if (row.archived) byId.delete(row.id);
    else byId.set(row.id, row.product);
  }
  return Array.from(byId.values());
}

export function saveCustomProducts(list: Product[]) {
  write(CATALOG_KEY, list);
}

export function customProducts(): Product[] {
  return read<Product[]>(CATALOG_KEY, []);
}

export function useCatalog(): Product[] {
  const [list, setList] = useState<Product[]>(seedProducts);
  useEffect(() => {
    startCloud();
    const sync = () => setList(loadCatalog());
    sync();
    window.addEventListener("colors:store", sync);
    return () => window.removeEventListener("colors:store", sync);
  }, []);
  return list;
}

export type CartLine = { id: string; qty: number; note?: string | undefined };

export function useCart() {
  const [lines, setLines] = useState<CartLine[]>([]);
  useEffect(() => {
    const sync = () => setLines(read<CartLine[]>(CART_KEY, []));
    sync();
    window.addEventListener("colors:store", sync);
    return () => window.removeEventListener("colors:store", sync);
  }, []);

  const add = useCallback((id: string, qty = 1, note?: string) => {
    const current = read<CartLine[]>(CART_KEY, []);
    const found = current.find((l) => l.id === id);
    if (found) found.qty += qty;
    else current.push({ id, qty, note });
    write(CART_KEY, current);
  }, []);

  const remove = useCallback((id: string) => {
    write(
      CART_KEY,
      read<CartLine[]>(CART_KEY, []).filter((l) => l.id !== id),
    );
  }, []);

  const clear = useCallback(() => write(CART_KEY, []), []);

  return { lines, add, remove, clear, count: lines.reduce((s, l) => s + l.qty, 0) };
}

export function useWishlist() {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setIds(read<string[]>(WISH_KEY, []));
    sync();
    window.addEventListener("colors:store", sync);
    return () => window.removeEventListener("colors:store", sync);
  }, []);

  const toggle = useCallback((id: string) => {
    const current = read<string[]>(WISH_KEY, []);
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    write(WISH_KEY, next);
  }, []);

  return { ids, toggle, has: (id: string) => ids.includes(id) };
}

export function budgetOf(price: number): "under200" | "200-400" | "400plus" {
  if (price < 200) return "under200";
  if (price <= 400) return "200-400";
  return "400plus";
}
