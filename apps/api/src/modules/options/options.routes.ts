import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { AppError } from "../../middleware/error-handler";
import * as optionsService from "./options.service";

export const optionsRouter = Router();

optionsRouter.get("/intervention", authenticate, async (req, res, next) => {
  try {
    if (!req.tenantId) {
      throw new AppError(401, "Autenticación requerida");
    }
    const options = await optionsService.listInterventionOptions(req.tenantId);
    res.json({ options });
  } catch (err) {
    next(err);
  }
});
