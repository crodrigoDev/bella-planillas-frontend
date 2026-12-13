import type { StatusTone } from "@/components/feedback/statusTone.config";
import { formatCurrency } from "@/lib/format.utils";
import type {
  DashboardContadorData,
  EstadoPlanillaDashboard,
} from "../types/dashboardContador.types";
import type { KpiDelta } from "../types/dashboard.types";
import { formatNombreMes } from "./dashboard.utils";

/** Orden en el que se muestran los estados de planilla */
export const ESTADOS_PLANILLA_ORDEN: readonly EstadoPlanillaDashboard[] = [
  "ABIERTO",
  "CONGELADO",
  "DECLARADO",
];

/** Etiqueta y tono de cada estado de planilla en el dashboard */
export const ESTADO_PLANILLA_DASHBOARD: Record<
  EstadoPlanillaDashboard,
  { label: string; tone: StatusTone }
> = {
  ABIERTO: { label: "Abierta", tone: "info" },
  CONGELADO: { label: "Validada", tone: "success" },
  DECLARADO: { label: "Declarada", tone: "neutral" },
};

/** Contadores en cero para cada estado de planilla */
export const crearConteoEstadosVacio = (): Record<
  EstadoPlanillaDashboard,
  number
> => ({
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
    texto: `${signo}${formatCurrency(Math.abs(valor))} vs. ${mesAnterior}`,
    tone: "neutral",
    tendencia: valor > 0 ? "sube" : "baja",
  };
};

/**
 * Calcula el avance de planillas validadas o declaradas y si aún quedan abiertas en el mes
 */
export const calcularIndicadores = (data: DashboardContadorData) => {
  const validadas =
    data.actual.por_estado.CONGELADO + data.actual.por_estado.DECLARADO;
  // Si el cierre de asistencia aún no cubre a todos, no se muestra un universo menor a las planillas generadas
  const universo = Math.max(data.asistencia?.total ?? 0, data.actual.total);

  return {
    validadas,
    universo,
    hayAbiertas: data.actual.por_estado.ABIERTO > 0,
  };
};

