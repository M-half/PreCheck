export function calculateCommission(
  hargaJual: number,
  commissionRatePercent = 20
): {
  hargaJual: number;
  komisi: number;
  nilaiKonsinyasi: number;
} {
  const komisi = Math.round((hargaJual * commissionRatePercent) / 100);
  const nilaiKonsinyasi = hargaJual - komisi;
  return {
    hargaJual,
    komisi,
    nilaiKonsinyasi,
  };
}

export function validateIntegerRupiah(amount: number): boolean {
  return Number.isInteger(amount) && amount > 0;
}
