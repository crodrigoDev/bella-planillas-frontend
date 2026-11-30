import type { StatusTone } from "@/components/feedback/statusTone.config";
import type { EstadoVigenciaComision } from "../types/catalogosNomina.types";

/** Etiqueta y tono visual para cada estado de vigencia de comisión */
export const ESTADO_VIGENCIA_COMISION: Record<
  EstadoVigenciaComision,
  { label: string; tone: StatusTone }
> = {
  VIGENTE: { label: "Vigente", tone: "success" },
  VENCIDA: { label: "Vencida", tone: "neutral" },
  PROXIMA: { label: "Próxima", tone: "info" },
};
