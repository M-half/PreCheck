"use client";

import { useState, useEffect } from "react";
import api from "@/lib/axios";

export interface CartItem {
  id: string;
  produkId: string;
  judul: string;
  slug: string;
  harga: number;
  status: string;
  jenisPakaian: string;
  merek: string | null;
  ukuran: string;
  fotoUrl: string;
  altText: string;
}

interface CartResponse {
  items: CartItem[];
  subtotal: number;
  totalItems: number;
}

let globalCartItems: CartItem[] = [];
let globalSubtotal = 0;
let globalTotalItems = 0;
let listeners: Array<() => void> = [];

export function useCartStore() {
  const [items, setItems] = useState<CartItem[]>(globalCartItems);
  const [subtotal, setSubtotal] = useState(globalSubtotal);
  const [totalItems, setTotalItems] = useState(globalTotalItems);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const listener = () => {
      setItems(globalCartItems);
      setSubtotal(globalSubtotal);
      setTotalItems(globalTotalItems);
    };
    listeners.push(listener);
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  }, []);

  const updateGlobal = (data: CartResponse) => {
    globalCartItems = data.items || [];
    globalSubtotal = data.subtotal || 0;
    globalTotalItems = data.totalItems || 0;
    listeners.forEach((l) => l());
  };

  const fetchCart = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get<CartResponse>("/keranjang");
      updateGlobal(res);
    } catch (err: unknown) {
      // User might be guest or unauthenticated
      setError(err instanceof Error ? err.message : null);
    } finally {
      setLoading(false);
    }
  };

  const addItem = async (produkId: string) => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.post<CartResponse>("/keranjang", { produk_id: produkId });
      updateGlobal(res);
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menambahkan ke keranjang";
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (produkId: string) => {
    try {
      setLoading(true);
      const res = await api.delete<CartResponse>(`/keranjang/items/${produkId}`);
      updateGlobal(res);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal menghapus item";
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  return {
    items,
    subtotal,
    totalItems,
    loading,
    error,
    fetchCart,
    addItem,
    removeItem,
    isInCart: (produkId: string) => items.some((i) => i.produkId === produkId),
  };
}
