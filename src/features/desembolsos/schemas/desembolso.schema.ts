import { zodResolver } from "@hookform/resolvers/zod";
import type { Resolver } from "react-hook-form";
import { z } from "zod";

import { formatDate } from "@/lib/format.utils";
import { zodResolverOptions } from "@/lib/zodMessages.utils";
import {
  MESES_MAXIMOS_DESCUENTO,
  MESES_PREVIOS_DESCUENTO,
} from "../config/desembolsos.config";
import {
  getHoyLima,
  getRangoDescuento,
  getTextoMeses,
  getTextoMesesPrevios,
  ISO_DATE_REGEX,
} from "../utils/desembolsos.utils";

const PERIODO_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

/**
 * Crea el esquema del formulario para registrar la entrega de un adelanto
 *
 * @param fechaMinima - Fecha mínima permitida (día de creación de la solicitud en Lima)
 */
export const crearDesembolsoFormSchema = (fechaMinima: string) =>
  z
    .object({
      fecha: z
        .string()
        .trim()
        .min(1, "Ingresa la fecha de entrega")
        .pipe(z.iso.date("Ingresa una fecha válida"))
        .refine(
          (valor) => valor <= getHoyLima(),
          "La fecha de entrega no puede ser futura",
        )
        .refine(
          (valor) => !fechaMinima || valor >= fechaMinima,
          `La fecha de entrega no puede ser anterior a la solicitud (${formatDate(fechaMinima)})`,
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
    })
    .superRefine((datos, ctx) => {
      if (
        !ISO_DATE_REGEX.test(datos.fecha) ||
        !PERIODO_REGEX.test(datos.periodo_descuento)
      ) {
        return;
      }

      const { minimo, maximo } = getRangoDescuento(datos.fecha);

      if (datos.periodo_descuento < minimo) {
        ctx.addIssue({
          code: "custom",
          path: ["periodo_descuento"],
          message: `El mes de descuento puede ser, como mucho, ${getTextoMesesPrevios(MESES_PREVIOS_DESCUENTO)} a la entrega`,
        });
      } else if (datos.periodo_descuento > maximo) {
        ctx.addIssue({
          code: "custom",
          path: ["periodo_descuento"],
          message: `Elige un mes hasta ${getTextoMeses(MESES_MAXIMOS_DESCUENTO)} después de la entrega`,
        });
      }
    });

/** Devuelve el resolver del formulario con las reglas de fecha según la solicitud */
export const getDesembolsoResolver = (fechaMinima: string) =>
  zodResolver(crearDesembolsoFormSchema(fechaMinima), zodResolverOptions);

/** Valores del formulario antes de validar */
export type DesembolsoFormValues = Parameters<
  ReturnType<typeof getDesembolsoResolver>
>[0];

/** Datos validados del formulario */
export type DesembolsoFormDatos =
  ReturnType<typeof getDesembolsoResolver> extends Resolver<
    DesembolsoFormValues,
    unknown,
    infer Datos
  >
    ? Datos
    : never;
