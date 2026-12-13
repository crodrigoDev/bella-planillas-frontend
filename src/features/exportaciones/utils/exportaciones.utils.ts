import { formatPeriodo } from "@/lib/periodo.utils";
import {
  CONCEPTOS_PLAME,
  ESTADO_CORREO_RESUMEN,
  ORDEN_ESTADOS_CORREO,
  TIPO_ARCHIVO_LABELS,
  TIPOS_EXPORTACION,
} from "../config/exportaciones.config";
import type {
  ArchivoExportacion,
  CorreoExportacion,
  EstadoCorreo,
  EstadoExportacion,
  TipoCuentaAbonoBcp,
  TipoExportacionDisponible,
} from "../types/exportaciones.types";

const ESTADOS_FINALES: readonly EstadoExportacion[] = [
  "COMPLETADO",
  "PARCIAL",
  "FALLIDO",
];

const REGEX_CONCEPTO_PLAME =
  /El concepto\s+([a-z0-9_]+)\s+requiere clasificación/i;

/** Indica si la exportación ya llegó a un estado terminal */
export const esEstadoFinal = (estado: EstadoExportacion): boolean =>
  ESTADOS_FINALES.includes(estado);

/** Indica si la exportación finalizó con archivos disponibles para descargar */
export const tieneArchivos = (estado: EstadoExportacion): boolean =>
  estado === "COMPLETADO" || estado === "PARCIAL";

/** Obtiene el nombre legible del formato de exportación */
export const getTipoExportacionLabel = (tipo: string): string => {
  if (tipo in TIPOS_EXPORTACION) {
    return TIPOS_EXPORTACION[tipo as TipoExportacionDisponible].label;
  }

  return "Exportación";
};

/** Obtiene el nombre legible del tipo de archivo generado */
export const getTipoArchivoLabel = (tipo: ArchivoExportacion["tipo"]): string =>
  TIPO_ARCHIVO_LABELS[tipo];

/**
 * Traduce errores conocidos del generador a instrucciones claras para el contador
 *
 * @remarks
 * Depende del texto devuelto porque no existen códigos de error en la respuesta.
 */
export const traducirErrorExportacion = (
  error: string | null | undefined,
): string | null => {
  if (!error?.trim()) return null;

  const coincidencia = REGEX_CONCEPTO_PLAME.exec(error);
  if (coincidencia?.[1]) {
    const concepto = CONCEPTOS_PLAME.find(
      (item) => item.campo === coincidencia[1],
    );

    if (concepto) {
      return `Falta el código de la Tabla 22 para ${concepto.label}. Escríbelo en las opciones de PLAME y vuelve a generar.`;
    }
  }

  return error.trim();
};

/** Resumen agrupado de envíos de correo con etiqueta lista para mostrar */
export interface ResumenEstadoCorreo {
  estado: EstadoCorreo;
  textoResumen: string;
}

/**
 * Agrupa los correos de boletas por estado y genera su texto de resumen
 */
export const contarCorreosPorEstado = (
  correos: readonly CorreoExportacion[],
): ResumenEstadoCorreo[] => {
  const conteos = new Map<EstadoCorreo, number>();

  for (const correo of correos) {
    conteos.set(correo.estado, (conteos.get(correo.estado) ?? 0) + 1);
  }

  return ORDEN_ESTADOS_CORREO.flatMap((estado) => {
    const cantidad = conteos.get(estado) ?? 0;
    if (cantidad === 0) return [];

    const resumen = ESTADO_CORREO_RESUMEN[estado];
    const textoEstado = cantidad === 1 ? resumen.singular : resumen.plural;

    return [
      {
        estado,
        textoResumen: `${cantidad} ${textoEstado}`,
      },
    ];
  });
};

const REFERENCIA_BCP_REGEX = /^[A-Z0-9 .()#/@&-]+$/;

/**
 * Obtiene la fecha de hoy en formato YYYY-MM-DD según la hora de Lima
 */
export const getHoyLimaIsoDate = (): string => {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const get = (tipo: string) =>
    partes.find((parte) => parte.type === tipo)?.value ?? "";

  return `${get("year")}-${get("month")}-${get("day")}`;
};

/**
 * Quita tildes y pasa a mayúsculas como lo hace el generador de haberes BCP
 */
export const normalizarTextoBcp = (valor: string): string =>
  valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .trim();

/**
 * Comprueba que la referencia cumpla el largo y los caracteres permitidos por el BCP
 */
export const esReferenciaBcpValida = (valor: string): boolean => {
  const normalizada = normalizarTextoBcp(valor);

  return (
    normalizada.length >= 1 &&
    normalizada.length <= 40 &&
    REFERENCIA_BCP_REGEX.test(normalizada)
  );
};

/**
 * Referencia sugerida para el pago de haberes de un periodo ("HABERES DICIEMBRE 2026")
 */
export const getReferenciaBcpPorDefecto = (periodo: string): string => {
  const textoMes = formatPeriodo(periodo).replace(/ de /i, " ");

  return normalizarTextoBcp(`HABERES ${textoMes}`).slice(0, 40);
};

/**
 * Indica si el nombre del banco corresponde al Banco de Crédito del Perú (BCP)
 */
export const esBancoBcp = (bancoNombre: string | null | undefined): boolean => {
  if (!bancoNombre?.trim()) return false;

  const normalizado = normalizarTextoBcp(bancoNombre);

  return normalizado.includes("BCP") || normalizado.includes("BANCO DE CREDITO");
};

/**
 * Sugiere el tipo de cuenta de abono BCP a partir del banco y tipo de cuenta de sueldo
 */
export const sugerirTipoCuentaAbonoBcp = (
  bancoNombre: string | null | undefined,
  tipoCuentaSueldo: string | null | undefined,
): TipoCuentaAbonoBcp | "" => {
  if (!bancoNombre?.trim()) return "";
  if (!esBancoBcp(bancoNombre)) return "B";
  if (tipoCuentaSueldo === "AHORROS" || tipoCuentaSueldo === "SUELDO") return "A";
  if (tipoCuentaSueldo === "CORRIENTE") return "C";

  return "";
};
