import db from "@/server/db";
import { users } from "@/server/db/schema";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("🌱 Inisialisasi seed akun PreCheck (5 Peran)...");

  const passwordHash = await bcrypt.hash("Precheck123!", 10);

  const seedUsers = [
    {
      name: "Budi Santoso (Admin QC)",
      email: "qc@precheck.id",
      passwordHash,
      role: "AdminQC" as const,
    },
    {
      name: "Rina Wijaya (Admin Katalog)",
      email: "katalog@precheck.id",
      passwordHash,
      role: "AdminKatalog" as const,
    },
    {
      name: "Hendro Purnomo (Admin Keuangan)",
      email: "keuangan@precheck.id",
      passwordHash,
      role: "AdminKeuangan" as const,
    },
    {
      name: "Siti Rahmawati (Mitra Preloved)",
      email: "mitra@precheck.id",
      passwordHash,
      role: "Mitra" as const,
    },
    {
      name: "Ahmad Dani (Pembeli)",
      email: "pembeli@precheck.id",
      passwordHash,
      role: "Pembeli" as const,
    },
  ];

  for (const u of seedUsers) {
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, u.email))
      .limit(1);

    if (existing.length === 0) {
      await db.insert(users).values(u);
      console.log(`✓ Akun dibuat: ${u.email} [${u.role}]`);
    } else {
      console.log(`ℹ Akun sudah ada: ${u.email}`);
    }
  }

  console.log("✅ Seed database selesai!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Gagal menjalankan seed:", err);
  process.exit(1);
});
