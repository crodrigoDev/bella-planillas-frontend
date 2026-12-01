import { Hourglass, Receipt, ShieldCheck, Wallet } from "lucide-react";

import { ROUTE_PATHS } from "@/app/routes/path";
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
import { buildKpiDelta } from "@/features/dashboard/utils/dashboard.utils";
import {
  buildDeltaMonto,
  calcularIndicadores,
  formatMontoCorto,
} from "@/features/dashboard/utils/dashboardContador.utils";
import { cn } from "@/lib/utils";

const PERIODO_MINIMO = "1992-01";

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
export default function DashboardContador() {
  const { periodo, setPeriodo } = useDashboardFilters();
  const { data, isLoading, isPlaceholderData, error, refetch } =
    useDashboardContador(periodo);
  const indicadores = data ? calcularIndicadores(data) : null;

  return (
    <section
      aria-labelledby="dashboard-title"
      className="flex flex-col space-y-6 pb-6"
    >
      <PageHeader
        id="dashboard-title"
        title="Dashboard de Nómina"
        description="Resumen de planillas y validaciones del periodo"
        action={
          <SelectorMes
            periodo={periodo}
            onChange={setPeriodo}
            periodoMinimo={PERIODO_MINIMO}
          />
        }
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
              title="Planillas del periodo"
              value={data.actual.total}
              delta={buildKpiDelta(
                data.actual.total - data.anterior.total,
                data.anterior.periodo,
                { positivoEsBueno: true },
              )}
              icon={Receipt}
              iconClassName="bg-primary/10 text-primary"
              comparacion={{
                anterior: data.anterior.total,
                actual: data.actual.total,
              }}
              linkTo={ROUTE_PATHS.nomina.planillas}
              linkLabel="Ver planillas"
            />
            <KpiCard
              title="Neto a pagar"
              value={formatMontoCorto(data.actual.neto_total)}
              delta={buildDeltaMonto(
                data.actual.neto_total - data.anterior.neto_total,
                data.anterior.periodo,
              )}
              icon={Wallet}
              iconClassName="bg-info-soft text-info-soft-foreground"
              comparacion={{
                anterior: data.anterior.neto_total,
                actual: data.actual.neto_total,
              }}
            />
            <KpiCard
              title="Pendientes de validar"
              value={indicadores.pendientes}
              delta={buildKpiDelta(
                indicadores.pendientes - indicadores.pendientesAnterior,
                data.anterior.periodo,
                { positivoEsBueno: false },
              )}
              icon={Hourglass}
              iconClassName="bg-warning-soft text-warning-soft-foreground"
              comparacion={{
                anterior: indicadores.pendientesAnterior,
                actual: indicadores.pendientes,
              }}
            />
            <KpiCard
              title="Validadas o declaradas"
              value={indicadores.cerradas}
              delta={buildKpiDelta(
                indicadores.cerradas - indicadores.cerradasAnterior,
                data.anterior.periodo,
                { positivoEsBueno: true },
              )}
              icon={ShieldCheck}
              iconClassName="bg-success-soft text-success-soft-foreground"
              comparacion={{
                anterior: indicadores.cerradasAnterior,
                actual: indicadores.cerradas,
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <EstadoPlanillasCard
                porEstado={data.actual.por_estado}
                total={data.actual.total}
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