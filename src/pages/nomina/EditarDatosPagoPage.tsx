import { Link, useLocation, useParams } from "react-router-dom";

import { ROUTE_PATHS, buildDatosColaboradorPath } from "@/app/routes/path";
import { DetalleTabEstado } from "@/components/feedback/DetalleTabEstado";
import { EmptyState } from "@/components/feedback/EmptyState";
import { BackLink } from "@/components/page/BackLink";
import { PageHeader } from "@/components/page/PageHeader";
import { Button } from "@/components/ui/button";
import { DatosFinancierosFichaForm } from "@/features/datosFinancieros/components/DatosFinancierosFichaForm";
import { useDatosFinancierosEmpleado } from "@/features/datosFinancieros/hooks/useDatosFinancieros";
import { parseUuid } from "@/lib/urlParams.utils";
import {
  getColaboradorState,
  toColaboradorNavigationState,
} from "./colaboradorState";

/**
 * Registro o edición de los datos de pago de un colaborador para el rol contador
 *
 * @remarks
 * Si el colaborador ya tiene datos registrados se editan con confirmación de
 * contraseña; si no, se registran por primera vez. La fecha de filiación a la
 * AFP no se muestra ni se edita desde aquí.
 */
export default function EditarDatosPagoPage() {
  const { id } = useParams();
  const { state } = useLocation();

  const empleadoId = parseUuid(id ?? null);
  const colaborador = getColaboradorState(state);
  const navigationState = toColaboradorNavigationState(colaborador);

  const datos = useDatosFinancierosEmpleado(empleadoId ?? "");

  if (!empleadoId) {
    return (
      <section className="mx-auto w-full max-w-7xl space-y-6">
        <BackLink to={ROUTE_PATHS.nomina.colaboradores}>
          Volver a colaboradores
        </BackLink>
        <EmptyState
          title="No encontramos este colaborador"
          description="El enlace no es válido o falta el identificador del colaborador."
          action={
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link to={ROUTE_PATHS.nomina.colaboradores} />}
            >
              Volver a colaboradores
            </Button>
          }
        />
      </section>
    );
  }

  const datosColaboradorPath = buildDatosColaboradorPath(empleadoId);

  return (
    <section
      aria-labelledby="editar-datos-pago-title"
      className="mx-auto w-full max-w-7xl space-y-6"
    >
      <BackLink to={datosColaboradorPath} state={navigationState}>
        Volver a datos de pago
      </BackLink>

      <PageHeader
        id="editar-datos-pago-title"
        title={
          datos.data ? "Editar datos de pago" : "Registrar datos de pago"
        }
        description={
          colaborador.nombre
            ? `Previsión social, sueldo, cuentas y salud de ${colaborador.nombre}${colaborador.documento ? ` (${colaborador.documento})` : ""}.`
            : "Previsión social, sueldo, cuentas y salud del colaborador."
        }
      />

      <DetalleTabEstado
        isLoading={datos.isLoading}
        error={datos.error}
        onRetry={() => datos.refetch()}
        isEmpty={false}
        emptyTitle=""
        emptyDescription=""
      >
        {datos.data !== undefined && (
          <DatosFinancierosFichaForm
            empleadoId={empleadoId}
            datos={datos.data}
            fichaPath={datosColaboradorPath}
            fichaState={navigationState}
            incluirFiliacion={false}
          />
        )}
      </DetalleTabEstado>
    </section>
  );
}
