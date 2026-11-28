"use client";

import { useState, useEffect } from "react";
import api from "@/lib/axios";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: "Mitra" | "Pembeli" | "AdminQC" | "AdminKatalog" | "AdminKeuangan";
}

let globalUser: UserProfile | null = null;
let listeners: Array<() => void> = [];

export function useAuthStore() {
  const [user, setUserState] = useState<UserProfile | null>(globalUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const listener = () => setUserState(globalUser);
    listeners.push(listener);
    return () => {
      listeners = listeners.filter((l) => l !== listener);
    };
  }, []);

  const setUser = (u: UserProfile | null) => {
    globalUser = u;
    setUserState(u);
    listeners.forEach((l) => l());
  };

  const fetchMe = async () => {
    try {
      setLoading(true);
      const data = await api.get<UserProfile>("/auth/me");
      setUser(data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!globalUser) {
      fetchMe();
    } else {
      setLoading(false);
    }
  }, []);

  return {
    user,
    loading,
    setUser,
    fetchMe,
  };
}
