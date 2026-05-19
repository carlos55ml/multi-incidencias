import { Router } from "express";
import rateLimit from "express-rate-limit";
import { loginSchema, registerSchema } from "@app/shared";
import { authenticate } from "../../middleware/authenticate";
import { validateBody } from "../../middleware/validate";
import { AppError } from "../../middleware/error-handler";
import * as authService from "./auth.service";

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { error: "Demasiados intentos, inténtalo más tarde" },
});

export const authRouter = Router();

authRouter.post(
  "/register",
  authLimiter,
  validateBody(registerSchema),
  async (req, res, next) => {
    try {
      const result = await authService.register(req.body);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  }
);

authRouter.post(
  "/login",
  authLimiter,
  validateBody(loginSchema),
  async (req, res, next) => {
    try {
      const result = await authService.login(req.body);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

authRouter.get("/me", authenticate, async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError(401, "Autenticación requerida");
    }
    const result = await authService.getMe(req.user.sub);
    res.json(result);
  } catch (err) {
    next(err);
  }
});
