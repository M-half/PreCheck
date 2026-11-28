"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (res?.error) {
        setError("Email atau password yang Anda masukkan salah.");
      } else {
        // Cek peran pengguna untuk rute pengalihan
        try {
          const meRes = await fetch("/api/auth/me");
          const meData = await meRes.json();
          const userRole = meData?.data?.role;

          let targetUrl = next;
          // Pembeli tidak memiliki akses ke dashboard
          if (userRole === "Pembeli" && (!searchParams.get("next") || next === "/dashboard")) {
            targetUrl = "/pesanan";
          }
          router.push(targetUrl);
          router.refresh();
        } catch {
          router.push(next === "/dashboard" ? "/pesanan" : next);
          router.refresh();
        }
      }
    } catch {
      setError("Terjadi kesalahan saat masuk. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-lg bg-red-50 p-4 text-sm font-medium text-red-800 border border-red-200"
        >
          {error}
        </div>
      )}

      <div className="space-y-4">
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
            autoComplete="email"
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
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 shadow-sm focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 sm:text-sm"
            placeholder="••••••••"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="flex w-full justify-center rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 min-h-[44px]"
      >
        {loading ? "Memproses..." : "Masuk"}
      </button>

      <div className="text-center text-sm text-gray-600">
        Belum memiliki akun?{" "}
        <Link
          href="/daftar"
          className="font-semibold text-blue-600 hover:text-blue-500"
        >
          Daftar sekarang
        </Link>
      </div>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-[28rem] space-y-8 rounded-2xl bg-white p-8 shadow-sm border border-gray-100">
        <div className="text-center">
          <Link href="/" className="text-2xl font-black tracking-tight text-blue-600">
            PreCheck
          </Link>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-gray-900">
            Masuk ke Akun Anda
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            Platform konsinyasi pakaian preloved terpercaya dengan Quality Check
          </p>
        </div>

        <Suspense fallback={<div className="py-8 text-center text-sm text-gray-400">Memuat formulir...</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
