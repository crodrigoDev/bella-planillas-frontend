import { createColumnHelper } from "@tanstack/react-table";
import { BanknoteIcon } from "lucide-react";

import type { DataTableFeatures } from "@/components/data-table/dataTable.config";
import { AccionButton } from "@/components/page/AccionButton";
import { formatFechaHoraLima } from "@/lib/date.utils";
import { formatCurrency, formatDate, toTitleCase } from "@/lib/format.utils";
import type { AdelantoPendiente } from "../types/desembolsos.types";

const columnHelper = createColumnHelper<DataTableFeatures, AdelantoPendiente>();

/**
 * Columnas de la tabla de adelantos de sueldo pendientes de entrega
 */
export const getDesembolsosColumns = ({
  onRegistrarEntrega,
}: {
  onRegistrarEntrega: (adelanto: AdelantoPendiente) => void;
}) =>
  columnHelper.columns([
    columnHelper.accessor("codigo", {
      header: "Código",
      cell: ({ getValue }) => (
        <span className="font-medium tabular-nums">{getValue()}</span>
      ),
    }),
    columnHelper.display({
      id: "colaborador",
      header: "Colaborador",
      cell: ({ row }) => {
        const { colaborador, nro_documento } = row.original;

        return (
          <div className="flex min-w-0 flex-col">
            <span className="font-medium">{toTitleCase(colaborador)}</span>
            <span className="truncate text-xs text-muted-foreground">
              {nro_documento}
            </span>
          </div>
        );
      },
    }),
    columnHelper.display({
      id: "monto",
      header: () => <div className="text-right">Monto</div>,
      cell: ({ row }) => (
        <div className="text-right font-medium tabular-nums">
          {formatCurrency(Number(row.original.monto))}
        </div>
      ),
    }),
    columnHelper.display({
      id: "fecha_limite",
      header: "Fecha límite",
      cell: ({ row }) => formatDate(row.original.fecha_limite),
    }),
    columnHelper.display({
      id: "created_at",
      header: "Solicitado el",
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {formatFechaHoraLima(row.original.created_at)}
        </span>
      ),
    }),
    columnHelper.display({
      id: "acciones",
      header: () => <div className="text-right">Acciones</div>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <AccionButton
            label="Registrar entrega"
            icon={BanknoteIcon}
            tone="success"
            onClick={() => onRegistrarEntrega(row.original)}
          />
        </div>
      ),
    }),
  ]);
