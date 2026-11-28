"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api, { ApiClientError } from "@/lib/axios";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"Pembeli" | "Mitra">("Pembeli");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await api.post("/auth/register", {
        name,
        email,
        password,
        role,
      });

      router.push("/masuk?registered=true");
    } catch (err: unknown) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError("Gagal melakukan registrasi. Silakan coba lagi.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-[28rem] space-y-8 rounded-2xl bg-white p-8 shadow-sm border border-gray-100">
        <div className="text-center">
          <Link href="/" className="text-2xl font-black tracking-tight text-blue-600">
            PreCheck
          </Link>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-gray-900">
            Daftar Akun Baru
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Mulai beli atau titip jual pakaian preloved berkualitas
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg bg-red-50 p-4 text-sm font-medium text-red-800 border border-red-200"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-semibold text-gray-800"
            >
              Nama Lengkap <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 sm:text-sm"
              placeholder="Nama Anda"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-semibold text-gray-800"
            >
              Alamat Email <span className="text-red-500">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 sm:text-sm"
              placeholder="nama@email.com"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-gray-800"
            >
              Kata Sandi <span className="text-red-500">*</span>
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 sm:text-sm"
              placeholder="Minimal 6 karakter"
            />
          </div>

          <div>
            <span className="block text-sm font-semibold text-gray-800 mb-2">
              Daftar Sebagai <span className="text-red-500">*</span>
            </span>
            <div className="grid grid-cols-2 gap-3">
              <label
                className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border p-3 text-center transition ${
                  role === "Pembeli"
                    ? "border-blue-600 bg-blue-50/50 text-blue-900 font-semibold"
                    : "border-gray-200 text-gray-700 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="Pembeli"
                  checked={role === "Pembeli"}
                  onChange={() => setRole("Pembeli")}
                  className="sr-only"
                />
                <span>Pembeli</span>
                <span className="text-xs font-normal text-gray-500 mt-0.5">
                  Membeli pakaian
                </span>
              </label>

              <label
                className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border p-3 text-center transition ${
                  role === "Mitra"
                    ? "border-blue-600 bg-blue-50/50 text-blue-900 font-semibold"
                    : "border-gray-200 text-gray-700 hover:bg-gray-50"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="Mitra"
                  checked={role === "Mitra"}
                  onChange={() => setRole("Mitra")}
                  className="sr-only"
                />
                <span>Mitra</span>
                <span className="text-xs font-normal text-gray-500 mt-0.5">
                  Titip jual pakaian
                </span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full justify-center rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 min-h-[44px]"
          >
            {loading ? "Mendaftarkan..." : "Daftar Akun"}
          </button>

          <div className="text-center text-sm text-gray-600">
            Sudah memiliki akun?{" "}
            <Link
              href="/masuk"
              className="font-semibold text-blue-600 hover:text-blue-500"
            >
              Masuk di sini
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
