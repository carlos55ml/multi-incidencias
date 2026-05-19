import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const globalOptions = [
  { label: "Urgencia inmediata", value: "urgent" },
  { label: "Asistencia en carretera", value: "roadside" },
  { label: "Traslado médico", value: "medical-transfer" },
  { label: "Atención sanitaria urgente", value: "urgent-healthcare" },
  { label: "Intervención domiciliaria", value: "home-visit" },
  { label: "Seguimiento ambulatorio", value: "outpatient-follow-up" },
  { label: "Coordinación con servicios sociales", value: "social-services" },
  { label: "Evaluación y derivación", value: "assessment-referral" },
];

async function main() {
  for (const option of globalOptions) {
    const existing = await prisma.interventionOption.findFirst({
      where: { value: option.value, tenantId: null },
    });

    if (!existing) {
      await prisma.interventionOption.create({
        data: {
          label: option.label,
          value: option.value,
          tenantId: null,
        },
      });
    } else if (existing.label !== option.label) {
      await prisma.interventionOption.update({
        where: { id: existing.id },
        data: { label: option.label },
      });
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
