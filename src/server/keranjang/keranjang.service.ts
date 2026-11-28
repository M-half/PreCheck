import "server-only";
import { keranjangRepository } from "./keranjang.repository";
import { produkRepository } from "@/server/produk/produk.repository";
import { NotFoundError, ConflictError, BadRequestError } from "@/server/lib/errors";

export const keranjangService = {
  async getKeranjang(userId: string) {
    const items = await keranjangRepository.listByUser(userId);
    const subtotal = items.reduce((acc, it) => acc + (it.status === "TERSEDIA" ? it.harga : 0), 0);
    return {
      items,
      subtotal,
      totalItems: items.length,
    };
  },

  async tambahKeKeranjang(userId: string, produkId: string) {
    const prod = await produkRepository.findById(produkId);
    if (!prod) {
      throw new NotFoundError("Produk tidak ditemukan");
    }

    if (prod.status !== "TERSEDIA") {
      throw new ConflictError("Produk ini sedang tidak tersedia atau telah terjual");
    }

    const existing = await keranjangRepository.findByUserAndProduk(userId, produkId);
    if (existing) {
      throw new ConflictError(
        "Pakaian ini sudah ada di keranjang Anda. Pakaian preloved bersifat unik (hanya tersedia 1 stok)."
      );
    }

    await keranjangRepository.add(userId, produkId);
    return await this.getKeranjang(userId);
  },

  async hapusDariKeranjang(userId: string, produkId: string) {
    await keranjangRepository.remove(userId, produkId);
    return await this.getKeranjang(userId);
  },
};
