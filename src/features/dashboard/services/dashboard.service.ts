import { planillasService } from "@/features/planillas/services/planillas.service";
import type { PlanillaResumen } from "@/features/planillas/types/planillas.types";
import { protectedHttpClient } from "@/lib/api/protectedHttpClient";
import type {
  ApiResponse,
  PaginationApiResponse,
} from "@/lib/api/types/api.types";
import { shiftPeriodo } from "@/lib/periodo.utils";
import type { DashboardRrhhResponseDto } from "../types/dashboard.types";
import type {
  DashboardContadorData,
  EstadoPlanillaDashboard,
  ResumenAdelantosPendientes,
  ResumenAsistenciaMes,
  ResumenPlanillasMes,
} from "../types/dashboardContador.types";
import { crearConteoEstadosVacio } from "../utils/dashboardContador.utils";

/** Cuántas planillas se piden por página al armar el resumen del mes */
const LIMITE_POR_PAGINA = 100;
/** Tope de páginas para no entrar en un ciclo si el servidor responde algo inesperado */
const MAX_PAGINAS = 50;

type ConteoIncidenciasApi = Record<
  "PENDIENTE" | "APROBADO" | "RECHAZADO",
  number
>;

interface AdelantoPendienteApi {
  monto: string | number | null;
}

/** Los montos llegan como texto decimal; si alguno no es un número se cuenta como 0 */
const aNumero = (valor: string | number | null | undefined): number => {
  if (valor === null || valor === undefined || valor === "") return 0;
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : 0;
};

const redondearMoneda = (monto: number): number =>
  Math.round(monto * 100) / 100;

/** Ejecuta una consulta secundaria y devuelve `null` si falla para no bloquear el resto del tablero */
const intentar = async <T>(consulta: Promise<T>): Promise<T | null> => {
  try {
    return await consulta;
  } catch {
    return null;
  }
};

/** Recorre todas las páginas del listado de planillas de un mes */
const listarPlanillasDelMes = async (
  periodo: string,
): Promise<PlanillaResumen[]> => {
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
};

/** Suma el neto total de un conjunto de planillas */
const sumarNetoPlanillas = (planillas: PlanillaResumen[]): number => {
  let netoTotal = 0;

  for (const planilla of planillas) {
    netoTotal += aNumero(planilla.neto_a_pagar);
  }

  return redondearMoneda(netoTotal);
};

/** Cuenta las planillas por estado y suma el neto a pagar de un mes */
const resumirPlanillas = (
  periodo: string,
  planillas: PlanillaResumen[],
): ResumenPlanillasMes => {
  const porEstado = crearConteoEstadosVacio();
  let netoTotal = 0;

  for (const planilla of planillas) {
    const estado: EstadoPlanillaDashboard =
      planilla.estado === "EN_REVISION" ? "ABIERTO" : planilla.estado;
    porEstado[estado] += 1;
    netoTotal += aNumero(planilla.neto_a_pagar);
  }

  return {
    periodo,
    total: planillas.length,
    neto_total: redondearMoneda(netoTotal),
    por_estado: porEstado,
  };
};

/** Obtiene el total de colaboradores en asistencia y cuántos tienen el mes aprobado */
const obtenerAsistenciaMes = async (
  periodo: string,
): Promise<ResumenAsistenciaMes> => {
  const response = await protectedHttpClient.get<
    ApiResponse<ConteoIncidenciasApi>
  >("/asistencia/incidencias/totales", {
    params: { periodo },
  });
  const conteo = response.data.data;
  const total = conteo.PENDIENTE + conteo.APROBADO + conteo.RECHAZADO;

  return {
    total,
    aprobados: conteo.APROBADO,
  };
};

/** Cuenta cuántas novedades pendientes hay en el periodo */
const contarNovedadesPendientes = async (periodo: string): Promise<number> => {
  const response = await protectedHttpClient.get<
    PaginationApiResponse<unknown>
  >("/nomina/planillas/novedades", {
    params: { periodo, estado: "PENDIENTE", page: 1, limit: 1 },
  });

  return response.data.meta.total;
};

/** Consulta los adelantos aprobados pendientes de entrega y suma sus montos */
const obtenerAdelantosPendientes =
  async (): Promise<ResumenAdelantosPendientes> => {
    const response = await protectedHttpClient.get<
      ApiResponse<AdelantoPendienteApi[]>
    >("/nomina/planillas/desembolsos");

    const adelantos = response.data.data;
    let montoTotal = 0;

    for (const adelanto of adelantos) {
      montoTotal += aNumero(adelanto.monto);
    }

    return {
      cantidad: adelantos.length,
      monto_total: redondearMoneda(montoTotal),
    };
  };

/**
 * Consulta la información consolidada de los dashboards
 */
export const dashboardService = {
  /**
   * Obtiene el resumen de dotación, asistencia, contratos, cumpleaños y solicitudes del periodo
   *
   * @param periodo - Mes en formato YYYY-MM; si se omite, el servidor usa el mes en curso
   * @param fechaReferencia - Día de la semana que se quiere consultar
   */
  getRrhh: async (
    periodo?: string,
    fechaReferencia?: string,
  ): Promise<DashboardRrhhResponseDto> => {
    const response = await protectedHttpClient.get<
      ApiResponse<DashboardRrhhResponseDto>
    >("/rrhh/dashboard", {
      params: {
        periodo,
        ...(fechaReferencia && { fecha_referencia: fechaReferencia }),
      },
    });

    return response.data.data;
  },

  /**
   * Arma el resumen de nómina del periodo combinando planillas, asistencia, novedades y adelantos
   *
   * @param periodo - Mes en formato YYYY-MM
   *
   * @remarks
   * El backend no tiene un endpoint de dashboard para el contador, así que los totales
   * se calculan en el cliente. Si alguna consulta secundaria falla, ese bloque queda en `null`
   * para mostrar "No disponible" sin interrumpir el resto del tablero.
   */
  getContador: async (periodo: string): Promise<DashboardContadorData> => {
    const periodoAnterior = shiftPeriodo(periodo, -1);

    const [
      actuales,
      anteriores,
      asistencia,
      novedadesPendientes,
      adelantosPendientes,
    ] = await Promise.all([
      listarPlanillasDelMes(periodo),
      intentar(listarPlanillasDelMes(periodoAnterior)),
      intentar(obtenerAsistenciaMes(periodo)),
      intentar(contarNovedadesPendientes(periodo)),
      intentar(obtenerAdelantosPendientes()),
    ]);

    const pendientes = actuales
      .filter(
        (planilla) =>
          planilla.estado === "ABIERTO" || planilla.estado === "EN_REVISION",
      )
      .map((planilla) => ({
        id: planilla.id,
        colaborador: `${planilla.empleados.nombre} ${planilla.empleados.apellido}`,
        estado: "ABIERTO" as const,
        neto_a_pagar: aNumero(planilla.neto_a_pagar),
      }));

    return {
      metadata: { periodo },
      actual: resumirPlanillas(periodo, actuales),
      anterior: anteriores
        ? {
            periodo: periodoAnterior,
            total: anteriores.length,
            neto_total: sumarNetoPlanillas(anteriores),
          }
        : null,
      pendientes,
      asistencia,
      novedades_pendientes: novedadesPendientes,
      adelantos_pendientes: adelantosPendientes,
    };
  },
};

