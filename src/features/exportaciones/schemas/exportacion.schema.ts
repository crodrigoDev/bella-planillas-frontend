import type { SolicitarExportacionDto } from "@jyp/shared-contracts";
import { z } from "zod";

import { getPeriodoActual } from "@/lib/periodo.utils";
import { CONCEPTOS_PLAME } from "../config/exportaciones.config";
import type {
  CampoConceptoPlame,
  TipoCuentaAbonoBcp,
} from "../types/exportaciones.types";
import {
  esReferenciaBcpValida,
  getHoyLimaIsoDate,
  normalizarTextoBcp,
} from "../utils/exportaciones.utils";

const ConceptosPlameSchema = z.object({
  recargo_nocturno: z.string(),
  gratificacion: z.string(),
  bonif_extraordinaria: z.string(),
  bono_extraordinario: z.string(),
  descuento_sin_goce: z.string(),
  descuento_dso: z.string(),
  descuento_autorizado: z.string(),
  descuento_eps: z.string(),
});

/** Valores iniciales vacíos para los códigos de la Tabla 22 */
export const CONCEPTOS_PLAME_VACIOS: Record<CampoConceptoPlame, string> = {
  recargo_nocturno: "",
  gratificacion: "",
  bonif_extraordinaria: "",
  bono_extraordinario: "",
  descuento_sin_goce: "",
  descuento_dso: "",
  descuento_autorizado: "",
  descuento_eps: "",
};

/**
 * Esquema del formulario para solicitar una exportación mensual
 */
export const NuevaExportacionFormSchema = z
  .object({
    tipo: z.enum(["COSTOS", "BOLETAS", "PLAME", "BCP_HABERES"]),
    periodo: z
      .string()
      .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "El mes debe tener un formato válido")
      .refine(
        (valor) => valor <= getPeriodoActual(),
        "No se pueden exportar planillas de un mes futuro",
      ),
    alcance: z.enum(["TODOS", "COLABORADOR"]),
    empleadoId: z.string().optional(),
    confirmarMontosPagados: z.boolean(),
    conceptosPlame: ConceptosPlameSchema,
    cuentaCargo: z.string(),
    tipoCuentaCargo: z.enum(["C", "M"]).or(z.literal("")),
    fechaPago: z.string(),
    referencia: z.string(),
  })
  .superRefine((datos, ctx) => {
    if (datos.alcance === "COLABORADOR" && !datos.empleadoId?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["empleadoId"],
        message: "Elige un colaborador",
      });
    }

    if (datos.tipo === "PLAME") {
      if (!datos.confirmarMontosPagados) {
        ctx.addIssue({
          code: "custom",
          path: ["confirmarMontosPagados"],
          message:
            "Confirma que los montos del mes ya se pagaron y descontaron",
        });
      }

      for (const { campo } of CONCEPTOS_PLAME) {
        const valor = datos.conceptosPlame[campo].trim();
        if (valor !== "" && !/^\d{4}$/.test(valor)) {
          ctx.addIssue({
            code: "custom",
            path: ["conceptosPlame", campo],
            message: "Escribe un código de 4 dígitos",
          });
        }
      }

      return;
    }

    if (datos.tipo !== "BCP_HABERES") return;

    if (!/^\d{13}$/.test(datos.cuentaCargo.trim())) {
      ctx.addIssue({
        code: "custom",
        path: ["cuentaCargo"],
        message: "Escribe una cuenta de cargo de 13 dígitos",
      });
    }

    if (datos.tipoCuentaCargo !== "C" && datos.tipoCuentaCargo !== "M") {
      ctx.addIssue({
        code: "custom",
        path: ["tipoCuentaCargo"],
        message: "Elige el tipo de cuenta de cargo",
      });
    }

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(datos.fechaPago) ||
      datos.fechaPago < getHoyLimaIsoDate()
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["fechaPago"],
        message: "La fecha de pago debe ser hoy o posterior",
      });
    }

    if (!esReferenciaBcpValida(datos.referencia)) {
      ctx.addIssue({
        code: "custom",
        path: ["referencia"],
        message:
          "Escribe de 1 a 40 caracteres válidos (letras, números, espacios o . ( ) # / @ & -)",
      });
    }
  });

export type NuevaExportacionDatos = z.output<typeof NuevaExportacionFormSchema>;

/**
 * Arma el DTO de solicitud omitiendo campos opcionales no usados
 */
export const toSolicitarExportacionDto = (
  valores: NuevaExportacionDatos,
  idempotencia: string,
  tiposCuentaAbono?: Record<string, TipoCuentaAbonoBcp>,
): SolicitarExportacionDto => {
  const conceptos: Record<string, string> = {};

  if (valores.tipo === "PLAME") {
    for (const { campo } of CONCEPTOS_PLAME) {
      const codigo = valores.conceptosPlame[campo].trim();
      if (codigo) {
        conceptos[campo] = codigo;
      }
    }
  }

  let configuracion: SolicitarExportacionDto["configuracion"] = {};

  if (valores.tipo === "PLAME") {
    configuracion = {
      confirmar_montos_pagados: true,
      ...(Object.keys(conceptos).length > 0
        ? {
            conceptos_plame:
              conceptos as SolicitarExportacionDto["configuracion"]["conceptos_plame"],
          }
        : {}),
    };
  } else if (valores.tipo === "BCP_HABERES") {
    configuracion = {
      cuenta_cargo: valores.cuentaCargo.trim(),
      tipo_cuenta_cargo: valores.tipoCuentaCargo as "C" | "M",
      fecha_pago: valores.fechaPago,
      referencia: normalizarTextoBcp(valores.referencia),
      ...(tiposCuentaAbono && Object.keys(tiposCuentaAbono).length > 0
        ? { tipos_cuenta_abono: tiposCuentaAbono }
        : {}),
    };
  }

  return {
    tipo: valores.tipo,
    periodo: valores.periodo,
    ...(valores.alcance === "COLABORADOR" && valores.empleadoId?.trim()
      ? { empleado_id: valores.empleadoId.trim() }
      : {}),
    idempotencia,
    configuracion,
  } satisfies SolicitarExportacionDto;
};
