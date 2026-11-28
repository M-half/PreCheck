import { NextRequest, NextResponse } from "next/server";
import { ZodSchema, ZodError } from "zod";
import { AppError, UnauthorizedError, ValidationError } from "./errors";
import { Role, SessionUser, assertAuthenticated, assertHasRole } from "./guard";
import { logger } from "./logger";
import { auth } from "@/auth";

export interface ApiResponseEnvelope<T = unknown> {
  success: boolean;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export function ok<T>(data: T, meta?: ApiResponseEnvelope["meta"]): NextResponse<ApiResponseEnvelope<T>> {
  return NextResponse.json({
    success: true,
    data,
    ...(meta ? { meta } : {}),
  });
}

export function fail(error: AppError): NextResponse<ApiResponseEnvelope> {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
      },
    },
    { status: error.statusCode }
  );
}

export interface ApiHandlerContext<TBody = unknown, TQuery = unknown, TParams = unknown> {
  req: NextRequest;
  user: SessionUser;
  body: TBody;
  query: TQuery;
  params: TParams;
}

export interface WithApiOptions<TBody, TQuery, TParams> {
  roles?: Role[] | "public" | "any";
  schema?: {
    body?: ZodSchema<TBody>;
    query?: ZodSchema<TQuery>;
    params?: ZodSchema<TParams>;
  };
}

export function withApi<TBody = unknown, TQuery = unknown, TParams = unknown, TResponse = unknown>(
  options: WithApiOptions<TBody, TQuery, TParams>,
  handler: (ctx: ApiHandlerContext<TBody, TQuery, TParams>) => Promise<NextResponse<ApiResponseEnvelope<TResponse>>>
) {
  return async (req: NextRequest, routeContext?: { params?: Promise<TParams> }) => {
    try {
      // 1. Session & Auth Check
      let sessionUser: SessionUser | null = null;
      const session = await auth();
      if (session?.user) {
        sessionUser = {
          id: (session.user as { id?: string }).id || "",
          email: session.user.email || "",
          name: session.user.name || "",
          role: ((session.user as { role?: string }).role as Role) || "Pembeli",
        };
      }

      const roles = options.roles ?? "any";
      if (roles !== "public") {
        assertAuthenticated(sessionUser);
        if (Array.isArray(roles)) {
          assertHasRole(sessionUser, roles);
        }
      }

      // 2. Parse Params if any
      let rawParams: unknown = {};
      if (routeContext?.params) {
        rawParams = await routeContext.params;
      }
      const validatedParams = options.schema?.params
        ? options.schema.params.parse(rawParams)
        : (rawParams as TParams);

      // 3. Parse Query Params
      const searchParams = Object.fromEntries(req.nextUrl.searchParams.entries());
      const validatedQuery = options.schema?.query
        ? options.schema.query.parse(searchParams)
        : (searchParams as TQuery);

      // 4. Parse Body if applicable
      let validatedBody = {} as TBody;
      if (req.method === "POST" || req.method === "PUT" || req.method === "PATCH") {
        let jsonBody: unknown = {};
        try {
          const text = await req.text();
          if (text) {
            jsonBody = JSON.parse(text);
          }
        } catch {
          // Empty or invalid JSON
        }
        validatedBody = options.schema?.body
          ? options.schema.body.parse(jsonBody)
          : (jsonBody as TBody);
      }

      // 5. Delegate to handler
      return await handler({
        req,
        user: sessionUser!,
        body: validatedBody,
        query: validatedQuery,
        params: validatedParams,
      });
    } catch (err: unknown) {
      if (err instanceof ZodError) {
        logger.warn("Validation error in Route Handler", { errors: err.issues });
        return fail(new ValidationError("Validasi data gagal", err.issues));
      }
      if (err instanceof AppError) {
        logger.warn(`API AppError [${err.code}]: ${err.message}`, { details: err.details });
        return fail(err);
      }

      logger.error("Unhandled error in Route Handler", { error: String(err) });
      const devDetail =
        process.env.NODE_ENV !== "production" && err instanceof Error
          ? `: ${err.message}`
          : "";
      return fail(new AppError(`Terjadi kesalahan internal server${devDetail}`));
    }
  };
}
