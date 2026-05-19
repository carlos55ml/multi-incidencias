import { Router, type Request } from "express";
import { step1Schema, step2Schema } from "@app/shared";
import { isUuid } from "../../lib/uuid";
import { authenticate } from "../../middleware/authenticate";
import { validateBody } from "../../middleware/validate";
import { AppError } from "../../middleware/error-handler";
import * as submissionsService from "./submissions.service";

export const submissionsRouter = Router();

function paramId(req: Request): string {
  const raw = req.params.id;
  return typeof raw === "string" ? raw : raw[0];
}

function assertSubmissionUuid(id: string): void {
  if (!isUuid(id)) {
    throw new AppError(400, "Identificador de envío inválido");
  }
}

submissionsRouter.use(authenticate);

submissionsRouter.post("/", validateBody(step1Schema), async (req, res, next) => {
  try {
    if (!req.user || !req.tenantId) {
      throw new AppError(401, "Autenticación requerida");
    }
    const submission = await submissionsService.createSubmission(
      req.tenantId,
      req.user.sub,
      req.body
    );
    res.status(201).json({ submission });
  } catch (err) {
    next(err);
  }
});

submissionsRouter.get("/", async (req, res, next) => {
  try {
    if (!req.tenantId) {
      throw new AppError(401, "Autenticación requerida");
    }
    const q = typeof req.query.q === "string" ? req.query.q : undefined;
    const submissions = await submissionsService.listSubmissions(
      req.tenantId,
      q
    );
    res.json({ submissions });
  } catch (err) {
    next(err);
  }
});

submissionsRouter.get("/:id", async (req, res, next) => {
  try {
    if (!req.tenantId) {
      throw new AppError(401, "Autenticación requerida");
    }
    const id = paramId(req);
    assertSubmissionUuid(id);
    const submission = await submissionsService.getSubmission(req.tenantId, id);
    res.json({ submission });
  } catch (err) {
    next(err);
  }
});

submissionsRouter.patch(
  "/:id/step-1",
  validateBody(step1Schema),
  async (req, res, next) => {
    try {
      if (!req.tenantId) {
        throw new AppError(401, "Autenticación requerida");
      }
      const id = paramId(req);
      assertSubmissionUuid(id);
      const submission = await submissionsService.updateSubmissionStep1(
        req.tenantId,
        id,
        req.body
      );
      res.json({ submission });
    } catch (err) {
      next(err);
    }
  }
);

submissionsRouter.patch(
  "/:id",
  validateBody(step2Schema),
  async (req, res, next) => {
    try {
      if (!req.tenantId) {
        throw new AppError(401, "Autenticación requerida");
      }
      const id = paramId(req);
      assertSubmissionUuid(id);
      const submission = await submissionsService.updateSubmissionStep2(
        req.tenantId,
        id,
        req.body
      );
      res.json({ submission });
    } catch (err) {
      next(err);
    }
  }
);

submissionsRouter.post("/:id/complete", async (req, res, next) => {
  try {
    if (!req.tenantId) {
      throw new AppError(401, "Autenticación requerida");
    }
    const id = paramId(req);
    assertSubmissionUuid(id);
    const submission = await submissionsService.markSubmissionCompleted(
      req.tenantId,
      id
    );
    res.json({ submission });
  } catch (err) {
    next(err);
  }
});

submissionsRouter.delete("/:id", async (req, res, next) => {
  try {
    if (!req.tenantId) {
      throw new AppError(401, "Autenticación requerida");
    }
    const id = paramId(req);
    assertSubmissionUuid(id);
    await submissionsService.deleteSubmission(req.tenantId, id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});
