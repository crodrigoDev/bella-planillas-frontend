import type { EstadoEmpleado } from "@jyp/shared-contracts";
import type { StatusTone } from "@/components/feedback/statusTone.config";

/** Etiqueta y tono visual por estado laboral */
export const ESTADO_LABORAL_NOMINA: Record<
  EstadoEmpleado,
  { label: string; tone: StatusTone }
> = {
  ACTIVO: { label: "Activo", tone: "success" },
  VACACIONES: { label: "Vacaciones", tone: "info" },
  LICENCIA: { label: "Licencia", tone: "warning" },
  SUSPENDIDO: { label: "Suspendido", tone: "warning" },
  CESADO: { label: "Cesado", tone: "danger" },
  DESPEDIDO: { label: "Despedido", tone: "danger" },
};
