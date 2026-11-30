import { XIcon } from "lucide-react";

import { DataTable } from "@/components/data-table/DataTable";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { FilterSelect } from "@/components/filters/FilterSelect";
import { Button } from "@/components/ui/button";
import { usePaginacionServidor } from "@/hooks/usePaginacionServidor";
import type { SelectOption } from "@/lib/types/options.types";
import { comisionesAfpColumns } from "../config/catalogosNomina.columns";
import {
  useAfpTiposCatalogo,
  useComisionesAfp,
} from "../hooks/useCatalogosNomina";
import type {
  ComisionAfp,
  ComisionesAfpFilters,
} from "../types/catalogosNomina.types";

const NO_OPTIONS: SelectOption[] = [];
const NO_COMISIONES: ComisionAfp[] = [];

interface ComisionesAfpSeccionProps {
  filters: ComisionesAfpFilters;
  hasActiveFilters: boolean;
  onAfpChange: (afpId: string | undefined) => void;
  onPageChange: (page: number, replace?: boolean) => void;
  onLimitChange: (limit: number) => void;
  onClearFilters: () => void;
}

/**
 * Sección de comisiones de AFP con filtro por administradora y paginación del servidor
 */
export function ComisionesAfpSeccion({
  filters,
  hasActiveFilters,
  onAfpChange,
  onPageChange,
  onLimitChange,
  onClearFilters,
}: ComisionesAfpSeccionProps) {
  const afps = useAfpTiposCatalogo();
  const {
    data,
    isLoading,
    isFetching,
    isPlaceholderData,
    error,
    refetch,
  } = useComisionesAfp(filters);

  const { pagination, onPaginationChange } = usePaginacionServidor({
    page: filters.page,
    limit: filters.limit,
    totalPages: isPlaceholderData ? undefined : data?.pagination.totalPages,
    setPage: onPageChange,
    setLimit: onLimitChange,
  });

  const total = data?.pagination.total ?? 0;
  const sinComisiones = !isLoading && !error && !hasActiveFilters && total === 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <FilterSelect
          ariaLabel="Filtrar por AFP"
          allLabel="Todas las AFP"
          options={afps.data ?? NO_OPTIONS}
          value={filters.afp_id}
          onChange={onAfpChange}
          isLoading={afps.isLoading}
        />

        {hasActiveFilters && (
          <Button variant="ghost" size="lg" onClick={onClearFilters}>
            <XIcon data-icon="inline-start" />
            Limpiar filtros
          </Button>
        )}
      </div>

      <ErrorAlert
        error={error}
        title="No se pudieron cargar las comisiones de AFP"
        onRetry={() => refetch()}
      />

      {sinComisiones ? (
        <EmptyState
          title="No hay comisiones de AFP registradas"
          description="Cuando existan comisiones configuradas para las administradoras de pensión, aparecerán aquí."
        />
      ) : (
        <DataTable
          columns={comisionesAfpColumns}
          data={data?.items ?? NO_COMISIONES}
          pagination={pagination}
          rowCount={total}
          onPaginationChange={onPaginationChange}
          isLoading={isLoading}
          isFetching={isFetching}
          emptyMessage="No hay comisiones registradas para esta AFP"
          itemLabel="comisiones"
        />
      )}
    </div>
  );
}
