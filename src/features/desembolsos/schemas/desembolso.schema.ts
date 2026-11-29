import { zodResolver } from "@hookform/resolvers/zod";
import type { Resolver } from "react-hook-form";
import { z } from "zod";

import { getTodayIsoDate } from "@/lib/date.utils";
import { zodResolverOptions } from "@/lib/zodMessages.utils";

const PERIODO_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

/** Esquema del formulario para registrar la entrega de un adelanto */
export const DesembolsoFormSchema = z.object({
  fecha: z
    .string()
    .trim()
    .min(1, "Ingresa la fecha de entrega")
    .pipe(z.iso.date("Ingresa una fecha válida"))
    .refine(
      (valor) => valor <= getTodayIsoDate(),
      "La fecha de entrega no puede ser futura",
    ),
  periodo_descuento: z
    .string()
    .trim()
    .regex(PERIODO_REGEX, "Elige un mes de descuento válido"),
  referencia: z
    .string()
    .trim()
    .min(1, "Ingresa la referencia")
    .min(5, "La referencia debe tener al menos 5 caracteres")
    .max(200, "La referencia no puede superar los 200 caracteres"),
});

const baseResolver = zodResolver(DesembolsoFormSchema, zodResolverOptions);

/** Valores del formulario antes de validar */
export type DesembolsoFormValues = Parameters<typeof baseResolver>[0];

/** Datos validados del formulario */
export type DesembolsoFormDatos =
  typeof baseResolver extends Resolver<
    DesembolsoFormValues,
    unknown,
    infer Datos
  >
    ? Datos
    : never;

/** Resolver del formulario para registrar el desembolso */
export const desembolsoResolver = baseResolver;
