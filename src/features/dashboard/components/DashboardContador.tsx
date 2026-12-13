import { Banknote, Hourglass, ShieldCheck, Wallet } from "lucide-react";

import { buildNovedadesPath, ROUTE_PATHS } from "@/app/routes/path";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { SelectorMes } from "@/components/filters/SelectorMes";
import { PageHeader } from "@/components/page/PageHeader";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EstadoPlanillasCard } from "@/features/dashboard/components/EstadoPlanillasCard";
import { KpiCard } from "@/features/dashboard/components/KpiCard";
import { PlanillasPendientesCard } from "@/features/dashboard/components/PlanillasPendientesCard";
import { useDashboardContador } from "@/features/dashboard/hooks/useDashboardContador";
import { useDashboardFilters } from "@/features/dashboard/hooks/useDashboardFilters";
import {
  buildDeltaMonto,
  calcularIndicadores,
  formatMontoCorto,
} from "@/features/dashboard/utils/dashboardContador.utils";
import { formatCurrency } from "@/lib/format.utils";
import { cn } from "@/lib/utils";

function DashboardContadorSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Cargando dashboard">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardContent className="space-y-5">
              <div className="flex items-center gap-2.5">
                <Skeleton className="size-9 rounded-lg" />
                <Skeleton className="h-4 w-32" />
              </div>
              <Skeleton className="h-9 w-28" />
              <Skeleton className="h-5 w-36 rounded-full" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="border-b">
            <Skeleton className="h-5 w-48" />
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-7 w-full" />
            ))}
          </CardContent>
        </Card>
        <Card className="lg:col-span-5">
          <CardHeader className="border-b">
            <Skeleton className="h-5 w-40" />
          </CardHeader>
          <CardContent className="space-y-3 pt-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/**
 * Resumen de nómina del periodo para el contador
 */
export function DashboardContador() {
  const { periodo, setPeriodo } = useDashboardFilters();
  const { data, isLoading, isPlaceholderData, error, refetch } =
    useDashboardContador(periodo);
  const indicadores = data ? calcularIndicadores(data) : null;
  const mostrarComparacionNeto = Boolean(data?.anterior && data.anterior.total > 0);

  return (
    <section
      aria-labelledby="dashboard-title"
      className="flex flex-col space-y-6 pb-6"
    >
      <PageHeader
        id="dashboard-title"
        title="Dashboard de Nómina"
        description="Resumen de planillas, validaciones y pendientes del periodo"
        action={<SelectorMes periodo={periodo} onChange={setPeriodo} />}
      />

      <ErrorAlert
        error={error}
        title="No se pudo cargar el dashboard de Nómina"
        onRetry={() => refetch()}
      />

      {isLoading && <DashboardContadorSkeleton />}

      {data && indicadores && (
        <div
          aria-busy={isPlaceholderData}
          className={cn(
            "space-y-6 transition-opacity",
            isPlaceholderData && "opacity-60",
          )}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              title="Avance del mes"
              value={`${indicadores.validadas} de ${indicadores.universo}`}
              subtitle={
                indicadores.universo === 0
                  ? "Aún no hay colaboradores con asistencia generada"
                  : data.asistencia
                    ? "Colaboradores con planilla validada o declarada"
                    : "Planillas validadas o declaradas"
              }
              icon={ShieldCheck}
              iconClassName="bg-success-soft text-success-soft-foreground"
              linkTo={ROUTE_PATHS.nomina.planillas}
              linkLabel="Ver planillas"
            />
            <KpiCard
              title="Neto a pagar"
              value={formatMontoCorto(data.actual.neto_total)}
              delta={
                mostrarComparacionNeto && data.anterior
                  ? buildDeltaMonto(
                      data.actual.neto_total - data.anterior.neto_total,
                      data.anterior.periodo,
                    )
                  : undefined
              }
              subtitle={
                indicadores.hayAbiertas
                  ? "Provisional: aún hay planillas abiertas"
                  : undefined
              }
              subtitleTone={indicadores.hayAbiertas ? "warning" : undefined}
              icon={Wallet}
              iconClassName="bg-info-soft text-info-soft-foreground"
              comparacion={
                mostrarComparacionNeto && data.anterior
                  ? {
                      anterior: data.anterior.neto_total,
                      actual: data.actual.neto_total,
                    }
                  : undefined
              }
            />
            <KpiCard
              title="Novedades por resolver"
              value={
                data.novedades_pendientes === null
                  ? "No disponible"
                  : data.novedades_pendientes
              }
              unavailable={data.novedades_pendientes === null}
              subtitle={
                data.novedades_pendientes === null
                  ? "No se pudieron consultar las novedades"
                  : data.novedades_pendientes > 0
                    ? "Bloquean el cálculo de esos colaboradores"
                    : "Bloquean el cálculo si quedan pendientes"
              }
              icon={Hourglass}
              iconClassName="bg-warning-soft text-warning-soft-foreground"
              linkTo={buildNovedadesPath({ periodo })}
              linkLabel="Ir a novedades"
            />
            <KpiCard
              title="Adelantos por pagar"
              value={
                data.adelantos_pendientes === null
                  ? "No disponible"
                  : data.adelantos_pendientes.cantidad
              }
              unavailable={data.adelantos_pendientes === null}
              subtitle={
                data.adelantos_pendientes === null
                  ? "No se pudieron consultar los adelantos"
                  : `Monto total: ${formatCurrency(data.adelantos_pendientes.monto_total)}`
              }
              icon={Banknote}
              iconClassName="bg-primary/10 text-primary"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <EstadoPlanillasCard
                porEstado={data.actual.por_estado}
                total={data.actual.total}
                asistencia={data.asistencia}
              />
            </div>
            <div className="lg:col-span-5">
              <PlanillasPendientesCard
                pendientes={data.pendientes}
                sinPlanillas={data.actual.total === 0}
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
