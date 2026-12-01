import type { StatusTone } from "@/components/feedback/statusTone.config";
import type { EstadoPlanilla } from "@/features/planillas/types/planillas.types";
import type {
  DashboardContadorData,
  ResumenPlanillasMes,
} from "../types/dashboardContador.types";
import type { KpiDelta } from "../types/dashboard.types";
import { formatNombreMes } from "./dashboard.utils";

/** Orden en el que se muestran los estados de planilla */
export const ESTADOS_PLANILLA_ORDEN: readonly EstadoPlanilla[] = [
  "EN_REVISION",
  "ABIERTO",
  "CONGELADO",
  "DECLARADO",
];

/** Etiqueta y tono de cada estado de planilla en el dashboard */
export const ESTADO_PLANILLA_DASHBOARD: Record<
  EstadoPlanilla,
  { label: string; tone: StatusTone }
> = {
  EN_REVISION: { label: "En revisión", tone: "warning" },
  ABIERTO: { label: "Abierta", tone: "info" },
  CONGELADO: { label: "Validada", tone: "success" },
  DECLARADO: { label: "Declarada", tone: "neutral" },
};

/** Contadores en cero para cada estado de planilla */
export const crearConteoEstadosVacio = (): Record<EstadoPlanilla, number> => ({
  EN_REVISION: 0,
  ABIERTO: 0,
  CONGELADO: 0,
  DECLARADO: 0,
});

const formatoSolesEntero = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  maximumFractionDigits: 0,
});

/**
 * Formatea un monto en soles sin decimales para que quepa en la cifra grande de la tarjeta
 */
export const formatMontoCorto = (monto: number): string =>
  formatoSolesEntero.format(monto);

/**
 * Calcula la variación de un monto frente al mes anterior
 *
 * @remarks
 * Usa tono neutro: que el neto suba o baje no es bueno ni malo por sí mismo.
 */
export const buildDeltaMonto = (
  diferencia: number,
  periodoAnterior: string,
): KpiDelta => {
  const mesAnterior = formatNombreMes(periodoAnterior);
  const valor = Math.round(diferencia * 100) / 100;

  if (valor === 0) {
    return {
      texto: `Sin cambios vs. ${mesAnterior}`,
      tone: "neutral",
      tendencia: "igual",
    };
  }

  const signo = valor > 0 ? "+" : "-";

  return {
    texto: `${signo}${formatMontoCorto(Math.abs(valor))} vs. ${mesAnterior}`,
    tone: "neutral",
    tendencia: valor > 0 ? "sube" : "baja",
  };
};

const contarCerradas = (resumen: ResumenPlanillasMes): number =>
  resumen.por_estado.CONGELADO + resumen.por_estado.DECLARADO;

/**
 * Calcula cuántas planillas están validadas o declaradas y cuántas faltan, para ambos meses
 */
export const calcularIndicadores = (data: DashboardContadorData) => {
  const cerradas = contarCerradas(data.actual);
  const cerradasAnterior = contarCerradas(data.anterior);

  return {
    cerradas,
    cerradasAnterior,
    pendientes: data.actual.total - cerradas,
    pendientesAnterior: data.anterior.total - cerradasAnterior,
  };
};