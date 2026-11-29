import { useState } from "react";
import { CheckIcon, PlayIcon } from "lucide-react";
import { DataTable } from "@/components/data-table/DataTable";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { PageHeader } from "@/components/page/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AprobarMesModal } from "@/features/asistencia/components/cierre/AprobarMesModal";
import { CierreMensualToolbar } from "@/features/asistencia/components/cierre/CierreMensualToolbar";
import { GenerarMesModal } from "@/features/asistencia/components/cierre/GenerarMesModal";
import { ResumenCierre } from "@/features/asistencia/components/cierre/ResumenCierre";
import { AprobarResumenModal } from "@/features/asistencia/components/modals/AprobarResumenModal";
import {
  ResolverResumenModal,
  type AccionResumen,
} from "@/features/asistencia/components/modals/ResolverResumenModal";
import { getCierreMensualColumns } from "@/features/asistencia/config/cierreMensual.columns";
import { MAX_APROBACION_MES } from "@/features/asistencia/config/cierreMensual.config";
import { useCierreMensualFilters } from "@/features/asistencia/hooks/useCierreMensualFilters";
import {
  useConteoIncidencias,
  useIncidencias,
} from "@/features/asistencia/hooks/useIncidencias";
import type { Incidencia } from "@/features/asistencia/types/incidencias.types";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useAreasCatalogo } from "@/features/empleados/hooks/useCatalogos";
import { usePaginacionServidor } from "@/hooks/usePaginacionServidor";
import { getOptionLabel } from "@/lib/catalogos.utils";
import { formatPeriodo } from "@/lib/periodo.utils";

const NO_INCIDENCIAS: Incidencia[] = [];

/** Modal abierto de la página; aprobar una fila lleva a su colaborador y rechazar o reabrir piden el motivo */
type ModalAbierto =
  | { tipo: "generar" }
  | { tipo: "aprobarMes" }
  | { tipo: "aprobarFila"; incidencia: Incidencia }
  | { tipo: "resolverFila" };

/**
 * Cierre mensual de asistencia: genera y aprueba el mes de todos los colaboradores
 *
 * @remarks
 * Los filtros viven en la URL. Las áreas las trae esta página y se pasan por
 * props, porque asistencia no importa de empleados. Aprobar el mes aprueba los
 * pendientes de todas las áreas (el backend no filtra), por eso su cifra no
 * depende del filtro de área.
 */
export default function CierreMensualPage() {
  const { session } = useAuth();
  const soloLectura = session?.usuario.rol === "CONTADOR";
  const {
    filters,
    hasActiveFilters,
    setPage,
    setLimit,
    setFilter,
    setPeriodo,
    clearFilters,
  } = useCierreMensualFilters();
  const [modal, setModal] = useState<ModalAbierto | null>(null);
  // Última fila del modal de rechazar o reabrir: no se limpia al cerrar para
  // que el diálogo no cambie de texto mientras se anima la salida.
  const [filaResolver, setFilaResolver] = useState<{
    incidencia: Incidencia;
    accion: AccionResumen;
  } | null>(null);
  const effectiveFilters = soloLectura
    ? { ...filters, area_id: undefined }
    : filters;
  const effectiveHasActiveFilters = soloLectura
    ? filters.estado !== undefined || filters.busqueda !== undefined
    : hasActiveFilters;

  const areas = useAreasCatalogo(!soloLectura);
  const { data, isLoading, isFetching, isPlaceholderData, error, refetch } =
    useIncidencias(effectiveFilters);
  const conteoVista = useConteoIncidencias(
    filters.periodo,
    effectiveFilters.area_id,
  );
  // Sin filtro de área comparte la consulta con la de arriba
  const conteoMes = useConteoIncidencias(filters.periodo);

  const { pagination, onPaginationChange } = usePaginacionServidor({
    page: filters.page,
    limit: filters.limit,
    totalPages: isPlaceholderData ? undefined : data?.pagination.totalPages,
    setPage,
    setLimit,
  });

  const columns = getCierreMensualColumns({
    soloLectura,
    onAprobar: (incidencia) => setModal({ tipo: "aprobarFila", incidencia }),
    onRechazar: (incidencia) => {
      setFilaResolver({ incidencia, accion: "RECHAZAR" });
      setModal({ tipo: "resolverFila" });
    },
    onReabrir: (incidencia) => {
      setFilaResolver({ incidencia, accion: "REABRIR" });
      setModal({ tipo: "resolverFila" });
    },
  });

  const pendientesMes = conteoMes.data?.PENDIENTE ?? 0;
  const motivoNoAprobarMes =
    pendientesMes === 0
      ? "No hay resúmenes pendientes en este mes."
      : pendientesMes > MAX_APROBACION_MES
        ? `Hay más de ${MAX_APROBACION_MES} pendientes: apruébalos por colaborador.`
        : null;
  const areaNombre = effectiveFilters.area_id
    ? getOptionLabel(areas.data ?? [], effectiveFilters.area_id)
    : undefined;

  const openGenerar = () => setModal({ tipo: "generar" });
  const handleOpenChange = (open: boolean) => {
    if (!open) setModal(null);
  };

  const sinResumenes =
    !isLoading &&
    !error &&
    !effectiveHasActiveFilters &&
    data?.pagination.total === 0;

  return (
    <section
      className="flex min-h-0 flex-1 flex-col gap-4"
      aria-labelledby="cierre-mensual-title"
    >
      <PageHeader
        id="cierre-mensual-title"
        title="Cierre mensual"
        description={
          soloLectura
            ? "Revisa si la asistencia del mes ya está aprobada antes de generar planillas."
            : "Genera y aprueba el resumen de asistencia del mes de todos los colaboradores"
        }
        action={
          soloLectura ? undefined : (
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={openGenerar}>
                <PlayIcon data-icon="inline-start" />
                Generar mes
              </Button>
              <Tooltip>
                {/* El span deja que el tooltip funcione aunque el botón esté deshabilitado */}
                <TooltipTrigger render={<span />}>
                  <Button
                    disabled={motivoNoAprobarMes !== null}
                    onClick={() => setModal({ tipo: "aprobarMes" })}
                  >
                    <CheckIcon data-icon="inline-start" />
                    Aprobar mes
                  </Button>
                </TooltipTrigger>
                {motivoNoAprobarMes && (
                  <TooltipContent>{motivoNoAprobarMes}</TooltipContent>
                )}
              </Tooltip>
            </div>
          )
        }
      />

      <CierreMensualToolbar
        filters={effectiveFilters}
        hasActiveFilters={effectiveHasActiveFilters}
        soloLectura={soloLectura}
        areas={areas.data}
        areasLoading={areas.isLoading}
        onPeriodoChange={setPeriodo}
        onFilterChange={setFilter}
        onClear={clearFilters}
      />

      <ResumenCierre conteo={conteoVista.data} />

      <ErrorAlert
        error={error}
        title="No se pudo cargar el cierre del mes"
        onRetry={() => refetch()}
      />

      {sinResumenes ? (
        <EmptyState
          title={`Sin resúmenes de ${formatPeriodo(filters.periodo)}`}
          description={
            soloLectura
              ? "Recursos Humanos todavía no generó el cierre de este mes."
              : "Todavía no se calculó la asistencia de este mes. Genera el mes para revisarlo y aprobarlo."
          }
          action={
            soloLectura ? undefined : (
              <Button onClick={openGenerar}>Generar mes</Button>
            )
          }
        />
      ) : (
        <DataTable
          columns={columns}
          data={data?.items ?? NO_INCIDENCIAS}
          pagination={pagination}
          rowCount={data?.pagination.total ?? 0}
          onPaginationChange={onPaginationChange}
          isLoading={isLoading}
          isFetching={isFetching}
          emptyMessage="No hay resúmenes con estos filtros"
          itemLabel="resúmenes"
        />
      )}

      {!soloLectura && (
        <>
          <GenerarMesModal
            periodo={filters.periodo}
            areaId={filters.area_id}
            areaNombre={areaNombre}
            open={modal?.tipo === "generar"}
            onOpenChange={handleOpenChange}
          />
          <AprobarMesModal
            periodo={filters.periodo}
            pendientes={pendientesMes}
            open={modal?.tipo === "aprobarMes"}
            onOpenChange={handleOpenChange}
          />
          <AprobarResumenModal
            empleadoId={
              modal?.tipo === "aprobarFila" ? modal.incidencia.empleado_id : ""
            }
            periodo={filters.periodo}
            open={modal?.tipo === "aprobarFila"}
            onOpenChange={handleOpenChange}
          />
          <ResolverResumenModal
            empleadoId={filaResolver?.incidencia.empleado_id ?? ""}
            periodo={filaResolver?.incidencia.periodo ?? filters.periodo}
            accion={filaResolver?.accion ?? "RECHAZAR"}
            open={modal?.tipo === "resolverFila"}
            onOpenChange={handleOpenChange}
          />
        </>
      )}
    </section>
  );
}
