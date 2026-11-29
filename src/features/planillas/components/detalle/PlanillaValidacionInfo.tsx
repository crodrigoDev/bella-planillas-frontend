import { CircleCheckIcon, InfoIcon, LockIcon } from "lucide-react";

import { formatFechaHoraLima } from "@/lib/date.utils";
import type { PlanillaDetalle } from "../../types/planillas.types";
import { esPlanillaValidable } from "../../utils/planillas.utils";

interface PlanillaValidacionInfoProps {
  planilla: PlanillaDetalle;
}

/**
 * Aviso de validación o declaración de una planilla: cuándo se validó/declaró
 * y con qué comentarios, o el recordatorio de revisar los montos mientras sigue abierta
 */
export function PlanillaValidacionInfo({
  planilla,
}: PlanillaValidacionInfoProps) {
  if (planilla.estado === "DECLARADO" || planilla.declarado_en) {
    return (
      <div className="space-y-1 rounded-lg border bg-muted/40 p-4">
        <p className="flex items-center gap-2 text-sm font-medium">
          <LockIcon className="size-4 text-info" aria-hidden="true" />
          {planilla.declarado_en
            ? `Declarada el ${formatFechaHoraLima(planilla.declarado_en)}`
            : "Planilla declarada"}
        </p>
        {planilla.validado_en && (
          <p className="text-sm text-muted-foreground">
            Validada el {formatFechaHoraLima(planilla.validado_en)}
          </p>
        )}
        {planilla.comentarios && (
          <p className="whitespace-pre-line text-sm text-muted-foreground">
            Comentarios: {planilla.comentarios}
          </p>
        )}
      </div>
    );
  }

  if (planilla.validado_en) {
    return (
      <div className="rounded-lg border bg-muted/40 p-4">
        <p className="flex items-center gap-2 text-sm font-medium">
          <CircleCheckIcon
            className="size-4 text-success"
            aria-hidden="true"
          />
          Validada el {formatFechaHoraLima(planilla.validado_en)}
        </p>
        {planilla.comentarios && (
          <p className="mt-1 text-sm text-muted-foreground">
            Motivo: {planilla.comentarios}
          </p>
        )}
      </div>
    );
  }

  if (esPlanillaValidable(planilla.estado)) {
    return (
      <div className="flex items-start gap-2 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
        <InfoIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p>
          Revisa los montos. Si algo no cuadra, corrige primero los datos o
          registra una novedad y luego recalcula esta planilla. Al validarla,
          los montos quedan fijos y se habilita la boleta.
        </p>
      </div>
    );
  }

  return null;
}
