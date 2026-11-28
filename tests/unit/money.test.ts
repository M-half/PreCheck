import { describe, test, expect } from "bun:test";
import { calculateCommission, validateIntegerRupiah } from "@/server/lib/money";

describe("Penghitungan Nilai Finansial & Komisi Konsinyasi", () => {
  test("Menghitung komisi platform 20% dan hak mitra 80% secara akurat", () => {
    const hargaJual = 150000;
    const res = calculateCommission(hargaJual, 20);

    expect(res.hargaJual).toBe(150000);
    expect(res.komisi).toBe(30000);
    expect(res.nilaiKonsinyasi).toBe(120000);
    expect(res.komisi + res.nilaiKonsinyasi).toBe(res.hargaJual);
  });

  test("Menghitung pembulatan integer rupiah tanpa nilai sen/desimal", () => {
    const hargaJual = 75550; // 20% adalah 15110
    const res = calculateCommission(hargaJual, 20);

    expect(Number.isInteger(res.komisi)).toBe(true);
    expect(Number.isInteger(res.nilaiKonsinyasi)).toBe(true);
    expect(res.komisi + res.nilaiKonsinyasi).toBe(hargaJual);
  });

  test("Validasi nominal Rupiah positif bulat", () => {
    expect(validateIntegerRupiah(50000)).toBe(true);
    expect(validateIntegerRupiah(0)).toBe(false);
    expect(validateIntegerRupiah(-10000)).toBe(false);
    expect(validateIntegerRupiah(50000.5)).toBe(false);
  });
});
