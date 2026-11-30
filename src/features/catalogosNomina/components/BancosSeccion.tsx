import { DataTable } from "@/components/data-table/DataTable";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { bancosColumns } from "../config/catalogosNomina.columns";
import { useBancosNomina } from "../hooks/useCatalogosNomina";
import type { BancoNomina } from "../types/catalogosNomina.types";

const NO_BANCOS: BancoNomina[] = [];

/**
 * Listado de bancos disponibles para el abono de sueldos en solo lectura
 */
export function BancosSeccion() {
  const { data, isLoading, isFetching, error, refetch } = useBancosNomina();

  const bancos = data ?? NO_BANCOS;
  const sinBancos = !isLoading && !error && bancos.length === 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <ErrorAlert
        error={error}
        title="No se pudieron cargar los bancos"
        onRetry={() => refetch()}
      />

      {sinBancos ? (
        <EmptyState
          title="No hay bancos registrados"
          description="Cuando existan bancos configurados para el abono de sueldos, aparecerán aquí."
        />
      ) : (
        <DataTable
          columns={bancosColumns}
          data={bancos}
          isLoading={isLoading}
          isFetching={isFetching}
          emptyMessage="No hay bancos registrados"
        />
      )}
    </div>
  );
}
