import { useParams } from "react-router-dom";

import { ContratosEmpleado } from "@/features/contratos/components/ContratosEmpleado";
import { parseUuid } from "@/lib/urlParams.utils";

/**
 * Pestaña Contratos del colaborador en solo lectura para el rol contador
 */
export default function ColaboradorContratosPage() {
  const { id } = useParams();
  const empleadoId = parseUuid(id ?? null);

  if (!empleadoId) return null;

  return <ContratosEmpleado empleadoId={empleadoId} soloLectura />;
}
