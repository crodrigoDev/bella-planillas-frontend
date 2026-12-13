import type { SelectOption } from "@/lib/types/options.types";
import type { RegimenPension } from "../types/datosFinancieros.types";

/**
 * Descripciones de los regímenes de pensión, por el nombre que guarda el backend
 */
export const REGIMEN_PENSION_LABELS: Record<string, string> = {
  ONP: "ONP - Sistema Nacional de Pensiones",
  SPP: "SPP - Sistema Privado de Pensiones (AFP)",
};

/**
 * Indica si un régimen de pensión es el de las AFP
 *
 * @remarks
 * Es la misma comprobación que hace el backend al guardar los datos financieros.
 */
export const esRegimenAfp = (nombre: string | undefined): boolean =>
  /AFP|SPP/i.test(nombre ?? "");

/**
 * Indica si el régimen elegido (por su id) es el de las AFP según el catálogo
 */
export const isRegimenAfp = (
  regimenes: RegimenPension[] | undefined,
  idRegimen: string | undefined,
): boolean =>
  esRegimenAfp(regimenes?.find((regimen) => regimen.id === idRegimen)?.nombre);

/**
 * Tipos de comisión de la AFP, con los valores que acepta el contrato
 */
export const TIPO_COMISION_OPTIONS: SelectOption[] = [
  { value: "FLUJO", label: "Comisión sobre flujo (remuneración)" },
  { value: "MIXTA", label: "Comisión mixta (flujo y saldo)" },
];

/**
 * Tipos de cuenta bancaria, con los valores que acepta el contrato
 */
export const TIPO_CUENTA_OPTIONS: SelectOption[] = [
  { value: "SUELDO", label: "Cuenta sueldo / haberes" },
  { value: "AHORROS", label: "Cuenta de ahorros" },
  { value: "CORRIENTE", label: "Cuenta corriente" },
];

/**
 * Regímenes de salud, con los valores que acepta el contrato
 */
export const REGIMEN_SALUD_OPTIONS: SelectOption[] = [
  { value: "ESSALUD_REGULAR", label: "EsSalud regular" },
  { value: "EPS", label: "EPS" },
  { value: "ESSALUD_Y_EPS", label: "EsSalud y EPS" },
  { value: "SCTR", label: "SCTR salud y pensión" },
];

/** Regímenes de salud que piden los datos de la EPS */
export const REGIMENES_SALUD_CON_EPS = ["EPS", "ESSALUD_Y_EPS"];

/**
 * Campos de SCTR que la aplicación todavía no edita y se omiten al validar y enviar
 *
 * @remarks
 * Al tener valores por defecto en el esquema compartido, incluirlos
 * sobrescribiría lo guardado en el servidor.
 */
export const CAMPOS_SCTR_OMITIDOS = {
  sctr_salud: true,
  sctr_salud_condicion: true,
  sctr_salud_entidad: true,
  sctr_salud_tasa: true,
  sctr_pension: true,
  sctr_pension_condicion: true,
  sctr_pension_entidad: true,
  sctr_pension_tasa: true,
} as const;
