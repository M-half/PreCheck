import "server-only";
import db from "@/server/db";
import {
  pengajuan,
  pengajuanFoto,
  auditLogs,
  Pengajuan,
  NewPengajuan,
  NewPengajuanFoto,
} from "@/server/db/schema";
import { eq, and, desc, sql } from "drizzle-orm";
import { PengajuanDetail, PengajuanFilter } from "./pengajuan.types";

export const pengajuanRepository = {
  async findById(id: string): Promise<PengajuanDetail | null> {
    const [item] = await db.select().from(pengajuan).where(eq(pengajuan.id, id)).limit(1);
    if (!item) return null;

    const fotos = await db
      .select()
      .from(pengajuanFoto)
      .where(eq(pengajuanFoto.pengajuanId, id));

    return {
      ...item,
      fotos,
    };
  },

  async findByNomor(nomorPengajuan: string): Promise<Pengajuan | null> {
    const [item] = await db
      .select()
      .from(pengajuan)
      .where(eq(pengajuan.nomorPengajuan, nomorPengajuan))
      .limit(1);
    return item || null;
  },

  async list(filter: PengajuanFilter) {
    const conditions = [];
    if (filter.mitraId) {
      conditions.push(eq(pengajuan.mitraId, filter.mitraId));
    }
    if (filter.status) {
      conditions.push(sql`${pengajuan.status} = ${filter.status}`);
    }
    if (filter.jenisPakaian) {
      conditions.push(sql`${pengajuan.jenisPakaian} = ${filter.jenisPakaian}`);
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const page = filter.page || 1;
    const limit = Math.min(filter.limit || 10, 50);
    const offset = (page - 1) * limit;

    const [countResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(pengajuan)
      .where(whereClause);

    const rows = await db
      .select()
      .from(pengajuan)
      .where(whereClause)
      .orderBy(desc(pengajuan.createdAt))
      .limit(limit)
      .offset(offset);

    const total = countResult?.count || 0;
    const totalPages = Math.ceil(total / limit);

    return {
      items: rows,
      meta: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  },

  async create(data: NewPengajuan, fotos?: Omit<NewPengajuanFoto, "pengajuanId">[]) {
    return await db.transaction(async (tx) => {
      const [created] = await tx.insert(pengajuan).values(data).returning();

      if (fotos && fotos.length > 0) {
        await tx.insert(pengajuanFoto).values(
          fotos.map((f) => ({
            ...f,
            pengajuanId: created.id,
          }))
        );
      }

      await tx.insert(auditLogs).values({
        actorId: created.mitraId,
        actorRole: "Mitra",
        entityType: "pengajuan",
        entityId: created.id,
        action: "CREATE_DRAFT",
        fromStatus: null,
        toStatus: created.status,
        reason: "Membuat draf pengajuan pakaian baru",
      });

      return created;
    });
  },

  async update(id: string, data: Partial<NewPengajuan>, actorId?: string) {
    return await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(pengajuan)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(eq(pengajuan.id, id))
        .returning();

      if (updated && actorId) {
        await tx.insert(auditLogs).values({
          actorId,
          actorRole: "Mitra",
          entityType: "pengajuan",
          entityId: id,
          action: "UPDATE_DATA",
          reason: "Memperbarui data pengajuan",
        });
      }

      return updated;
    });
  },

  async transitionStatus(
    id: string,
    fromStatus: string,
    toStatus: string,
    additionalFields: Partial<NewPengajuan>,
    auditMeta: {
      actorId: string;
      actorRole: string;
      action: string;
      reason?: string;
    }
  ) {
    return await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(pengajuan)
        .set({
          ...additionalFields,
          status: toStatus as any,
          updatedAt: new Date(),
        })
        .where(and(eq(pengajuan.id, id), sql`${pengajuan.status} = ${fromStatus}`))
        .returning();

      if (!updated) return null;

      await tx.insert(auditLogs).values({
        actorId: auditMeta.actorId,
        actorRole: auditMeta.actorRole,
        entityType: "pengajuan",
        entityId: id,
        action: auditMeta.action,
        fromStatus,
        toStatus,
        reason: auditMeta.reason || `Transisi status ${fromStatus} -> ${toStatus}`,
      });

      return updated;
    });
  },

  async addFotos(pengajuanId: string, fotos: Omit<NewPengajuanFoto, "pengajuanId">[]) {
    if (fotos.length === 0) return [];
    return await db
      .insert(pengajuanFoto)
      .values(fotos.map((f) => ({ ...f, pengajuanId })))
      .returning();
  },
};
