import { orDash } from "@/lib/format.utils";
import type {
  AsistenciaPlanilla,
  AvanceTrabajo,
  CabeceraPlanilla,
  ColaboradorObservacion,
  ErrorGeneracion,
  EstadoPlanilla,
  EstadoTrabajo,
  ObservacionAgrupada,
  PlanillaDetalle,
  TrabajoPlanillas,
} from "../types/planillas.types";

const ESTADOS_TRABAJO_FINALES: readonly EstadoTrabajo[] = [
  "completed",
  "failed",
];

const FRASE_NOVEDADES_PENDIENTES = "novedades pendientes";
const FRASE_FALTA_DESCANSO_SEMANAL = "efecto en el descanso semanal";
const FRASE_DESCANSO_SEMANAL_DUPLICADO =
  "una sola determinación aprobada del descanso semanal";
const FRASE_ASISTENCIA_PENDIENTE =
  "asistencia aprobada, vigente, completa y sin pendientes";

const CABECERA_VACIA: CabeceraPlanilla = {
  nombre_completo: null,
  nro_documento: null,
  cargo: null,
  area: null,
  asignacion_familiar: null,
  regimen_pension: null,
};

const ASISTENCIA_VACIA: AsistenciaPlanilla = {
  minutos_nocturnos: null,
  dias_descanso_pagados: null,
};

const readString = (obj: Record<string, unknown>, key: string): string | null => {
  const value = obj[key];
  return typeof value === "string" && value.trim() ? value.trim() : null;
};

const readBoolean = (
  obj: Record<string, unknown>,
  key: string,
): boolean | null => {
  const value = obj[key];
  return typeof value === "boolean" ? value : null;
};

const readNumber = (
  obj: Record<string, unknown>,
  key: string,
): number | null => {
  const value = obj[key];
  return typeof value === "number" && Number.isFinite(value) ? value : null;
};

/** Indica si una planilla aún está abierta y puede validarse */
export const esPlanillaValidable = (estado: EstadoPlanilla): boolean =>
  estado === "ABIERTO";

/** Indica si una planilla está validada y lista para declararse */
export const esPlanillaDeclarable = (estado: EstadoPlanilla): boolean =>
  estado === "CONGELADO";

/** Indica si la planilla ya cuenta con boleta disponible para descargar */
export const tieneBoleta = (estado: EstadoPlanilla): boolean =>
  estado === "CONGELADO" || estado === "DECLARADO";

/** Indica si el cálculo ya alcanzó un estado final */
export const esEstadoTrabajoFinal = (estado: EstadoTrabajo): boolean =>
  ESTADOS_TRABAJO_FINALES.includes(estado);

/** Normaliza el progreso recibido a un objeto con los contadores de avance */
export const getAvance = (
  progreso: TrabajoPlanillas["progreso"],
): AvanceTrabajo => {
  if (typeof progreso === "object" && progreso !== null) {
    return progreso;
  }

  return { total: 0, procesados: 0, correctos: 0, fallidos: 0 };
};

/**
 * Lee de forma defensiva la cabecera del colaborador desde `snapshot_calculo`
 *
 * @remarks
 * `snapshot_calculo` es un dato interno del backend sin contrato compartido:
 * todos los campos pueden faltar o cambiar, por eso cada propiedad se valida y
 * devuelve `null` ante cualquier inconsistencia sin lanzar errores.
 */
export const getCabeceraPlanilla = (snapshot: unknown): CabeceraPlanilla => {
  if (typeof snapshot !== "object" || snapshot === null) {
    return CABECERA_VACIA;
  }

  const raw = (snapshot as Record<string, unknown>).cabecera;
  if (typeof raw !== "object" || raw === null) {
    return CABECERA_VACIA;
  }

  const cabecera = raw as Record<string, unknown>;

  return {
    nombre_completo: readString(cabecera, "nombre_completo"),
    nro_documento: readString(cabecera, "nro_documento"),
    cargo: readString(cabecera, "cargo"),
    area: readString(cabecera, "area"),
    asignacion_familiar: readBoolean(cabecera, "asignacion_familiar"),
    regimen_pension: readString(cabecera, "regimen_pension"),
  };
};

/**
 * Lee de forma defensiva los datos de asistencia desde `snapshot_calculo.entrada`
 *
 * @remarks
 * `snapshot_calculo` es un dato interno del backend sin contrato compartido:
 * estos campos pueden faltar en planillas antiguas, por eso cada propiedad se
 * valida y devuelve `null` ante cualquier inconsistencia sin lanzar errores.
 */
export const getAsistenciaPlanilla = (
  snapshot: unknown,
): AsistenciaPlanilla => {
  if (typeof snapshot !== "object" || snapshot === null) {
    return ASISTENCIA_VACIA;
  }

  const raw = (snapshot as Record<string, unknown>).entrada;
  if (typeof raw !== "object" || raw === null) {
    return ASISTENCIA_VACIA;
  }

  const entrada = raw as Record<string, unknown>;

  return {
    minutos_nocturnos: readNumber(entrada, "minutos_nocturnos"),
    dias_descanso_pagados: readNumber(entrada, "dias_descanso_pagados"),
  };
};

/**
 * Determina si la planilla corresponde al régimen ONP con la misma regla de la boleta
 */
export const esRegimenOnp = (
  planilla: Pick<PlanillaDetalle, "tasa_afp_aplicada" | "descuento_onp">,
  cabecera?: CabeceraPlanilla,
): boolean => {
  const regimen = cabecera?.regimen_pension?.toUpperCase() ?? "";

  return (
    regimen.includes("ONP") ||
    (planilla.tasa_afp_aplicada === null && Number(planilla.descuento_onp) > 0)
  );
};

/** Formatea la tasa AFP aplicada como porcentaje legible */
export const formatTasaAfp = (tasa: string | null): string => {
  if (!tasa) return orDash(null);

  const num = Number(tasa);
  if (!Number.isFinite(num) || num === 0) return orDash(null);

  const porcentaje = num < 1 ? num * 100 : num;
  return `${porcentaje.toFixed(2)} %`;
};

/**
 * Indica si una observación del cálculo se resuelve revisando las novedades del colaborador
 *
 * @remarks
 * Depende del texto que envía el backend porque no envía códigos de error.
 */
export const requiereRevisarNovedades = (detalle: string): boolean => {
  const texto = detalle.toLowerCase();

  return (
    texto.includes(FRASE_NOVEDADES_PENDIENTES) ||
    texto.includes(FRASE_FALTA_DESCANSO_SEMANAL) ||
    texto.includes(FRASE_DESCANSO_SEMANAL_DUPLICADO)
  );
};

/**
 * Traduce observaciones técnicas del cálculo a un mensaje claro para el usuario
 *
 * @remarks
 * Depende del texto que envía el backend porque no envía códigos de error.
 */
export const formatDetalleObservacion = (detalle: string): string => {
  const texto = detalle.toLowerCase();

  if (texto.includes(FRASE_FALTA_DESCANSO_SEMANAL)) {
    return "Faltas o días sin goce sin descuento por descanso semanal aprobado: regístralo en Novedades (puede ser 0).";
  }

  if (texto.includes(FRASE_DESCANSO_SEMANAL_DUPLICADO)) {
    return "Más de un descuento por descanso semanal aprobado en el mes: deja solo uno.";
  }

  if (texto.includes(FRASE_ASISTENCIA_PENDIENTE)) {
    return "Asistencia del mes sin aprobar o con días por resolver en el Cierre mensual.";
  }

  return detalle;
};

/**
 * Agrupa las observaciones de generación que comparten el mismo motivo legible
 */
export const agruparObservaciones = (
  errores: readonly ErrorGeneracion[],
): ObservacionAgrupada[] => {
  const grupos = new Map<string, ObservacionAgrupada>();

  for (const error of errores) {
    const motivo = formatDetalleObservacion(error.detalle);
    const colaborador: ColaboradorObservacion = {
      empleadoId: error.empleado_id,
      requiereNovedades: requiereRevisarNovedades(error.detalle),
    };

    const existente = grupos.get(motivo);
    if (existente) {
      existente.colaboradores.push(colaborador);
    } else {
      grupos.set(motivo, {
        motivo,
        colaboradores: [colaborador],
      });
    }
  }

  return Array.from(grupos.values());
};
