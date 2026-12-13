import { useState } from "react";

import { PageHeader } from "@/components/page/PageHeader";
import { NovedadesGlobalesTabla } from "@/features/novedades/components/NovedadesGlobalesTabla";
import { NovedadesGlobalesToolbar } from "@/features/novedades/components/NovedadesGlobalesToolbar";
import { NovedadesMes } from "@/features/novedades/components/NovedadesMes";
import { useNovedadesGlobales } from "@/features/novedades/hooks/useNovedades";
import { useNovedadesGlobalesFilters } from "@/features/novedades/hooks/useNovedadesGlobalesFilters";
import type { NovedadGlobal } from "@/features/novedades/types/novedades.types";
import { getNombrePlanilla } from "@/features/planillas/config/planillas.columns";
import { useEmpleadosBusqueda } from "@/features/planillas/hooks/useEmpleadosOpciones";
import { usePlanillas } from "@/features/planillas/hooks/usePlanillas";
import { esPlanillaValidable } from "@/features/planillas/utils/planillas.utils";
import { usePaginacionServidor } from "@/hooks/usePaginacionServidor";
import { toTitleCase } from "@/lib/format.utils";
import { formatPeriodo } from "@/lib/periodo.utils";

const MOTIVO_NO_EDITABLE =
  "La planilla de este mes ya no está abierta; sus novedades no se pueden cambiar.";

const MOTIVO_COMPROBANDO_PLANILLA =
  "Comprobando el estado de la planilla del colaborador…";

const MOTIVO_ERROR_PLANILLA =
  "No se pudo comprobar el estado de la planilla del colaborador. Recarga la página.";

const getMotivoNoEditable = ({
  comprobandoPlanilla,
  errorPlanilla,
  editable,
}: {
  comprobandoPlanilla: boolean;
  errorPlanilla: boolean;
  editable: boolean;
}): string | undefined => {
  if (comprobandoPlanilla) return MOTIVO_COMPROBANDO_PLANILLA;
  if (errorPlanilla) return MOTIVO_ERROR_PLANILLA;
  if (!editable) return MOTIVO_NO_EDITABLE;

  return undefined;
};

/**
 * Página de novedades de planilla: lista global del mes y gestión por colaborador
 *
 * @remarks
 * Abre con todas las novedades del mes paginadas. Al elegir un colaborador o
 * pulsar "Revisar", muestra la sección del colaborador para registrar, aprobar,
 * rechazar o anular novedades; solo con un colaborador elegido consulta las
 * primeras 100 planillas del mes para saber si la suya ya existe y sigue
 * abierta.
 */
export default function NovedadesPage() {
  const [buscadorAbierto, setBuscadorAbierto] = useState(false);

  const {
    filters,
    periodo,
    empleadoId,
    empleadoNombre,
    hasActiveFilters,
    setPeriodo,
    setEstado,
    setEmpleado,
    setPage,
    setLimit,
    clearFilters,
  } = useNovedadesGlobalesFilters();

  const { options, isLoading, isFetching, onSearchChange } =
    useEmpleadosBusqueda({ enabled: buscadorAbierto });

  const {
    data: globalesData,
    isLoading: isGlobalesLoading,
    isFetching: isGlobalesFetching,
    isPlaceholderData: isGlobalesPlaceholder,
    error: globalesError,
    refetch: refetchGlobales,
  } = useNovedadesGlobales(filters, { enabled: !empleadoId });

  const { pagination, onPaginationChange } = usePaginacionServidor({
    page: filters.page,
    limit: filters.limit,
    totalPages: isGlobalesPlaceholder
      ? undefined
      : globalesData?.pagination.totalPages,
    setPage,
    setLimit,
  });

  const {
    data: planillasMes,
    isPending: isPlanillasPending,
    isPlaceholderData: isPlanillasPlaceholder,
    isError: isPlanillasError,
  } = usePlanillas(
    {
      periodo,
      page: 1,
      limit: 100,
    },
    { enabled: Boolean(empleadoId) },
  );

  const comprobandoPlanilla =
    Boolean(empleadoId) && (isPlanillasPending || isPlanillasPlaceholder);
  const errorPlanilla = Boolean(empleadoId) && isPlanillasError;

  const planillaColaborador =
    empleadoId && !isPlanillasPlaceholder && !isPlanillasError
      ? planillasMes?.items.find(
          (item) => item.empleado_id === empleadoId && item.periodo === periodo,
        )
      : undefined;

  const nombreConocido =
    (empleadoId &&
      options.find((option) => option.value === empleadoId)?.label) ||
    empleadoNombre ||
    (planillaColaborador ? getNombrePlanilla(planillaColaborador) : undefined);

  const nombreColaborador = nombreConocido ?? "este colaborador";
  const tituloNovedades = nombreConocido
    ? `Novedades de ${nombreConocido} · ${formatPeriodo(periodo)}`
    : `Novedades de ${formatPeriodo(periodo)}`;

  const editable =
    !comprobandoPlanilla &&
    !errorPlanilla &&
    (!planillaColaborador || esPlanillaValidable(planillaColaborador.estado));

  const motivoNoEditable = getMotivoNoEditable({
    comprobandoPlanilla,
    errorPlanilla,
    editable,
  });

  const handleBuscadorOpenChange = (open: boolean) => {
    if (open) setBuscadorAbierto(true);
  };

  const handleEmpleadoSearchChange = (search: string) => {
    if (search) setBuscadorAbierto(true);
    onSearchChange(search);
  };

  const handleEmpleadoChange = (value: string | undefined) => {
    if (!value) {
      setEmpleado(undefined);
      return;
    }

    const seleccionado = options.find((option) => option.value === value)?.label;
    setEmpleado(value, seleccionado);
  };

  const handleRevisar = (novedad: NovedadGlobal) => {
    setEmpleado(novedad.empleado_id, toTitleCase(novedad.colaborador));
  };

  return (
    <section
      className="flex min-h-0 flex-1 flex-col gap-4"
      aria-labelledby="novedades-title"
    >
      <PageHeader
        id="novedades-title"
        title="Novedades de planilla"
        description="Consulta todas las novedades del mes o elige un colaborador para registrar y resolver bonos extraordinarios y descuentos."
      />

      <NovedadesGlobalesToolbar
        periodo={periodo}
        estado={filters.estado}
        empleadoId={empleadoId}
        empleadoNombre={nombreConocido}
        hasActiveFilters={hasActiveFilters}
        empleados={options}
        empleadosLoading={isLoading || isFetching}
        planillaEnlace={
          planillaColaborador
            ? {
                id: planillaColaborador.id,
                nombre: getNombrePlanilla(planillaColaborador),
              }
            : undefined
        }
        onPeriodoChange={setPeriodo}
        onEstadoChange={setEstado}
        onEmpleadoChange={handleEmpleadoChange}
        onEmpleadoSearchChange={handleEmpleadoSearchChange}
        onEmpleadoOpenChange={handleBuscadorOpenChange}
        onClearFilters={clearFilters}
        onVolverATodas={() => setEmpleado(undefined)}
      />

      {empleadoId ? (
        <NovedadesMes
          empleadoId={empleadoId}
          periodo={periodo}
          nombre={nombreColaborador}
          editable={editable}
          motivoNoEditable={motivoNoEditable}
          titulo={tituloNovedades}
        />
      ) : (
        <NovedadesGlobalesTabla
          periodo={periodo}
          items={globalesData?.items}
          total={globalesData?.pagination.total ?? 0}
          pagination={pagination}
          onPaginationChange={onPaginationChange}
          isLoading={isGlobalesLoading}
          isFetching={isGlobalesFetching}
          hasActiveFilters={hasActiveFilters}
          error={globalesError}
          onRetry={() => refetchGlobales()}
          onRevisar={handleRevisar}
        />
      )}
    </section>
  );
}
