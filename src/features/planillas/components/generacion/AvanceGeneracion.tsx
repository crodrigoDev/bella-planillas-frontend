import { useState, type ReactNode } from "react";
import { isAxiosError } from "axios";
import { ChevronDownIcon, ChevronUpIcon, XIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { buildNovedadesPath } from "@/app/routes/path";

import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { StatusBadge } from "@/components/feedback/StatusBadge";
import {
  TONE_BADGE,
  type StatusTone,
} from "@/components/feedback/statusTone.config";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPeriodo } from "@/lib/periodo.utils";
import { cn } from "@/lib/utils";
import { useEmpleadosMapa } from "../../hooks/useEmpleadosOpciones";
import { useTrabajoPlanillas } from "../../hooks/useGenerarPlanillas";
import type {
  ColaboradorObservacion,
  ErrorGeneracion,
  EstadoResultadoGeneracion,
  ObservacionAgrupada,
} from "../../types/planillas.types";
import {
  agruparObservaciones,
  esEstadoTrabajoFinal,
  getAvance,
} from "../../utils/planillas.utils";

interface AvanceGeneracionProps {
  trabajoId: string;
  periodo: string;
  onCerrar: () => void;
  enlazarNovedades?: boolean;
}

const RESULTADO_ESTADO: Record<
  EstadoResultadoGeneracion,
  { label: string; tone: StatusTone }
> = {
  COMPLETADO: { label: "Completado", tone: "success" },
  PARCIAL: { label: "Completado con observaciones", tone: "warning" },
  FALLIDO: { label: "Sin planillas generadas", tone: "danger" },
};

function CerrarAvisoButton({ onCerrar }: { onCerrar: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label="Cerrar aviso"
      onClick={onCerrar}
    >
      <XIcon />
    </Button>
  );
}

interface AvisoCardProps {
  title: string;
  tone?: StatusTone;
  badge?: { label: string; tone: StatusTone };
  subtitle?: ReactNode;
  onCerrar: () => void;
  children?: ReactNode;
}

function AvisoCard({
  title,
  tone,
  badge,
  subtitle,
  onCerrar,
  children,
}: AvisoCardProps) {
  return (
    <Card
      size="sm"
      className={cn("shrink-0", tone && ["border", TONE_BADGE[tone]])}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>{title}</CardTitle>
            {badge && (
              <StatusBadge tone={badge.tone} withDot>
                {badge.label}
              </StatusBadge>
            )}
          </div>
          {subtitle}
        </div>
        <CerrarAvisoButton onCerrar={onCerrar} />
      </CardHeader>
      {children && <CardContent>{children}</CardContent>}
    </Card>
  );
}

interface EnlaceNovedadesProps {
  periodo: string;
  empleadoId: string;
  nombre: string | undefined;
}

function EnlaceNovedades({
  periodo,
  empleadoId,
  nombre,
}: EnlaceNovedadesProps) {
  return (
    <Link
      to={buildNovedadesPath({
        periodo,
        empleadoId,
        empleado: nombre,
      })}
      className="font-medium text-primary underline-offset-4 hover:underline"
    >
      Ver novedades
    </Link>
  );
}

/** Formatea la lista de nombres de un grupo agrupando al final los no identificados */
const formatNombresGrupo = (
  colaboradores: readonly ColaboradorObservacion[],
  nombresPorId: ReadonlyMap<string, string>,
): string => {
  const nombres: string[] = [];
  let sinNombre = 0;

  for (const colaborador of colaboradores) {
    const nombre = nombresPorId.get(colaborador.empleadoId);
    if (nombre) {
      nombres.push(nombre);
    } else {
      sinNombre += 1;
    }
  }

  if (sinNombre === 0) {
    return nombres.join(", ");
  }

  const textoSinNombre =
    sinNombre === 1
      ? "1 colaborador no identificado"
      : `${sinNombre} colaboradores no identificados`;

  return nombres.length > 0
    ? `${nombres.join(", ")} y ${textoSinNombre}`
    : textoSinNombre;
};

interface ObservacionGrupoProps {
  grupo: ObservacionAgrupada;
  periodo: string;
  enlazarNovedades: boolean;
  nombresPorId: ReadonlyMap<string, string>;
  cargandoNombres: boolean;
}

function ObservacionGrupo({
  grupo,
  periodo,
  enlazarNovedades,
  nombresPorId,
  cargandoNombres,
}: ObservacionGrupoProps) {
  if (grupo.colaboradores.length === 1) {
    const [colaborador] = grupo.colaboradores;
    const nombre = nombresPorId.get(colaborador.empleadoId);
    const conEnlace =
      !cargandoNombres && enlazarNovedades && colaborador.requiereNovedades;

    return (
      <li>
        {cargandoNombres ? (
          <Skeleton className="inline-block h-4 w-48 align-middle" />
        ) : (
          <span className="font-medium">
            {nombre ?? "Colaborador no identificado"}
          </span>
        )}{" "}
        — {grupo.motivo}
        {conEnlace && (
          <>
            {" "}
            <EnlaceNovedades
              periodo={periodo}
              empleadoId={colaborador.empleadoId}
              nombre={nombre}
            />
          </>
        )}
      </li>
    );
  }

  const conEnlaces =
    enlazarNovedades &&
    grupo.colaboradores.some((colaborador) => colaborador.requiereNovedades);

  return (
    <li className="space-y-1">
      <p>
        <span className="font-medium">{grupo.motivo}</span>{" "}
        <span className="text-muted-foreground">
          ({grupo.colaboradores.length} colaboradores)
        </span>
      </p>

      {cargandoNombres ? (
        <Skeleton className="h-4 w-48" />
      ) : conEnlaces ? (
        <ul className="list-disc space-y-0.5 pl-5 text-muted-foreground">
          {grupo.colaboradores.map((colaborador, index) => {
            const nombre = nombresPorId.get(colaborador.empleadoId);
            const conEnlace = enlazarNovedades && colaborador.requiereNovedades;

            return (
              <li key={`${colaborador.empleadoId}-${index}`}>
                <span className="font-medium text-foreground">
                  {nombre ?? "Colaborador no identificado"}
                </span>
                {conEnlace && (
                  <>
                    {" — "}
                    <EnlaceNovedades
                      periodo={periodo}
                      empleadoId={colaborador.empleadoId}
                      nombre={nombre}
                    />
                  </>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-muted-foreground">
          {formatNombresGrupo(grupo.colaboradores, nombresPorId)}
        </p>
      )}
    </li>
  );
}

interface ObservacionesGeneracionProps {
  periodo: string;
  errores: ErrorGeneracion[];
  erroresTruncados: boolean;
  enlazarNovedades: boolean;
}

function ObservacionesGeneracion({
  periodo,
  errores,
  erroresTruncados,
  enlazarNovedades,
}: ObservacionesGeneracionProps) {
  const [abiertas, setAbiertas] = useState(false);
  const { nombresPorId, isLoading: cargandoNombres } = useEmpleadosMapa();
  const grupos = agruparObservaciones(errores);

  return (
    <Collapsible
      open={abiertas}
      onOpenChange={setAbiertas}
      className="space-y-2"
    >
      <CollapsibleTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="bg-background"
          />
        }
      >
        {abiertas
          ? "Ocultar observaciones"
          : `Ver observaciones (${errores.length})`}
        {abiertas ? (
          <ChevronUpIcon data-icon="inline-end" />
        ) : (
          <ChevronDownIcon data-icon="inline-end" />
        )}
      </CollapsibleTrigger>

      <CollapsibleContent
        tabIndex={0}
        aria-label="Observaciones del cálculo"
        className="max-h-64 overflow-y-auto rounded-lg border bg-background p-3 text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ul className="space-y-2 text-sm">
          {grupos.map((grupo) => (
            <ObservacionGrupo
              key={grupo.motivo}
              grupo={grupo}
              periodo={periodo}
              enlazarNovedades={enlazarNovedades}
              nombresPorId={nombresPorId}
              cargandoNombres={cargandoNombres}
            />
          ))}
        </ul>
        {erroresTruncados && (
          <p className="mt-2 text-xs text-muted-foreground">
            Se muestran solo las primeras observaciones.
          </p>
        )}
      </CollapsibleContent>
    </Collapsible>
  );
}

/**
 * Tarjeta que muestra el avance y resultado del cálculo de planillas del mes
 */
export function AvanceGeneracion({
  trabajoId,
  periodo,
  onCerrar,
  enlazarNovedades = true,
}: AvanceGeneracionProps) {
  const {
    data: trabajo,
    error,
    isLoading,
    refetch,
  } = useTrabajoPlanillas(trabajoId);

  const mes = formatPeriodo(periodo);
  const noEncontrado = isAxiosError(error) && error.response?.status === 404;

  if (isLoading) {
    return (
      <Card size="sm" className="shrink-0">
        <CardContent className="space-y-2 py-1">
          <Skeleton className="h-5 w-56" />
          <Skeleton className="h-2 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!trabajo) {
    return (
      <AvisoCard
        title={
          noEncontrado
            ? "Ya no se puede consultar este cálculo."
            : "No se pudo consultar el cálculo"
        }
        tone="danger"
        subtitle={
          !noEncontrado ? (
            <ErrorAlert error={error} onRetry={() => refetch()} />
          ) : undefined
        }
        onCerrar={onCerrar}
      />
    );
  }

  const errorPasajero = Boolean(error) && !noEncontrado;
  const terminado = esEstadoTrabajoFinal(trabajo.estado);

  const renderTarjeta = () => {
    if (trabajo.estado === "failed") {
      return (
        <AvisoCard
          title={`Cálculo de planillas de ${mes}`}
          tone="danger"
          subtitle={
            <p className="text-sm">
              No se pudo completar el cálculo. Inténtalo de nuevo.
            </p>
          }
          onCerrar={onCerrar}
        />
      );
    }

    if (!terminado) {
      const { total, procesados, correctos, fallidos } = getAvance(
        trabajo.progreso,
      );
      const porcentaje =
        total > 0
          ? Math.min(100, Math.max(0, Math.round((procesados / total) * 100)))
          : 0;

      return (
        <AvisoCard
          title={`Calculando planillas de ${mes}…`}
          subtitle={
            <p className="text-xs text-muted-foreground">
              {total > 0
                ? `${procesados} de ${total} procesadas · ${correctos} correctas · ${fallidos} con observaciones`
                : "Preparando el cálculo del mes…"}
            </p>
          }
          onCerrar={onCerrar}
        >
          <div
            role="progressbar"
            aria-label={`Avance del cálculo de planillas de ${mes}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={porcentaje}
            className="h-2 w-full overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${porcentaje}%` }}
            />
          </div>
        </AvisoCard>
      );
    }

    const resultado = trabajo.resultado;

    if (!resultado) {
      return (
        <AvisoCard
          title={`Cálculo de planillas de ${mes} finalizado`}
          onCerrar={onCerrar}
        />
      );
    }

    const estadoVisual = RESULTADO_ESTADO[resultado.estado];

    return (
      <AvisoCard
        title={`Cálculo de planillas de ${mes}`}
        tone={estadoVisual.tone}
        badge={estadoVisual}
        subtitle={
          <p className="text-sm">
            {resultado.correctos} planillas generadas, {resultado.fallidos} con
            observaciones
          </p>
        }
        onCerrar={onCerrar}
      >
        {resultado.errores.length > 0 && (
          <ObservacionesGeneracion
            periodo={periodo}
            errores={resultado.errores}
            erroresTruncados={resultado.errores_truncados}
            enlazarNovedades={enlazarNovedades}
          />
        )}
      </AvisoCard>
    );
  };

  if (!errorPasajero) return renderTarjeta();

  return (
    <div className="shrink-0 space-y-1.5">
      <p role="status" className="text-xs text-muted-foreground">
        No pudimos actualizar el avance; seguimos intentando.
      </p>
      {renderTarjeta()}
    </div>
  );
}
