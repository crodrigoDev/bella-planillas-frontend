import { useSearchParams } from "react-router-dom";

import { getPeriodoActual, parsePeriodo } from "@/lib/periodo.utils";
import { applyParamChanges } from "@/lib/urlParams.utils";
import {
  getFechaActualLima,
  getLimitesSemana,
  parseSemana,
} from "../utils/dashboard.utils";

const PERIODO_MINIMO = "1992-01";

/** Lee el mes y la semana de asistencia de la URL, con sus valores iniciales */
export function useDashboardFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const periodoActual = getPeriodoActual();
  const periodoParseado = parsePeriodo(searchParams.get("periodo"));
  const periodo =
    periodoParseado && periodoParseado >= PERIODO_MINIMO
      ? periodoParseado
      : periodoActual;

  const limitesSemana = getLimitesSemana(periodo, getFechaActualLima());
  const semana = parseSemana(searchParams.get("semana"), limitesSemana);

  const setPeriodo = (nextPeriodo: string) => {
    setSearchParams((current) =>
      applyParamChanges(current, {
        periodo: nextPeriodo === periodoActual ? undefined : nextPeriodo,
        semana: undefined,
      }),
    );
  };

  const setSemana = (lunes: string | undefined) => {
    setSearchParams((current) =>
      applyParamChanges(current, { semana: parseSemana(lunes, limitesSemana) }),
    );
  };

  return { periodo, setPeriodo, semana, setSemana, ...limitesSemana };
}
