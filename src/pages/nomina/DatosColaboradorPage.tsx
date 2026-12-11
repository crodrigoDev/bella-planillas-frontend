import { useLocation, useParams } from "react-router-dom";

import { buildEditarDatosPagoPath } from "@/app/routes/path";
import { DatosFinancierosEmpleado } from "@/features/datosFinancieros/components/DatosFinancierosEmpleado";
import { parseUuid } from "@/lib/urlParams.utils";
import {
  getColaboradorState,
  toColaboradorNavigationState,
} from "./colaboradorState";

/**
 * Pestaña Datos de pago del colaborador para el rol contador
 *
 * @remarks
 * Permite consultar, registrar y editar los datos bancarios, previsionales y
 * de remuneración conservando el nombre y documento en el estado de navegación.
 */
export default function DatosColaboradorPage() {
  const { id } = useParams();
  const { state } = useLocation();

  const empleadoId = parseUuid(id ?? null);
  if (!empleadoId) return null;

  const navigationState = toColaboradorNavigationState(
    getColaboradorState(state),
  );

  return (
    <DatosFinancierosEmpleado
      empleadoId={empleadoId}
      editarTo={buildEditarDatosPagoPath(empleadoId)}
      editarState={navigationState}
      mostrarEditar
      registrarLabel="Registrar datos de pago"
      titulo="Datos de pago"
      sinDatosTitulo="Sin datos de pago"
      sinDatosDescripcion="Este colaborador todavía no tiene datos de pago registrados."
    />
  );
}
