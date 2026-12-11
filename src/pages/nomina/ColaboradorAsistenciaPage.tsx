import { useParams } from "react-router-dom";

import { AsistenciaEmpleado } from "@/features/asistencia/components/AsistenciaEmpleado";
import { parseUuid } from "@/lib/urlParams.utils";

/**
 * Pestaña Asistencia del colaborador en solo lectura para el rol contador
 */
export default function ColaboradorAsistenciaPage() {
  const { id } = useParams();
  const empleadoId = parseUuid(id ?? null);

  if (!empleadoId) return null;

  return <AsistenciaEmpleado empleadoId={empleadoId} soloLectura />;
}
