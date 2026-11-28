import { z } from "zod";
import { jenisPakaianValues } from "@/features/pengajuan/schemas/pengajuan.schema";

export const katalogFilterQuerySchema = z.object({
  q: z.string().optional(),
  jenis: z.enum(jenisPakaianValues).optional(),
  ukuran: z.string().optional(),
  min_harga: z.coerce.number().int().min(0).optional(),
  max_harga: z.coerce.number().int().min(0).optional(),
  sort: z.enum(["terbaru", "termurah", "termahal"]).optional().default("terbaru"),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(12),
});

export type KatalogFilterQuery = z.infer<typeof katalogFilterQuerySchema>;
