import { createColumnHelper } from "@tanstack/react-table";
import {
  BanIcon,
  CheckIcon,
  EyeIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";

import type { DataTableFeatures } from "@/components/data-table/dataTable.config";
import type { StatusTone } from "@/components/feedback/statusTone.config";
import { AccionButton } from "@/components/page/AccionButton";
import { formatFechaHoraLima } from "@/lib/date.utils";
import { formatCurrency, toTitleCase } from "@/lib/format.utils";
import { EstadoNovedadBadge } from "../components/EstadoNovedadBadge";
import {
  getNaturalezaNovedad,
  TIPO_NOVEDAD_LABELS,
} from "../config/novedades.config";
import type {
  AccionNovedad,
  NovedadGlobal,
  NovedadPlanilla,
  TipoNovedad,
} from "../types/novedades.types";
import { getAccionesNovedad } from "../utils/novedades.utils";

const columnHelper = createColumnHelper<DataTableFeatures, NovedadPlanilla>();
const globalColumnHelper = createColumnHelper<
  DataTableFeatures,
  NovedadGlobal
>();

const renderTipoNovedad = (tipo: TipoNovedad) => (
  <div className="flex flex-col">
    <span className="font-medium">{TIPO_NOVEDAD_LABELS[tipo]}</span>
    <span className="text-xs text-muted-foreground">
      {getNaturalezaNovedad(tipo)}
    </span>
  </div>
);

const renderMontoNovedad = (monto: string) => (
  <div className="text-right font-medium tabular-nums">
    {formatCurrency(Number(monto))}
  </div>
);

const renderRegistradaEn = (createdAt: string) => (
  <span className="whitespace-nowrap text-muted-foreground">
    {formatFechaHoraLima(createdAt)}
  </span>
);

const ACCION_META: Record<
  AccionNovedad,
  { label: string; icon: LucideIcon; tone: StatusTone }
> = {
  APROBADO: { label: "Aprobar", icon: CheckIcon, tone: "success" },
  RECHAZADO: { label: "Rechazar", icon: XIcon, tone: "danger" },
  ANULADO: { label: "Anular", icon: BanIcon, tone: "danger" },
};

/** Opciones para armar las columnas de la tabla de novedades */
export interface NovedadesColumnsOptions {
  novedades: readonly NovedadPlanilla[];
  editable: boolean;
  onResolver: (novedad: NovedadPlanilla, accion: AccionNovedad) => void;
}

/**
 * Columnas de la tabla de novedades de un colaborador en un mes
 */
export const getNovedadesColumns = ({
  novedades,
  editable,
  onResolver,
}: NovedadesColumnsOptions) => {
  const baseColumns = [
    columnHelper.display({
      id: "tipo",
      header: "Tipo",
      cell: ({ row }) => renderTipoNovedad(row.original.tipo),
    }),
    columnHelper.display({
      id: "monto",
      header: () => <div className="text-right">Monto</div>,
      cell: ({ row }) => renderMontoNovedad(row.original.monto),
    }),
    columnHelper.display({
      id: "motivo",
      header: "Motivo y sustento",
      cell: ({ row }) => {
        const novedad = row.original;

        return (
          <div className="min-w-56 max-w-sm space-y-0.5 whitespace-normal break-words">
            <p>{novedad.motivo}</p>
            <p className="text-xs text-muted-foreground">
              Sustento: {novedad.referencia_evidencia}
            </p>
          </div>
        );
      },
    }),
    columnHelper.display({
      id: "estado",
      header: "Estado",
      cell: ({ row }) => {
        const novedad = row.original;

        return (
          <div className="max-w-xs space-y-1 whitespace-normal break-words">
            <EstadoNovedadBadge estado={novedad.estado} />
            {novedad.motivo_resolucion && (
              <p className="text-xs text-muted-foreground">
                {novedad.motivo_resolucion}
              </p>
            )}
          </div>
        );
      },
    }),
    columnHelper.display({
      id: "registrada",
      header: "Registrada",
      cell: ({ row }) => renderRegistradaEn(row.original.created_at),
    }),
  ];

  if (!editable) {
    return columnHelper.columns(baseColumns);
  }

  return columnHelper.columns([
    ...baseColumns,
    columnHelper.display({
      id: "acciones",
      header: () => <div className="text-right">Acciones</div>,
      cell: ({ row }) => {
        const novedad = row.original;
        const acciones = getAccionesNovedad(novedad, novedades);

        if (acciones.length === 0) return null;

        return (
          <div className="flex justify-end gap-1.5">
            {acciones.map((item) => {
              const meta = ACCION_META[item.accion];

              return (
                <AccionButton
                  key={item.accion}
                  label={meta.label}
                  icon={meta.icon}
                  tone={meta.tone}
                  onClick={() => onResolver(novedad, item.accion)}
                  disabledReason={item.disponible ? undefined : item.motivo}
                />
              );
            })}
          </div>
        );
      },
    }),
  ]);
};

/**
 * Columnas de la tabla global de novedades del mes
 */
export const getNovedadesGlobalesColumns = ({
  onRevisar,
}: {
  onRevisar: (novedad: NovedadGlobal) => void;
}) =>
  globalColumnHelper.columns([
    globalColumnHelper.display({
      id: "colaborador",
      header: "Colaborador",
      cell: ({ row }) => {
        const nombre = toTitleCase(row.original.colaborador);

        return (
          <span title={nombre} className="block max-w-44 truncate font-medium">
            {nombre}
          </span>
        );
      },
    }),
    globalColumnHelper.display({
      id: "tipo",
      header: "Tipo",
      cell: ({ row }) => (
        <div className="max-w-44 whitespace-normal">
          {renderTipoNovedad(row.original.tipo)}
        </div>
      ),
    }),
    globalColumnHelper.display({
      id: "monto",
      header: () => <div className="text-right">Monto</div>,
      cell: ({ row }) => renderMontoNovedad(row.original.monto),
    }),
    globalColumnHelper.display({
      id: "estado",
      header: "Estado",
      cell: ({ row }) => <EstadoNovedadBadge estado={row.original.estado} />,
    }),
    globalColumnHelper.display({
      id: "motivo",
      header: "Motivo",
      cell: ({ row }) => (
        <p
          title={row.original.motivo}
          className="line-clamp-2 max-w-48 whitespace-normal break-words"
        >
          {row.original.motivo}
        </p>
      ),
    }),
    globalColumnHelper.display({
      id: "acciones",
      header: () => <div className="text-right">Acciones</div>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <AccionButton
            label="Revisar"
            icon={EyeIcon}
            onClick={() => onRevisar(row.original)}
          />
        </div>
      ),
    }),
  ]);
