import { createColumnHelper } from "@tanstack/react-table";
import { WalletIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { buildDatosColaboradorPath } from "@/app/routes/path";
import type { DataTableFeatures } from "@/components/data-table/dataTable.config";
import { StatusBadge } from "@/components/feedback/StatusBadge";
import { AccionButton } from "@/components/page/AccionButton";
import { toTitleCase } from "@/lib/format.utils";
import { ESTADO_LABORAL_NOMINA } from "../config/colaboradoresNomina.config";
import type { ColaboradorNomina } from "../types/colaboradoresNomina.types";

const columnHelper = createColumnHelper<DataTableFeatures, ColaboradorNomina>();

/** Estado de navegación pasado al abrir los datos de pago de un colaborador */
export const getDatosColaboradorState = (colaborador: ColaboradorNomina) => ({
  nombre: toTitleCase(colaborador.nombre_completo),
  documento: colaborador.nro_documento,
});

/**
 * Columnas de la tabla de colaboradores para consulta en nómina
 */
export const getColaboradoresNominaColumns = ({
  onVerDatos,
}: {
  onVerDatos: (colaborador: ColaboradorNomina) => void;
}) =>
  columnHelper.columns([
    columnHelper.display({
      id: "nombre",
      header: "Colaborador",
      cell: ({ row }) => (
        <Link
          to={buildDatosColaboradorPath(row.original.id)}
          state={getDatosColaboradorState(row.original)}
          className="font-medium hover:underline"
        >
          {toTitleCase(row.original.nombre_completo)}
        </Link>
      ),
    }),
    columnHelper.accessor("nro_documento", {
      header: "Documento",
      cell: ({ getValue }) => (
        <span className="tabular-nums">{getValue()}</span>
      ),
    }),
    columnHelper.display({
      id: "cargo",
      header: "Cargo",
      cell: ({ row }) => row.original.cargo.nombre,
    }),
    columnHelper.display({
      id: "area",
      header: "Área",
      cell: ({ row }) => row.original.area.nombre,
    }),
    columnHelper.display({
      id: "estado",
      header: "Estado laboral",
      cell: ({ row }) => {
        const { activo, estado_laboral } = row.original;
        const estado = !activo
          ? { label: "Inactivo", tone: "danger" as const }
          : (ESTADO_LABORAL_NOMINA[estado_laboral] ?? {
              label: estado_laboral,
              tone: "neutral" as const,
            });

        return (
          <StatusBadge tone={estado.tone} withDot>
            {estado.label}
          </StatusBadge>
        );
      },
    }),
    columnHelper.display({
      id: "acciones",
      header: () => <div className="text-right">Acciones</div>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <AccionButton
            label="Ver datos de pago"
            icon={WalletIcon}
            onClick={() => onVerDatos(row.original)}
          />
        </div>
      ),
    }),
  ]);
