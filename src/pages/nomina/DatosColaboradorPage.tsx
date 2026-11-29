import { Link, useLocation, useParams } from "react-router-dom";

import { ROUTE_PATHS } from "@/app/routes/path";
import { EmptyState } from "@/components/feedback/EmptyState";
import { BackLink } from "@/components/page/BackLink";
import { PageHeader } from "@/components/page/PageHeader";
import { Button } from "@/components/ui/button";
import { DatosFinancierosEmpleado } from "@/features/datosFinancieros/components/DatosFinancierosEmpleado";
import { parseUuid } from "@/lib/urlParams.utils";

const getColaboradorState = (
  state: unknown,
): { nombre?: string; documento?: string } => {
  if (typeof state !== "object" || state === null) return {};

  const { nombre, documento } = state as {
    nombre?: unknown;
    documento?: unknown;
  };

  return {
    nombre: typeof nombre === "string" && nombre.trim() ? nombre.trim() : undefined,
    documento:
      typeof documento === "string" && documento.trim()
        ? documento.trim()
        : undefined,
  };
};

/**
 * Datos financieros de un colaborador en solo lectura para el rol contador
 *
 * @remarks
 * El nombre y el documento llegan en el estado de navegación cuando se entra
 * desde el listado; al recargar o abrir un enlace directo se muestra un título
 * genérico porque el contador no tiene acceso al detalle del empleado.
 */
export default function DatosColaboradorPage() {
  const { id } = useParams();
  const { state } = useLocation();

  const empleadoId = parseUuid(id ?? null);
  const { nombre, documento } = getColaboradorState(state);

  return (
    <section
      className="mx-auto w-full max-w-7xl space-y-6"
      aria-labelledby="datos-colaborador-title"
    >
      <BackLink to={ROUTE_PATHS.nomina.colaboradores}>
        Volver a colaboradores
      </BackLink>

      {!empleadoId ? (
        <EmptyState
          title="No encontramos este colaborador"
          description="El enlace no es válido o falta el identificador del colaborador."
          action={
            <Button
              variant="outline"
              render={<Link to={ROUTE_PATHS.nomina.colaboradores} />}
            >
              Volver a colaboradores
            </Button>
          }
        />
      ) : (
        <>
          <PageHeader
            id="datos-colaborador-title"
            title={nombre ?? "Datos de pago del colaborador"}
            description={
              documento
                ? `Documento: ${documento} · Consulta en solo lectura.`
                : "Consulta de datos bancarios, previsionales y remuneración en solo lectura."
            }
          />

          <DatosFinancierosEmpleado empleadoId={empleadoId} soloLectura />
        </>
      )}
    </section>
  );
}
