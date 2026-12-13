import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useBlocker } from "react-router-dom";

import { getApiErrorMessage } from "@/lib/api/apiError.utils";
import { getNombrePlanilla } from "../config/planillas.columns";
import { planillasService } from "../services/planillas.service";
import type { PlanillaResumen } from "../types/planillas.types";
import { esPlanillaDeclarable } from "../utils/planillas.utils";
import { planillasKey } from "./usePlanillas";

const LIMIT_POR_PAGINA = 100;

/** Recorre todas las páginas del mes para reunir las planillas en estado validada */
const listarValidadasMes = async (
  periodo: string,
): Promise<PlanillaResumen[]> => {
  const validadas: PlanillaResumen[] = [];
  let page = 1;

  while (true) {
    const respuesta = await planillasService.list({
      periodo,
      page,
      limit: LIMIT_POR_PAGINA,
    });

    for (const item of respuesta.items) {
      if (esPlanillaDeclarable(item.estado)) {
        validadas.push(item);
      }
    }

    if (
      respuesta.items.length === 0 ||
      page * LIMIT_POR_PAGINA >= respuesta.pagination.total
    ) {
      break;
    }

    page += 1;
  }

  return validadas;
};

/** Estado del recorrido para declarar todas las planillas validadas de un mes */
export type FaseDeclararMes =
  | "inactivo"
  | "cargando"
  | "ejecutando"
  | "resumen";

/** Planilla declarada durante la ejecución por lote */
export interface PlanillaDeclaradaItem {
  id: string;
  nombre: string;
}

/** Planilla que no se pudo declarar durante la ejecución por lote */
export interface PlanillaFallidaItem {
  id: string;
  nombre: string;
  motivo: string;
}

/** Avance actual de la declaración masiva */
export interface ProgresoDeclararMes {
  actual: number;
  total: number;
  colaborador: string;
}

/** Resultado final mostrado al terminar o detener la declaración del mes */
export interface ResultadoDeclararMes {
  total: number;
  declaradas: PlanillaDeclaradaItem[];
  fallidas: PlanillaFallidaItem[];
  detenido: boolean;
}

/**
 * Consulta todas las planillas validadas del mes recorriendo todas las páginas
 */
export function useValidadasMes(periodo: string) {
  return useQuery({
    queryKey: planillasKey.validadas(periodo),
    queryFn: () => listarValidadasMes(periodo),
  });
}

/**
 * Declara una por una la lista confirmada de planillas validadas del mes
 *
 * @remarks
 * Pide el detalle de cada planilla confirmada para obtener su versión y estado
 * actuales y llama a declarar una a una. Bloquea la navegación mientras el
 * proceso sigue en curso y detiene el recorrido si el componente se desmonta.
 */
export function useDeclararMes(periodo: string) {
  const queryClient = useQueryClient();
  const cancelarRef = useRef(false);
  const desmontadoRef = useRef(false);

  const [fase, setFase] = useState<FaseDeclararMes>("inactivo");
  const [deteniendo, setDeteniendo] = useState(false);
  const [progreso, setProgreso] = useState<ProgresoDeclararMes>({
    actual: 0,
    total: 0,
    colaborador: "",
  });
  const [resultado, setResultado] = useState<ResultadoDeclararMes | null>(null);

  const enCurso = fase === "cargando" || fase === "ejecutando";

  useBlocker(enCurso);

  useEffect(() => {
    desmontadoRef.current = false;
    return () => {
      desmontadoRef.current = true;
      cancelarRef.current = true;
    };
  }, []);

  const ejecutar = async (validadas: readonly PlanillaResumen[]) => {
    cancelarRef.current = false;
    setDeteniendo(false);
    setResultado(null);
    setProgreso({ actual: 0, total: validadas.length, colaborador: "" });
    setFase("ejecutando");

    const declaradas: PlanillaDeclaradaItem[] = [];
    const fallidas: PlanillaFallidaItem[] = [];
    let detenido = false;

    for (let index = 0; index < validadas.length; index += 1) {
      if (cancelarRef.current) {
        detenido = true;
        break;
      }

      const planilla = validadas[index];
      const nombre = getNombrePlanilla(planilla);

      if (!desmontadoRef.current) {
        setProgreso({
          actual: index + 1,
          total: validadas.length,
          colaborador: nombre,
        });
      }

      try {
        const detalle = await planillasService.getById(planilla.id);

        if (!detalle) {
          fallidas.push({
            id: planilla.id,
            nombre,
            motivo: "No se encontró la planilla.",
          });
          continue;
        }

        if (!esPlanillaDeclarable(detalle.estado)) {
          fallidas.push({
            id: planilla.id,
            nombre,
            motivo: "La planilla ya no está validada.",
          });
          continue;
        }

        await planillasService.declarar(planilla.id, {
          version: detalle.version,
        });
        declaradas.push({ id: planilla.id, nombre });
      } catch (error) {
        fallidas.push({
          id: planilla.id,
          nombre,
          motivo: getApiErrorMessage(error),
        });
      }
    }

    void queryClient.invalidateQueries({ queryKey: planillasKey.lists() });
    void queryClient.invalidateQueries({
      queryKey: planillasKey.validadas(periodo),
    });
    for (const item of declaradas) {
      void queryClient.invalidateQueries({
        queryKey: planillasKey.detail(item.id),
      });
    }

    if (desmontadoRef.current) return;

    setResultado({
      total: validadas.length,
      declaradas,
      fallidas,
      detenido,
    });
    setDeteniendo(false);
    setFase("resumen");
  };

  const detener = () => {
    cancelarRef.current = true;
    setDeteniendo(true);
  };

  const reiniciar = () => {
    cancelarRef.current = false;
    setDeteniendo(false);
    setResultado(null);
    setProgreso({ actual: 0, total: 0, colaborador: "" });
    setFase("inactivo");
  };

  return {
    fase,
    deteniendo,
    progreso,
    resultado,
    ejecutar,
    detener,
    reiniciar,
  };
}
