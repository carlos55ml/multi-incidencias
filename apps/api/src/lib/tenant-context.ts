import { prisma } from "./prisma";

/**
 * Runs a callback inside a transaction with PostgreSQL RLS tenant context set.
 */
export async function withTenantContext<T>(
  tenantId: string,
  fn: (tx: typeof prisma) => Promise<T>
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT set_config('app.tenant_id', ${tenantId}, true)`;
    return fn(tx as typeof prisma);
  });
}
