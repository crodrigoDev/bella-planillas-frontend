import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { ROUTE_PATHS } from "@/app/routes/path";
import { TONE_DOT } from "@/components/feedback/statusTone.config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { EstadoPlanilla } from "@/features/planillas/types/planillas.types";
import {
  ESTADO_PLANILLA_DASHBOARD,
  ESTADOS_PLANILLA_ORDEN,
} from "../utils/dashboardContador.utils";

interface EstadoPlanillasCardProps {
  porEstado: Record<EstadoPlanilla, number>;
  total: number;
}

/**
 * Muestra cuántas planillas del mes hay en cada estado, con una barra proporcional
 */
export function EstadoPlanillasCard({
  porEstado,
  total,
}: EstadoPlanillasCardProps) {
  // Las barras parten en 0 y crecen al montar la tarjeta
  const [montado, setMontado] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMontado(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <Card className="h-full">
      <CardHeader className="border-b">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-base">Estado de las planillas</CardTitle>
          {total > 0 && (
            <span className="text-xs text-muted-foreground tabular-nums">
              {total} en total
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        {total === 0 ? (
          <div className="space-y-2 py-6 text-center">
            <p className="text-sm text-muted-foreground">
              Aún no hay planillas generadas en este periodo.
            </p>
            <Link
              to={ROUTE_PATHS.nomina.planillas}
              className="inline-block rounded-sm text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              Ir a Planillas
            </Link>
          </div>
        ) : (
          <ul className="space-y-4">
            {ESTADOS_PLANILLA_ORDEN.map((estado) => {
              const cantidad = porEstado[estado];
              const porcentaje = (cantidad / total) * 100;
              const { label, tone } = ESTADO_PLANILLA_DASHBOARD[estado];

              return (
                <li key={estado} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2 font-medium">
                      <span
                        className={`size-2 rounded-full ${TONE_DOT[tone]}`}
                        aria-hidden="true"
                      />
                      {label}
                    </span>
                    <span className="text-muted-foreground tabular-nums">
                      {cantidad}
                    </span>
                  </div>
                  <div
                    className="h-2 w-full overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-label={`Planillas ${label.toLowerCase()}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(porcentaje)}
                  >
                    <div
                      className={`h-full rounded-full transition-[width] duration-700 ease-out motion-reduce:transition-none ${TONE_DOT[tone]}`}
                      style={{ width: montado ? `${porcentaje}%` : "0%" }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}