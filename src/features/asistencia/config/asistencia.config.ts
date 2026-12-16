import type { StatusTone } from "@/components/feedback/statusTone.config";
import type { SelectOption } from "@/lib/types/options.types";
import type { EstadoResumen, TipoMarca } from "../types/asistencia.types";

/** Nombre y tono de cada estado del resumen mensual */
export const ESTADO_RESUMEN: Record<
  EstadoResumen,
  { label: string; tone: StatusTone }
> = {
  PENDIENTE: { label: "Pendiente", tone: "warning" },
  APROBADO: { label: "Aprobado", tone: "success" },
  RECHAZADO: { label: "Rechazado", tone: "danger" },
};

/**
 * Nombre y tono de cada estado de un día, por el código que envía el backend
 *
 * @remarks
 * Los días sin color propio (descansos, fuera del vínculo...) son neutros.
 */
export const ESTADO_DIA: Record<string, { label: string; tone: StatusTone }> = {
  ASISTENCIA_REGISTRADA: { label: "Asistió", tone: "success" },
  MARCACION_INCOMPLETA: { label: "Marcación incompleta", tone: "warning" },
  FALTA_INJUSTIFICADA: { label: "Falta injustificada", tone: "danger" },
  AUSENCIA_SIN_GOCE: { label: "Ausencia sin goce", tone: "warning" },
  AUSENCIA_PENDIENTE: { label: "Ausencia por verificar", tone: "warning" },
  JUSTIFICADA: { label: "Justificada", tone: "info" },
  PENDIENTE: { label: "Pendiente", tone: "warning" },
  NO_EVALUADO: { label: "Sin evaluar", tone: "neutral" },
  DESCANSO_SEMANAL: { label: "Descanso semanal", tone: "neutral" },
  FERIADO_O_DESCANSO_ACORDADO: { label: "Feriado o descanso", tone: "neutral" },
  TRABAJO_DESCANSO: {
    label: "Trabajó en su descanso (se paga)",
    tone: "info",
  },
  DESCANSO_SUSTITUTORIO: {
    label: "Descanso sustitutorio",
    tone: "info",
  },
  FUERA_DE_VINCULO: { label: "Fuera del vínculo", tone: "neutral" },
};

/** Estados de un día que hay que revisar o corregir */
export const ESTADOS_DIA_CON_PROBLEMA = [
  "FALTA_INJUSTIFICADA",
  "MARCACION_INCOMPLETA",
  "AUSENCIA_PENDIENTE",
  "AUSENCIA_SIN_GOCE",
  "PENDIENTE",
];

/** Estados de un día de descanso o feriado, antes o después de compensarlo */
export const ESTADOS_DIA_DESCANSO = [
  "DESCANSO_SEMANAL",
  "FERIADO_O_DESCANSO_ACORDADO",
  "TRABAJO_DESCANSO",
  "DESCANSO_SUSTITUTORIO",
];

/** Estados sin resolución, salvo si hubo marcaciones en un descanso */
export const ESTADOS_DIA_SIN_RESOLVER = [
  "FUERA_DE_VINCULO",
  "DESCANSO_SEMANAL",
  "FERIADO_O_DESCANSO_ACORDADO",
];

/** Alerta del backend cuando el empleado no tiene jornada para ese día: el día no se calcula */
export const ALERTA_SIN_JORNADA = "JORNADA_HISTORICA_NO_ASIGNADA";

/** Texto de las alertas de un día, por el código que envía el backend */
export const ALERTA_LABELS: Record<string, string> = {
  [ALERTA_SIN_JORNADA]: "Sin jornada asignada",
  AUSENCIA_REQUIERE_VERIFICACION: "La ausencia necesita verificación",
  DECISION_DE_AUSENCIA_INCOMPATIBLE_CON_MARCACIONES:
    "Decisión de ausencia incompatible con marcaciones",
  SOBRETIEMPO_REQUIERE_REVISION: "Sobretiempo requiere revisión",
  SOLICITUD_DE_ASISTENCIA_SIN_FECHAS: "Una solicitud no tiene fechas",
  INCAPACIDAD_MEDICA_REQUIERE_REVISION_DE_SUBSIDIOS:
    "La incapacidad médica requiere revisar subsidios",
  JORNADA_NO_SOPORTADA_POR_EL_ALCANCE_DE_40_O_48_HORAS:
    "La jornada no está soportada (solo de 40 o 48 horas)",
  TRABAJO_EN_DESCANSO_REQUIERE_LIQUIDACION_ESPECIFICA:
    "Trabajó en un día de descanso: falta decidir si se paga o se compensa",
};

/** Tipos de marcación, con los valores que acepta el contrato */
export const TIPO_MARCA_OPTIONS: SelectOption[] = [
  { value: "ENTRADA", label: "Entrada" },
  { value: "SALIDA_ALMUERZO", label: "Salida a almorzar" },
  { value: "ENTRADA_ALMUERZO", label: "Regreso de almorzar" },
  { value: "SALIDA", label: "Salida" },
];

/** Nombre de cada tipo de marcación */
export const TIPO_MARCA_LABELS = Object.fromEntries(
  TIPO_MARCA_OPTIONS.map(({ value, label }) => [value, label]),
) as Record<TipoMarca, string>;

/** Qué se resuelve de un día */
export const TIPO_DECISION_OPTIONS = [
  { value: "AUSENCIA", label: "Ausencia del día" },
  { value: "MARCACIONES", label: "Corregir marcaciones" },
  { value: "SOBRETIEMPO", label: "Sobretiempo" },
  { value: "TRABAJO_DESCANSO", label: "Trabajo en día de descanso" },
] as const satisfies readonly SelectOption[];

/** Cómo se compensa un día de descanso trabajado */
export const COMPENSACION_DESCANSO_OPTIONS: SelectOption[] = [
  { value: "PAGO", label: "Pagar el día trabajado (con sobretasa)" },
  {
    value: "DESCANSO_SUSTITUTORIO",
    label: "Darle otro día de descanso a cambio",
  },
];

/** Si el colaborador está exceptuado del pago adicional por trabajar en su descanso */
export const EXCEPCION_DESCANSO_OPTIONS: SelectOption[] = [
  { value: "NO", label: "No, corresponde el pago adicional" },
  {
    value: "SI",
    label: "Sí, está exceptuado (cargo de dirección o sin fiscalización inmediata)",
  },
];

/** Cómo se resuelve una ausencia, con los valores que acepta el contrato */
export const RESULTADO_AUSENCIA_OPTIONS: SelectOption[] = [
  { value: "FALTA_INJUSTIFICADA", label: "Falta injustificada" },
  { value: "CON_GOCE", label: "Ausencia con goce de haber" },
  { value: "SIN_GOCE", label: "Ausencia sin goce de haber" },
  { value: "INTERRUPCION_TECNICA", label: "Interrupción técnica" },
];

/** Si se reconoce o no el sobretiempo de un día */
export const RECONOCER_SOBRETIEMPO_OPTIONS: SelectOption[] = [
  { value: "SI", label: "Reconocer el sobretiempo" },
  { value: "NO", label: "No reconocer el sobretiempo" },
];

/** Cómo cuenta la tardanza cuando supera la tolerancia de la jornada */
export const POLITICA_TOLERANCIA_OPTIONS: SelectOption[] = [
  { value: "COMPLETA", label: "Contar toda la tardanza" },
  { value: "EXCESO", label: "Contar solo lo que pasa de la tolerancia" },
];

/** Límites del sustento de una marcación manual */
export const EVIDENCIA_MARCACION = {
  timeoutSubidaMs: 60_000,
  maxArchivos: 1,
  maxBytes: 5 * 1024 * 1024,
  maxNombre: 150,
  formatos: new Map<string, readonly string[]>([
    ["image/jpeg", [".jpg", ".jpeg"]],
    ["image/png", [".png"]],
    ["image/webp", [".webp"]],
    ["application/pdf", [".pdf"]],
  ]),
};

/** Zona horaria fija de Lima (sin horario de verano) para las marcaciones manuales */
export const ZONA_LIMA = "-05:00";
