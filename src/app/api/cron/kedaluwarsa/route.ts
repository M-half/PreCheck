import { NextRequest, NextResponse } from "next/server";
import { cronService } from "@/server/cron/cron.service";
import { ok, fail } from "@/server/lib/api";
import { UnauthorizedError } from "@/server/lib/errors";

function verifyCronAuth(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const expectedSecret = process.env.CRON_SECRET || "precheck_cron_secret_2025";

  if (!authHeader || authHeader !== `Bearer ${expectedSecret}`) {
    throw new UnauthorizedError("Akses ditolak: Bearer token cron tidak valid atau hilang");
  }
}

export async function GET(req: NextRequest) {
  try {
    verifyCronAuth(req);
    const result = await cronService.processAllScheduledJobs();
    return ok(result);
  } catch (err: unknown) {
    if (err instanceof Error && "statusCode" in err) {
      return fail(err as any);
    }
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: err instanceof Error ? err.message : "Terjadi kesalahan pada cron job",
        },
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  return GET(req);
}
