import { planillasService } from "@/features/planillas/services/planillas.service";
import type { PlanillaResumen } from "@/features/planillas/types/planillas.types";
import { protectedHttpClient } from "@/lib/api/protectedHttpClient";
import type { ApiResponse } from "@/lib/api/types/api.types";
import { shiftPeriodo } from "@/lib/periodo.utils";
import type { DashboardRrhhResponseDto } from "../types/dashboard.types";
import type {
  DashboardContadorData,
  ResumenPlanillasMes,
} from "../types/dashboardContador.types";
import { crearConteoEstadosVacio } from "../utils/dashboardContador.utils";

/** Cuántas planillas se piden por página al armar el resumen del mes */
const LIMITE_POR_PAGINA = 100;
/** Tope de páginas para no entrar en un ciclo si el servidor responde algo inesperado */
const MAX_PAGINAS = 50;

/** Los montos llegan como texto decimal; si alguno no es un número se cuenta como 0 */
const aNumero = (valor: string): number => {
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : 0;
};

/** Recorre todas las páginas del listado de planillas de un mes */
async function listarPlanillasDelMes(
  periodo: string,
): Promise<PlanillaResumen[]> {
  const planillas: PlanillaResumen[] = [];

  for (let page = 1; page <= MAX_PAGINAS; page += 1) {
    const { items, pagination } = await planillasService.list({
      periodo,
      page,
      limit: LIMITE_POR_PAGINA,
    });

    planillas.push(...items);
    if (page >= pagination.totalPages) break;
  }

  return planillas;
}

/** Cuenta las planillas por estado y suma el neto a pagar de un mes */
function resumirPlanillas(
  periodo: string,
  planillas: PlanillaResumen[],
): ResumenPlanillasMes {
  const porEstado = crearConteoEstadosVacio();
  let netoTotal = 0;

  for (const planilla of planillas) {
    porEstado[planilla.estado] += 1;
    netoTotal += aNumero(planilla.neto_a_pagar);
  }

  return {
    periodo,
    total: planillas.length,
    neto_total: Math.round(netoTotal * 100) / 100,
    por_estado: porEstado,
  };
}

/**
 * Consulta la información consolidada de los dashboards
 */
export const dashboardService = {
  /**
   * Obtiene el resumen de dotación, asistencia, contratos, cumpleaños y solicitudes del periodo
   *
   * @param periodo - Mes en formato YYYY-MM; si se omite, el servidor usa el mes en curso
   */
  getRrhh: async (periodo?: string): Promise<DashboardRrhhResponseDto> => {
    const response = await protectedHttpClient.get<
      ApiResponse<DashboardRrhhResponseDto>
    >("/rrhh/dashboard", {
      params: periodo ? { periodo } : undefined,
    });

    return response.data.data;
  },

  /**
   * Arma el resumen de nómina del periodo y del mes anterior a partir del listado de planillas
   *
   * @param periodo - Mes en formato YYYY-MM
   *
   * @remarks
   * El backend no tiene un endpoint de dashboard para el contador, así que los totales
   * se calculan en el cliente. Si el volumen crece, conviene pedir un endpoint agregado.
   */
  getContador: async (periodo: string): Promise<DashboardContadorData> => {
    const periodoAnterior = shiftPeriodo(periodo, -1);

    const [actuales, anteriores] = await Promise.all([
      listarPlanillasDelMes(periodo),
      listarPlanillasDelMes(periodoAnterior),
    ]);

    const pendientes = actuales
      .filter(
        (planilla) =>
          planilla.estado === "ABIERTO" || planilla.estado === "EN_REVISION",
      )
      .map((planilla) => ({
        id: planilla.id,
        colaborador: `${planilla.empleados.nombre} ${planilla.empleados.apellido}`,
        estado: planilla.estado,
        neto_a_pagar: aNumero(planilla.neto_a_pagar),
      }));

    return {
      metadata: { periodo },
      actual: resumirPlanillas(periodo, actuales),
      anterior: resumirPlanillas(periodoAnterior, anteriores),
      pendientes,
    };
  },
};