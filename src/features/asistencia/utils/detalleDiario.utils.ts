import {
  CheckCircle2Icon,
  CircleAlertIcon,
  ClockIcon,
  TriangleAlertIcon,
  type LucideIcon,
} from "lucide-react";

import type { StatusTone } from "@/components/feedback/statusTone.config";
import { formatMinutos } from "@/lib/format.utils";
import {
  ALERTA_LABELS,
  ESTADOS_DIA_CON_PROBLEMA,
  ESTADOS_DIA_DESCANSO,
  ESTADOS_DIA_SIN_RESOLVER,
  ESTADO_DIA,
  TIPO_DECISION_OPTIONS,
} from "../config/asistencia.config";
import type { DiaAsistencia, MarcaDia, TipoMarca } from "../types/asistencia.types";
import { esDiaSinJornada, humanizarCodigo } from "./asistencia.utils";

/** Orden en que se muestran las marcaciones de un día: E, SA, EA, S */
const ORDEN_MARCAS: TipoMarca[] = [
  "ENTRADA",
  "SALIDA_ALMUERZO",
  "ENTRADA_ALMUERZO",
  "SALIDA",
];

/** Obtiene la primera hora registrada de cada tipo de marcación. */
export const getHorasMarcasDia = (marcas: readonly MarcaDia[]) => {
  const getHora = (tipo: TipoMarca) =>
    marcas.find((marca) => marca.tipo === tipo)?.hora;

  return {
    hora_entrada: getHora("ENTRADA"),
    hora_salida_almuerzo: getHora("SALIDA_ALMUERZO"),
    hora_entrada_almuerzo: getHora("ENTRADA_ALMUERZO"),
    hora_salida: getHora("SALIDA"),
  };
};

/** Devuelve las marcaciones que quedan fuera al precargar la primera de cada tipo. */
export const getMarcasRepetidas = (marcas: readonly MarcaDia[]) => {
  const tiposVistos = new Set<TipoMarca>();
  return marcas.filter(({ tipo }) => {
    if (tiposVistos.has(tipo)) return true;
    tiposVistos.add(tipo);
    return false;
  });
};

/** Comprueba que las marcas formen una entrada y salida, con o sin refrigerio, en horas distintas y en orden. */
export const tieneMarcasCompletas = (marcas: readonly MarcaDia[]): boolean => {
  const ordenEsperado = marcas.length === 2 ? ["ENTRADA", "SALIDA"] : ORDEN_MARCAS;
  if (marcas.length !== ordenEsperado.length) return false;

  // Las horas del detalle tienen formato HH:mm y se pueden comparar como texto.
  const ordenadas = [...marcas].sort((a, b) => a.hora.localeCompare(b.hora));
  return ordenadas.every(
    (marca, index) =>
      marca.tipo === ordenEsperado[index] &&
      (index === 0 || marca.hora > ordenadas[index - 1].hora),
  );
};

/** Devuelve las opciones y avisos que corresponden al día que se quiere resolver. */
export const getOpcionesResolverDia = (dia: DiaAsistencia) => {
  const esDescanso = ESTADOS_DIA_DESCANSO.includes(dia.estado);
  const sinMarcas = dia.marcas.length === 0;
  const marcasCompletas = tieneMarcasCompletas(dia.marcas);
  const tieneSobretiempo =
    dia.minutos_extra_observados > 0 ||
    dia.alertas.includes("SOBRETIEMPO_REQUIERE_REVISION");
  const opciones = TIPO_DECISION_OPTIONS.filter(({ value }) => {
    switch (value) {
      case "MARCACIONES":
        return true;
      case "TRABAJO_DESCANSO":
        return esDescanso;
      case "AUSENCIA":
        return !esDescanso && sinMarcas;
      case "SOBRETIEMPO":
        return !esDescanso && marcasCompletas && tieneSobretiempo;
    }
  });

  const avisos: string[] = [];
  if (!esDescanso && !sinMarcas && !marcasCompletas)
    avisos.push(
      "Las marcaciones de este día están incompletas, repetidas o fuera de orden. Corrígelas para completar la jornada.",
    );
  if (dia.alertas.includes("DECISION_DE_AUSENCIA_INCOMPATIBLE_CON_MARCACIONES"))
    avisos.push(
      "Este día tiene una ausencia registrada aunque hay marcaciones. Por ahora no se puede quitar desde aquí; pide ayuda al soporte del sistema.",
    );

  return { opciones, avisos, marcasCompletas };
};

/** Minutos, o un guion si no hay */
export const minutosOGuion = (minutos: number): string =>
  minutos > 0 ? formatMinutos(minutos) : "--";

/** Nombre del estado de un día: "Puntual" o "Tardanza" cuando asistió */
export const getEstadoDia = (
  dia: DiaAsistencia,
): { label: string; tone: StatusTone } => {
  if (dia.estado === "ASISTENCIA_REGISTRADA")
    return dia.minutos_tardanza > 0
      ? { label: "Tardanza", tone: "warning" }
      : { label: "Puntual", tone: "success" };

  if (dia.estado === "TRABAJO_DESCANSO" && dia.trabajo_descanso_excluido === true)
    return {
      ...ESTADO_DIA.TRABAJO_DESCANSO,
      label: "Trabajó en su descanso (exceptuado del pago)",
    };

  return (
    ESTADO_DIA[dia.estado] ?? {
      label: humanizarCodigo(dia.estado),
      tone: "neutral",
    }
  );
};

export interface Decision {
  icon: LucideIcon;
  texto: string;
  tone: StatusTone;
}

/**
 * Qué se ve en "Alertas y decisión" de un día
 *
 * @remarks
 * Prioriza lo que hay que revisar: alertas del backend, falta, tardanza.
 * Si no hay nada que revisar, dice "OK" o el sobretiempo reconocido.
 */
export const getDecisiones = (dia: DiaAsistencia): Decision[] => {
  const decisiones: Decision[] = dia.alertas.map((alerta) => ({
    icon: TriangleAlertIcon,
    texto: ALERTA_LABELS[alerta] ?? humanizarCodigo(alerta),
    tone: "warning",
  }));

  if (dia.estado === "FALTA_INJUSTIFICADA")
    decisiones.push({
      icon: CircleAlertIcon,
      texto: "Falta injustificada",
      tone: "danger",
    });
  else if (dia.estado === "MARCACION_INCOMPLETA")
    decisiones.push({
      icon: TriangleAlertIcon,
      texto: "Marcación incompleta",
      tone: "warning",
    });

  if (dia.estado === "ASISTENCIA_REGISTRADA" && dia.minutos_tardanza > 0)
    decisiones.push({
      icon: TriangleAlertIcon,
      texto: "Tardanza",
      tone: "warning",
    });

  const extras = [
    dia.minutos_extra_25 > 0 && "25%",
    dia.minutos_extra_35 > 0 && "35%",
  ].filter(Boolean);

  if (extras.length)
    decisiones.push({
      icon: ClockIcon,
      texto: `Sobretiempo ${extras.join(" y ")}`,
      tone: "success",
    });

  if (dia.minutos_salida_anticipada > 0)
    decisiones.push({
      icon: TriangleAlertIcon,
      texto: `Salida anticipada de ${formatMinutos(dia.minutos_salida_anticipada)}`,
      tone: "warning",
    });

  if (dia.minutos_sin_goce > 0)
    decisiones.push({
      icon: CircleAlertIcon,
      texto: `Sin goce de ${formatMinutos(dia.minutos_sin_goce)}`,
      tone: "warning",
    });

  if (!decisiones.length && dia.estado === "ASISTENCIA_REGISTRADA")
    decisiones.push({
      icon: CheckCircle2Icon,
      texto: "OK",
      tone: "success",
    });

  return decisiones;
};

/** Marcaciones de un día en orden E, SA, EA, S; las que faltan se muestran vacías */
export const getMarcasEnOrden = (dia: DiaAsistencia) =>
  ORDEN_MARCAS.map((tipo) => ({
    tipo,
    hora: dia.marcas.find((marca) => marca.tipo === tipo)?.hora ?? null,
  }));

/**
 * Banderas de una fila del detalle diario
 *
 * @param hoy - Fecha de hoy como YYYY-MM-DD
 * @param puedeResolver - Si el mes admite resolver días (aprobado, no)
 *
 * @remarks
 * Para resolver un descanso debe haber marcaciones. El día debe haber llegado,
 * estar dentro del vínculo y contar con jornada asignada.
 * `accion` es el texto del botón: "Justificar" en una falta,
 * "Resolver" si hay algo que revisar y "Gestionar" en el resto.
 */
export const getFilaDia = (
  dia: DiaAsistencia,
  hoy: string,
  puedeResolver: boolean,
) => {
  const descansoConMarcas =
    ESTADOS_DIA_DESCANSO.includes(dia.estado) && dia.marcas.length > 0;
  const sinTrabajo =
    ESTADOS_DIA_SIN_RESOLVER.includes(dia.estado) && !descansoConMarcas;
  const conProblema =
    ESTADOS_DIA_CON_PROBLEMA.includes(dia.estado) ||
    dia.alertas.length > 0 ||
    (dia.estado === "ASISTENCIA_REGISTRADA" && dia.minutos_tardanza > 0);
  const esFalta = dia.estado === "FALTA_INJUSTIFICADA";
  const sinJornada = esDiaSinJornada(dia);

  return {
    sinJornada,
    sinTrabajo,
    conProblema,
    esFalta,
    resoluble: puedeResolver && dia.fecha <= hoy && !sinTrabajo && !sinJornada,
    esFuturo: dia.fecha > hoy,
    esHoy: dia.fecha === hoy,
    accion: esFalta ? "Justificar" : conProblema ? "Resolver" : "Gestionar",
  };
};
