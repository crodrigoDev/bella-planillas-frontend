import type { OnChangeFn, PaginationState } from "@tanstack/react-table";

import { DataTable } from "@/components/data-table/DataTable";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { formatPeriodo } from "@/lib/periodo.utils";
import { getNovedadesGlobalesColumns } from "../config/novedades.columns";
import type { NovedadGlobal } from "../types/novedades.types";

const NO_NOVEDADES: NovedadGlobal[] = [];

interface NovedadesGlobalesTablaProps {
  periodo: string;
  items: readonly NovedadGlobal[] | undefined;
  total: number;
  pagination: PaginationState;
  onPaginationChange: OnChangeFn<PaginationState>;
  isLoading: boolean;
  isFetching: boolean;
  hasActiveFilters: boolean;
  error: unknown;
  onRetry: () => void;
  onRevisar: (novedad: NovedadGlobal) => void;
}

/**
 * Listado global paginado de novedades del mes
 */
export function NovedadesGlobalesTabla({
  periodo,
  items,
  total,
  pagination,
  onPaginationChange,
  isLoading,
  isFetching,
  hasActiveFilters,
  error,
  onRetry,
  onRevisar,
}: NovedadesGlobalesTablaProps) {
  const columns = getNovedadesGlobalesColumns({ onRevisar });
  const mes = formatPeriodo(periodo);
  const sinNovedades = !isLoading && !error && !hasActiveFilters && total === 0;

  return (
    <>
      <ErrorAlert
        error={error}
        title="No se pudieron cargar las novedades"
        onRetry={onRetry}
      />

      {sinNovedades ? (
        <EmptyState
          title={`Sin novedades en ${mes}`}
          description="Todavía no se registraron bonos extraordinarios ni descuentos en este mes. Elige un colaborador arriba para registrar una novedad."
        />
      ) : (
        <DataTable
          columns={columns}
          data={items ?? NO_NOVEDADES}
          pagination={pagination}
          rowCount={total}
          onPaginationChange={onPaginationChange}
          isLoading={isLoading}
          isFetching={isFetching}
          emptyMessage={`No hay novedades con estos filtros en ${mes}`}
          itemLabel="novedades"
        />
      )}
    </>
  );
}
