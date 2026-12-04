import { assertSameOriginAdminRequest as assertSameOriginJsonRequest } from "#layers/auth/server/utils/admin-request";
import { enforceCustomApiRateLimit } from "#server/utils/custom-api-rate-limit";
import { unlinkAccountRequestSchema } from "#shared/auth/schemas/account";

export default defineEventHandler(async (event) => {
  setResponseHeader(event, "cache-control", "no-store");
  assertSameOriginJsonRequest(event);
  const { user } = await requireUserSession(event);
  await enforceCustomApiRateLimit(event, user.id, "account");

  const parsed = unlinkAccountRequestSchema.safeParse(await readBody(event));
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage:
        parsed.error.issues[0]?.message ?? "A linked account is required.",
    });
  }

  const headers = new Headers();
  for (const [name, value] of Object.entries(getRequestHeaders(event))) {
    if (value) headers.set(name, value);
  }

  // Better Auth verifies account ownership, requires a fresh session, and
  // rejects removing the final linked sign-in method.
  return await serverAuth().api.unlinkAccount({
    body: parsed.data,
    headers,
  });
});
