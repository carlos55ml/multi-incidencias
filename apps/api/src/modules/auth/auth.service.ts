import type { LoginInput, RegisterInput } from "@app/shared";
import { prisma } from "../../lib/prisma";
import { hashPassword, verifyPassword } from "../../lib/password";
import { signToken } from "../../lib/jwt";
import { uniqueSlug } from "../../lib/slug";
import { AppError } from "../../middleware/error-handler";

export async function register(input: RegisterInput) {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
  });

  if (existing) {
    throw new AppError(409, "El email ya está registrado");
  }

  const passwordHash = await hashPassword(input.password);
  const slug = await uniqueSlug(input.tenantName, async (s) => {
    const found = await prisma.tenant.findUnique({ where: { slug: s } });
    return !!found;
  });

  const result = await prisma.$transaction(async (tx) => {
    const tenant = await tx.tenant.create({
      data: {
        name: input.tenantName,
        slug,
      },
    });

    const user = await tx.user.create({
      data: {
        email: input.email,
        passwordHash,
        role: "admin",
        tenantId: tenant.id,
      },
    });

    return { tenant, user };
  });

  const token = signToken({
    sub: result.user.id,
    tenantId: result.tenant.id,
    role: result.user.role,
    email: result.user.email,
  });

  return {
    token,
    user: {
      id: result.user.id,
      email: result.user.email,
      role: result.user.role,
      tenantId: result.tenant.id,
    },
    tenant: {
      id: result.tenant.id,
      name: result.tenant.name,
      slug: result.tenant.slug,
    },
  };
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    include: { tenant: true },
  });

  if (!user) {
    throw new AppError(401, "Credenciales inválidas");
  }

  const valid = await verifyPassword(input.password, user.passwordHash);

  if (!valid) {
    throw new AppError(401, "Credenciales inválidas");
  }

  const token = signToken({
    sub: user.id,
    tenantId: user.tenantId,
    role: user.role,
    email: user.email,
  });

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
    },
    tenant: {
      id: user.tenant.id,
      name: user.tenant.name,
      slug: user.tenant.slug,
    },
  };
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { tenant: true },
  });

  if (!user) {
    throw new AppError(404, "Usuario no encontrado");
  }

  return {
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
    },
    tenant: {
      id: user.tenant.id,
      name: user.tenant.name,
      slug: user.tenant.slug,
    },
  };
}
