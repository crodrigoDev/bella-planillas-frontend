import { useNavigate } from "react-router-dom";

import { buildDatosColaboradorPath } from "@/app/routes/path";
import { DataTable } from "@/components/data-table/DataTable";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { PageHeader } from "@/components/page/PageHeader";
import { ColaboradoresNominaToolbar } from "@/features/colaboradoresNomina/components/ColaboradoresNominaToolbar";
import {
  getColaboradoresNominaColumns,
  getDatosColaboradorState,
} from "@/features/colaboradoresNomina/config/colaboradoresNomina.columns";
import { useColaboradoresNomina } from "@/features/colaboradoresNomina/hooks/useColaboradoresNomina";
import { useColaboradoresNominaFilters } from "@/features/colaboradoresNomina/hooks/useColaboradoresNominaFilters";
import type { ColaboradorNomina } from "@/features/colaboradoresNomina/types/colaboradoresNomina.types";
import { usePaginacionServidor } from "@/hooks/usePaginacionServidor";

const NO_COLABORADORES: ColaboradorNomina[] = [];

/**
 * Listado de colaboradores en solo lectura para consultar sus datos de pago
 */
export default function ColaboradoresPage() {
  const navigate = useNavigate();
  const {
    filters,
    hasActiveFilters,
    setPage,
    setLimit,
    setSearch,
    setActivo,
    clearFilters,
  } = useColaboradoresNominaFilters();

  const {
    data,
    isLoading,
    isFetching,
    isPlaceholderData,
    error,
    refetch,
  } = useColaboradoresNomina(filters);

  const { pagination, onPaginationChange } = usePaginacionServidor({
    page: filters.page,
    limit: filters.limit,
    totalPages: isPlaceholderData ? undefined : data?.pagination.totalPages,
    setPage,
    setLimit,
  });

  const handleVerDatos = (colaborador: ColaboradorNomina) => {
    navigate(buildDatosColaboradorPath(colaborador.id), {
      state: getDatosColaboradorState(colaborador),
    });
  };

  const columns = getColaboradoresNominaColumns({
    onVerDatos: handleVerDatos,
  });

  return (
    <section
      className="flex min-h-0 flex-1 flex-col gap-4"
      aria-labelledby="colaboradores-nomina-title"
    >
      <PageHeader
        id="colaboradores-nomina-title"
        title="Colaboradores"
        description="Consulta los colaboradores de la empresa y revisa sus datos de pago en solo lectura."
      />

      <ColaboradoresNominaToolbar
        filters={filters}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={setSearch}
        onActivoChange={setActivo}
        onClear={clearFilters}
      />

      <ErrorAlert
        error={error}
        title="No se pudo cargar la lista de colaboradores"
        onRetry={() => refetch()}
      />

      <DataTable
        columns={columns}
        data={data?.items ?? NO_COLABORADORES}
        pagination={pagination}
        rowCount={data?.pagination.total ?? 0}
        onPaginationChange={onPaginationChange}
        isLoading={isLoading}
        isFetching={isFetching}
        emptyMessage="No se encontraron colaboradores"
        itemLabel="colaboradores"
      />
    </section>
  );
}
