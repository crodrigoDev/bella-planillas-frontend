import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { buildPlanillaPath, ROUTE_PATHS } from "@/app/routes/path";
import { TONE_BADGE } from "@/components/feedback/statusTone.config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, toTitleCase } from "@/lib/format.utils";
import { cn } from "@/lib/utils";
import type { PlanillaPendiente } from "../types/dashboardContador.types";
import { ESTADO_PLANILLA_DASHBOARD } from "../utils/dashboardContador.utils";

const MAX_VISIBLES = 5;

interface PlanillasPendientesCardProps {
  pendientes: PlanillaPendiente[];
  /** Indica que el mes no tiene ninguna planilla, para no decir que todo está validado */
  sinPlanillas: boolean;
}

/**
 * Lista las planillas que aún no se validan, con acceso directo a su detalle
 */
export function PlanillasPendientesCard({
  pendientes,
  sinPlanillas,
}: PlanillasPendientesCardProps) {
  const visibles = pendientes.slice(0, MAX_VISIBLES);
  const restantes = pendientes.length - visibles.length;

  return (
    <Card className="h-full">
      <CardHeader className="border-b">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-base">Pendientes de validar</CardTitle>
          <Link
            to={ROUTE_PATHS.nomina.planillas}
            className="rounded-sm text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            Ver planillas
          </Link>
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        {visibles.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {sinPlanillas
              ? "Aún no hay planillas en este periodo."
              : "No hay planillas pendientes de validar."}
          </p>
        ) : (
          <>
            <ul className="divide-y">
              {visibles.map((planilla) => {
                const { label, tone } =
                  ESTADO_PLANILLA_DASHBOARD[planilla.estado];

                return (
                  <li key={planilla.id}>
                    <Link
                      to={buildPlanillaPath(planilla.id)}
                      className="group -mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-3 outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="truncate text-sm font-medium">
                          {toTitleCase(planilla.colaborador)}
                        </p>
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
                            TONE_BADGE[tone],
                          )}
                        >
                          {label}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-sm font-medium tabular-nums">
                          {formatCurrency(planilla.neto_a_pagar)}
                        </span>
                        <ArrowRight
                          className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
            {restantes > 0 && (
              <p className="pt-3 text-xs text-muted-foreground">
                y {restantes} más sin validar
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
