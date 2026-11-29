import { useState } from "react";

import { DataTable } from "@/components/data-table/DataTable";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { PageHeader } from "@/components/page/PageHeader";
import { RegistrarDesembolsoModal } from "@/features/desembolsos/components/RegistrarDesembolsoModal";
import { getDesembolsosColumns } from "@/features/desembolsos/config/desembolsos.columns";
import { useAdelantosPendientes } from "@/features/desembolsos/hooks/useAdelantosPendientes";
import type { AdelantoPendiente } from "@/features/desembolsos/types/desembolsos.types";

const NO_ADELANTOS: AdelantoPendiente[] = [];

/**
 * Listado de adelantos de sueldo aprobados que aún están pendientes de entrega
 */
export default function AdelantosPage() {
  const [modalAbierto, setModalAbierto] = useState(false);
  // Mantiene el último adelanto seleccionado para que el modal no parpadee al cerrarse
  const [adelantoSeleccionado, setAdelantoSeleccionado] =
    useState<AdelantoPendiente | null>(null);

  const { data, isLoading, isFetching, error, refetch } =
    useAdelantosPendientes();

  const adelantos = data ?? NO_ADELANTOS;
  const sinAdelantos = !isLoading && !error && adelantos.length === 0;

  const columns = getDesembolsosColumns({
    onRegistrarEntrega: (adelanto) => {
      setAdelantoSeleccionado(adelanto);
      setModalAbierto(true);
    },
  });

  return (
    <section
      className="flex min-h-0 flex-1 flex-col gap-4"
      aria-labelledby="adelantos-title"
    >
      <PageHeader
        id="adelantos-title"
        title="Adelantos por pagar"
        description="Adelantos de sueldo aprobados que falta entregar. Registra la entrega y el mes en que se descontará."
      />

      <ErrorAlert
        error={error}
        title="No se pudieron cargar los adelantos por pagar"
        onRetry={() => refetch()}
      />

      {sinAdelantos ? (
        <EmptyState
          title="No hay adelantos pendientes de entrega"
          description="Cuando se apruebe una solicitud de adelanto de sueldo, aparecerá aquí para registrar su entrega."
        />
      ) : (
        <DataTable
          columns={columns}
          data={adelantos}
          isLoading={isLoading}
          isFetching={isFetching}
          emptyMessage="No hay adelantos pendientes de entrega"
        />
      )}

      <RegistrarDesembolsoModal
        open={modalAbierto}
        onOpenChange={setModalAbierto}
        adelanto={adelantoSeleccionado}
      />
    </section>
  );
}
