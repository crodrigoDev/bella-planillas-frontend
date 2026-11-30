import { getTodayIsoDate, toDateInput } from "@/lib/date.utils";
import { formatDate, orDash } from "@/lib/format.utils";
import type { EstadoVigenciaComision } from "../types/catalogosNomina.types";

/**
 * Calcula si una comisión está vigente, vencida o próxima comparando solo
 * la fecha (YYYY-MM-DD) sin desfase de zona horaria
 */
export const getEstadoVigenciaComision = (
  periodoInicio: string,
  periodoFinal: string,
  hoy: string = getTodayIsoDate(),
): EstadoVigenciaComision => {
  const inicio = toDateInput(periodoInicio);
  const fin = toDateInput(periodoFinal);

  if (inicio && hoy < inicio) return "PROXIMA";
  if (fin && hoy > fin) return "VENCIDA";
  return "VIGENTE";
};

/** Formatea el rango de vigencia de una comisión, por ejemplo "01/10/2026 – 31/12/2026" */
export const formatRangoVigencia = (inicio: string, fin: string): string =>
  `${formatDate(inicio)} – ${formatDate(fin)}`;

/** Formatea un porcentaje numérico de AFP con dos decimales */
export const formatPorcentaje = (valor: number): string => {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return orDash(null);

  return `${numero.toFixed(2)} %`;
};
