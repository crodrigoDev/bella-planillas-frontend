import { Link, Outlet, useLocation, useParams } from "react-router-dom";

import { ROUTE_PATHS, buildDatosColaboradorPath } from "@/app/routes/path";
import { EmptyState } from "@/components/feedback/EmptyState";
import { BackLink } from "@/components/page/BackLink";
import { PageHeader } from "@/components/page/PageHeader";
import { PageTabs, type PageTab } from "@/components/page/PageTabs";
import { Button } from "@/components/ui/button";
import { parseUuid } from "@/lib/urlParams.utils";
import {
  getColaboradorState,
  toColaboradorNavigationState,
  type ColaboradorState,
} from "./colaboradorState";

const getTabs = (
  id: string,
  navigationState: ColaboradorState | undefined,
): PageTab[] => [
  {
    to: buildDatosColaboradorPath(id),
    label: "Datos de pago",
    end: true,
    state: navigationState,
  },
  {
    to: buildDatosColaboradorPath(id, "contratos"),
    label: "Contratos",
    state: navigationState,
  },
  {
    to: buildDatosColaboradorPath(id, "asistencia"),
    label: "Asistencia",
    state: navigationState,
  },
];

/**
 * Cabecera y pestañas de consulta de un colaborador para el rol contador
 *
 * @remarks
 * El nombre y el documento llegan en el estado de navegación al entrar desde el
 * listado o desde el cierre mensual, y se conservan al cambiar de pestaña. Al
 * recargar o abrir un enlace directo se muestra un título genérico porque el
 * contador no tiene acceso al detalle del empleado.
 */
export default function ColaboradorNominaLayout() {
  const { id } = useParams();
  const { state } = useLocation();

  const empleadoId = parseUuid(id ?? null);
  const { nombre, documento } = getColaboradorState(state);
  const navigationState = toColaboradorNavigationState({ nombre, documento });

  return (
    <section
      className="mx-auto w-full max-w-7xl space-y-6"
      aria-labelledby="colaborador-nomina-title"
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
              nativeButton={false}
              render={<Link to={ROUTE_PATHS.nomina.colaboradores} />}
            >
              Volver a colaboradores
            </Button>
          }
        />
      ) : (
        <>
          <PageHeader
            id="colaborador-nomina-title"
            title={nombre ?? "Colaborador"}
            description={
              documento
                ? `Documento: ${documento}`
                : "Datos de pago, contratos y asistencia del colaborador."
            }
          />

          <PageTabs
            label="Secciones del colaborador"
            tabs={getTabs(empleadoId, navigationState)}
          />

          <Outlet />
        </>
      )}
    </section>
  );
}
