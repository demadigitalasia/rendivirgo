import { timingSafeEqual } from "node:crypto";
import { ExecutionContext, Injectable } from "@nestjs/common";
import { ThrottlerGuard } from "@nestjs/throttler";

export const INTERNAL_TOKEN_HEADER = "x-rv-internal-token";

/**
 * The storefront renders pages on the Next.js server, which calls this API from one
 * address for every visitor. Throttling those calls per IP makes all visitors share a
 * single 300/min bucket, so a crawler or traffic spike turns product pages into 500s.
 *
 * Requests carrying the shared INTERNAL_API_TOKEN skip the global throttle. Without the
 * env var set, nothing is skipped. The public /api proxy strips this header, and a
 * guessed value never matches.
 */
@Injectable()
export class InternalAwareThrottlerGuard extends ThrottlerGuard {
  protected async shouldSkip(context: ExecutionContext): Promise<boolean> {
    if (isInternalRequest(context.switchToHttp().getRequest<{ headers?: Record<string, unknown> }>())) return true;
    return super.shouldSkip(context);
  }
}

export function isInternalRequest(request: { headers?: Record<string, unknown> } | undefined, secret = process.env.INTERNAL_API_TOKEN): boolean {
  if (!secret || secret.length < 32) return false;
  const provided = request?.headers?.[INTERNAL_TOKEN_HEADER];
  if (typeof provided !== "string") return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}
