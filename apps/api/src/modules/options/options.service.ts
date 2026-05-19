import { prisma } from "../../lib/prisma";

export async function listInterventionOptions(tenantId: string) {
  return prisma.interventionOption.findMany({
    where: {
      OR: [{ tenantId: null }, { tenantId }],
    },
    orderBy: { label: "asc" },
    select: {
      id: true,
      label: true,
      value: true,
    },
  });
}
