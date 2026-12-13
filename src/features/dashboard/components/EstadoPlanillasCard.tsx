import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { ROUTE_PATHS } from "@/app/routes/path";
import { TONE_DOT, TONE_TEXT } from "@/components/feedback/statusTone.config";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  EstadoPlanillaDashboard,
  ResumenAsistenciaMes,
} from "../types/dashboardContador.types";
import {
  ESTADO_PLANILLA_DASHBOARD,
  ESTADOS_PLANILLA_ORDEN,
} from "../utils/dashboardContador.utils";

interface EstadoPlanillasCardProps {
  porEstado: Record<EstadoPlanillaDashboard, number>;
  total: number;
  asistencia: ResumenAsistenciaMes | null;
}

/**
 * Muestra cuántas planillas del mes hay en cada estado, las pendientes de generar y el cierre de asistencia
 */
export function EstadoPlanillasCard({
  porEstado,
  total,
  asistencia,
}: EstadoPlanillasCardProps) {
  // Las barras parten en 0 y crecen al montar la tarjeta
  const [montado, setMontado] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMontado(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const sinGenerar = asistencia
    ? Math.max(0, asistencia.aprobados - total)
    : 0;
  const totalBase = total + sinGenerar;


  const barras = [
    ...ESTADOS_PLANILLA_ORDEN.map((estado) => ({
      key: estado,
      cantidad: porEstado[estado],
      ...ESTADO_PLANILLA_DASHBOARD[estado],
    })),
    ...(sinGenerar > 0
      ? [
          {
            key: "SIN_GENERAR",
            cantidad: sinGenerar,
            label: "Sin generar",
            tone: "warning" as const,
          },
        ]
      : []),
  ];

  return (
    <Card className="h-full justify-between">
      <CardHeader className="border-b">
        <div className="flex items-center justify-between gap-3">
          <CardTitle className="text-base">Estado de las planillas</CardTitle>
          {totalBase > 0 && (
            <span className="text-xs text-muted-foreground tabular-nums">
              {totalBase} en total
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 pt-4">
        {total === 0 ? (
          <div className="space-y-2 py-6 text-center">
            <p className="text-sm text-muted-foreground">
              Aún no hay planillas generadas en este periodo.
            </p>
            {sinGenerar > 0 && (
              <p className={`text-xs font-medium ${TONE_TEXT.warning}`}>
                {sinGenerar}{" "}
                {sinGenerar === 1
                  ? "colaborador pendiente de generar."
                  : "colaboradores pendientes de generar."}
              </p>
            )}
            <Link
              to={ROUTE_PATHS.nomina.planillas}
              className="inline-block rounded-sm text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              Ir a Planillas
            </Link>
          </div>
        ) : (
          <ul className="space-y-4">
            {barras.map(({ key, cantidad, label, tone }) => {
              const porcentaje =
                totalBase > 0 ? (cantidad / totalBase) * 100 : 0;

              return (
                <li key={key} className="space-y-1.5">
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
      <CardFooter className="bg-transparent py-3 text-xs text-muted-foreground">
        {!asistencia
          ? "Asistencia del mes: no disponible"
          : asistencia.total === 0
            ? "La asistencia del mes aún no se ha generado"
            : `Asistencia del mes: ${asistencia.aprobados} de ${asistencia.total} aprobados`}
      </CardFooter>
    </Card>
  );
}
