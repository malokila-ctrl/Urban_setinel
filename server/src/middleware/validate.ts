import type { Request, Response, NextFunction } from "express";
import { ZodError, type ZodSchema } from "zod";

/** Validate req.body against a Zod schema and replace req.body with the parsed value. */
export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (e) {
      if (e instanceof ZodError) {
        return res.status(400).json({
          success: false,
          error: "Entrées invalides",
          details: e.flatten().fieldErrors,
        });
      }
      next(e);
    }
  };
}
