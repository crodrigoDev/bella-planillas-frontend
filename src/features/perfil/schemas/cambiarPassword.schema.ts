import { RestablecerPasswordSchema } from "@jyp/shared-contracts";
import { z } from "zod";

/**
 * Esquema para validar el cambio de contraseña del usuario autenticado
 */
export const CambiarPasswordSchema = z
  .object({
    password_actual: z.string().min(1, "Ingresa tu contraseña actual"),
    nueva_password: RestablecerPasswordSchema.shape.nueva_password,
    confirmar_password: z.string().min(1, "Confirma la nueva contraseña"),
  })
  .refine((values) => values.nueva_password !== values.password_actual, {
    message: "La nueva contraseña debe ser diferente a la contraseña actual.",
    path: ["nueva_password"],
  })
  .refine((values) => values.nueva_password === values.confirmar_password, {
    message: "Las contraseñas no coinciden",
    path: ["confirmar_password"],
  });

export type CambiarPasswordValues = z.input<typeof CambiarPasswordSchema>;
export type CambiarPasswordDatos = z.output<typeof CambiarPasswordSchema>;
