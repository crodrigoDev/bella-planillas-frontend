import { createColumnHelper } from "@tanstack/react-table";

import type { DataTableFeatures } from "@/components/data-table/dataTable.config";
import { StatusBadge } from "@/components/feedback/StatusBadge";
import { ESTADO_VIGENCIA_COMISION } from "../config/catalogosNomina.config";
import type {
  BancoNomina,
  ComisionAfp,
} from "../types/catalogosNomina.types";
import {
  formatPorcentaje,
  formatRangoVigencia,
  getEstadoVigenciaComision,
} from "../utils/catalogosNomina.utils";

const comisionColumnHelper = createColumnHelper<
  DataTableFeatures,
  ComisionAfp
>();
const bancoColumnHelper = createColumnHelper<DataTableFeatures, BancoNomina>();

const renderPorcentaje = (valor: number) => (
  <div className="text-right tabular-nums">{formatPorcentaje(valor)}</div>
);

const renderPorcentajeHeader = (label: string, widthClass = "max-w-24") => (
  <div
    className={`ml-auto ${widthClass} whitespace-normal text-right leading-tight`}
  >
    {label}
  </div>
);

/**
 * Columnas de la tabla de comisiones de AFP por periodo
 */
export const comisionesAfpColumns = comisionColumnHelper.columns([
  comisionColumnHelper.accessor("afp_nombre", {
    header: "AFP",
    cell: ({ getValue }) => <span className="font-medium">{getValue()}</span>,
  }),
  comisionColumnHelper.display({
    id: "vigencia",
    header: "Vigencia",
    cell: ({ row }) => (
      <span className="whitespace-nowrap tabular-nums">
        {formatRangoVigencia(
          row.original.periodo_inicio,
          row.original.periodo_final,
        )}
      </span>
    ),
  }),
  comisionColumnHelper.display({
    id: "aporte_obligatorio",
    header: () => renderPorcentajeHeader("Aporte obligatorio"),
    cell: ({ row }) => renderPorcentaje(row.original.aporte_obligatorio),
  }),
  comisionColumnHelper.display({
    id: "comision_sobre_ra",
    header: () =>
      renderPorcentajeHeader("Comisión sobre la remuneración", "max-w-32"),
    cell: ({ row }) => renderPorcentaje(row.original.comision_sobre_ra),
  }),
  comisionColumnHelper.display({
    id: "prima_seguro",
    header: () => renderPorcentajeHeader("Prima de seguro"),
    cell: ({ row }) => renderPorcentaje(row.original.prima_seguro),
  }),
  comisionColumnHelper.display({
    id: "comision_mixta",
    header: () => renderPorcentajeHeader("Comisión mixta"),
    cell: ({ row }) => renderPorcentaje(row.original.comision_mixta),
  }),
  comisionColumnHelper.display({
    id: "estado",
    header: "Estado",
    cell: ({ row }) => {
      const estado = getEstadoVigenciaComision(
        row.original.periodo_inicio,
        row.original.periodo_final,
      );
      const { label, tone } = ESTADO_VIGENCIA_COMISION[estado];

      return (
        <StatusBadge tone={tone} withDot>
          {label}
        </StatusBadge>
      );
    },
  }),
]);

/**
 * Columnas de la tabla de bancos en solo lectura
 */
export const bancosColumns = bancoColumnHelper.columns([
  bancoColumnHelper.accessor("nombre", {
    header: "Banco",
    cell: ({ getValue }) => <span className="font-medium">{getValue()}</span>,
  }),
]);
