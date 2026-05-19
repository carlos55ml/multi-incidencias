import { Prisma, SubmissionStatus } from "@prisma/client";
import type { Step1Input, Step2Input } from "@app/shared";
import { prisma } from "../../lib/prisma";
import { generateNextSubmissionId } from "../../lib/submission-id";
import { withTenantContext } from "../../lib/tenant-context";
import { AppError } from "../../middleware/error-handler";

function submissionWhere(tenantId: string, submissionUuid: string) {
  return { id: submissionUuid, tenantId };
}

function mapSubmission(submission: {
  id: string;
  referenceId: string;
  nombre: string;
  apellidos: string;
  lugar: string;
  status: string;
  interventionOptionId: string | null;
  userId: string;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  interventionOption?: { id: string; label: string; value: string } | null;
}) {
  return {
    id: submission.id,
    referenceId: submission.referenceId,
    nombre: submission.nombre,
    apellidos: submission.apellidos,
    lugar: submission.lugar,
    status: submission.status,
    interventionOptionId: submission.interventionOptionId,
    interventionOption: submission.interventionOption ?? null,
    userId: submission.userId,
    tenantId: submission.tenantId,
    createdAt: submission.createdAt.toISOString(),
    updatedAt: submission.updatedAt.toISOString(),
  };
}

async function resolveNextReferenceId(
  tx: Pick<typeof prisma, "formSubmission">,
  tenantId: string
): Promise<string> {
  const last = await tx.formSubmission.findFirst({
    where: { tenantId },
    orderBy: { referenceId: "desc" },
    select: { referenceId: true },
  });

  return generateNextSubmissionId(last?.referenceId ?? null);
}

export async function createSubmission(
  tenantId: string,
  userId: string,
  input: Step1Input
) {
  const submission = await withTenantContext(tenantId, async (tx) => {
    const referenceId = await resolveNextReferenceId(tx, tenantId);

    return tx.formSubmission.create({
      data: {
        referenceId,
        nombre: input.nombre,
        apellidos: input.apellidos,
        lugar: input.lugar,
        status: SubmissionStatus.in_progress,
        userId,
        tenantId,
      },
      include: { interventionOption: true },
    });
  });

  return mapSubmission(submission);
}

export async function updateSubmissionStep1(
  tenantId: string,
  submissionUuid: string,
  input: Step1Input
) {
  const existing = await withTenantContext(tenantId, async (tx) => {
    return tx.formSubmission.findFirst({
      where: submissionWhere(tenantId, submissionUuid),
    });
  });

  if (!existing) {
    throw new AppError(404, "Envío no encontrado");
  }

  if (existing.status === SubmissionStatus.completed) {
    throw new AppError(400, "No se puede editar un envío completado");
  }

  const submission = await withTenantContext(tenantId, async (tx) => {
    return tx.formSubmission.update({
      where: { id: submissionUuid },
      data: {
        nombre: input.nombre,
        apellidos: input.apellidos,
        lugar: input.lugar,
      },
      include: { interventionOption: true },
    });
  });

  return mapSubmission(submission);
}

export async function updateSubmissionStep2(
  tenantId: string,
  submissionUuid: string,
  input: Step2Input
) {
  const option = await prisma.interventionOption.findFirst({
    where: {
      id: input.interventionOptionId,
      OR: [{ tenantId: null }, { tenantId }],
    },
  });

  if (!option) {
    throw new AppError(400, "Opción de intervención no válida");
  }

  const existing = await withTenantContext(tenantId, async (tx) => {
    return tx.formSubmission.findFirst({
      where: submissionWhere(tenantId, submissionUuid),
    });
  });

  if (!existing) {
    throw new AppError(404, "Envío no encontrado");
  }

  if (existing.status === SubmissionStatus.completed) {
    throw new AppError(400, "No se puede editar un envío completado");
  }

  const submission = await withTenantContext(tenantId, async (tx) => {
    return tx.formSubmission.update({
      where: { id: submissionUuid },
      data: {
        interventionOptionId: input.interventionOptionId,
      },
      include: { interventionOption: true },
    });
  });

  return mapSubmission(submission);
}

export async function markSubmissionCompleted(
  tenantId: string,
  submissionUuid: string
) {
  const existing = await withTenantContext(tenantId, async (tx) => {
    return tx.formSubmission.findFirst({
      where: submissionWhere(tenantId, submissionUuid),
    });
  });

  if (!existing) {
    throw new AppError(404, "Envío no encontrado");
  }

  if (existing.status === SubmissionStatus.completed) {
    throw new AppError(400, "Este envío ya está completado");
  }

  const submission = await withTenantContext(tenantId, async (tx) => {
    return tx.formSubmission.update({
      where: { id: submissionUuid },
      data: { status: SubmissionStatus.completed },
      include: { interventionOption: true },
    });
  });

  return mapSubmission(submission);
}

export async function deleteSubmission(
  tenantId: string,
  submissionUuid: string
) {
  const existing = await withTenantContext(tenantId, async (tx) => {
    return tx.formSubmission.findFirst({
      where: submissionWhere(tenantId, submissionUuid),
    });
  });

  if (!existing) {
    throw new AppError(404, "Envío no encontrado");
  }

  await withTenantContext(tenantId, async (tx) => {
    await tx.formSubmission.delete({
      where: { id: submissionUuid },
    });
  });
}

export async function listSubmissions(tenantId: string, search?: string) {
  const q = search?.trim();

  const where: Prisma.FormSubmissionWhereInput = { tenantId };

  if (q) {
    where.OR = [
      { referenceId: { contains: q, mode: "insensitive" } },
      { nombre: { contains: q, mode: "insensitive" } },
      { apellidos: { contains: q, mode: "insensitive" } },
    ];
  }

  const submissions = await withTenantContext(tenantId, async (tx) => {
    return tx.formSubmission.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { interventionOption: true },
    });
  });

  return submissions.map(mapSubmission);
}

export async function getSubmission(tenantId: string, submissionUuid: string) {
  const submission = await withTenantContext(tenantId, async (tx) => {
    return tx.formSubmission.findFirst({
      where: submissionWhere(tenantId, submissionUuid),
      include: { interventionOption: true },
    });
  });

  if (!submission) {
    throw new AppError(404, "Envío no encontrado");
  }

  return mapSubmission(submission);
}
