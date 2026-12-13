import { toDateInput } from "@/lib/date.utils";
import { shiftPeriodo } from "@/lib/periodo.utils";
import {
  MESES_MAXIMOS_DESCUENTO,
  MESES_PREVIOS_DESCUENTO,
} from "../config/desembolsos.config";

/** Formato `YYYY-MM-DD` de las fechas usadas en el formulario */
export const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const ZONA_HORARIA_LIMA = "America/Lima";

const fechaLimaFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: ZONA_HORARIA_LIMA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const PALABRAS_MESES: Record<number, string> = {
  1: "un mes",
  2: "dos meses",
  3: "tres meses",
};

const formatPartesLima = (fecha: Date): string => {
  const partes = fechaLimaFormatter.formatToParts(fecha);
  const get = (tipo: string) =>
    partes.find((parte) => parte.type === tipo)?.value ?? "";

  return `${get("year")}-${get("month")}-${get("day")}`;
};

/**
 * Convierte una fecha (instante ISO como `created_at` o `Date`) a `YYYY-MM-DD` en hora de Lima
 */
export const toFechaLima = (valor: string | Date): string => {
  if (typeof valor === "string") {
    if (ISO_DATE_REGEX.test(valor)) return valor;

    const fecha = new Date(valor);
    if (Number.isNaN(fecha.getTime())) return toDateInput(valor);

    return formatPartesLima(fecha);
  }

  return formatPartesLima(valor);
};

/**
 * Obtiene la fecha de hoy (`YYYY-MM-DD`) según la hora de Lima
 */
export const getHoyLima = (): string => toFechaLima(new Date());

/**
 * Calcula los meses mínimo y máximo (`YYYY-MM`) permitidos para descontar una entrega
 */
export const getRangoDescuento = (fecha: string) => {
  const mesEntrega = fecha.slice(0, 7);

  return {
    minimo: shiftPeriodo(mesEntrega, -MESES_PREVIOS_DESCUENTO),
    maximo: shiftPeriodo(mesEntrega, MESES_MAXIMOS_DESCUENTO),
  };
};

/**
 * Expresa en palabras una cantidad de meses (p. ej. "un mes", "dos meses")
 */
export const getTextoMeses = (meses: number): string =>
  PALABRAS_MESES[meses] ?? `${meses} meses`;

/**
 * Frase del límite previo para mensajes y ayuda del mes de descuento
 */
export const getTextoMesesPrevios = (meses: number): string =>
  meses === 1 ? "el mes anterior" : `${getTextoMeses(meses)} antes`;
