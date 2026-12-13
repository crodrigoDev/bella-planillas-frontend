import { ArrowLeftIcon, XIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { buildPlanillaPath } from "@/app/routes/path";
import { FilterSelect } from "@/components/filters/FilterSelect";
import { SelectorMes } from "@/components/filters/SelectorMes";
import { ColaboradorSelect } from "@/components/form/ColaboradorSelect";
import { Button } from "@/components/ui/button";
import type { ColaboradorOption } from "@/lib/types/options.types";
import { ESTADO_NOVEDAD_OPTIONS } from "../config/novedades.config";
import type { EstadoNovedad } from "../types/novedades.types";

interface NovedadesGlobalesToolbarProps {
  periodo: string;
  estado?: EstadoNovedad;
  empleadoId?: string;
  empleadoNombre?: string;
  hasActiveFilters: boolean;
  empleados: ColaboradorOption[];
  empleadosLoading: boolean;
  planillaEnlace?: { id: string; nombre: string };
  onPeriodoChange: (periodo: string) => void;
  onEstadoChange: (estado: string | undefined) => void;
  onEmpleadoChange: (value: string | undefined) => void;
  onEmpleadoSearchChange: (search: string) => void;
  onEmpleadoOpenChange: (open: boolean) => void;
  onClearFilters: () => void;
  onVolverATodas: () => void;
}

/**
 * Barra superior de novedades con selector de mes, estado, colaborador y accesos rápidos
 */
export function NovedadesGlobalesToolbar({
  periodo,
  estado,
  empleadoId,
  empleadoNombre,
  hasActiveFilters,
  empleados,
  empleadosLoading,
  planillaEnlace,
  onPeriodoChange,
  onEstadoChange,
  onEmpleadoChange,
  onEmpleadoSearchChange,
  onEmpleadoOpenChange,
  onClearFilters,
  onVolverATodas,
}: NovedadesGlobalesToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <SelectorMes periodo={periodo} onChange={onPeriodoChange} />

      {!empleadoId && (
        <FilterSelect
          ariaLabel="Filtrar por estado"
          allLabel="Todos los estados"
          options={ESTADO_NOVEDAD_OPTIONS}
          value={estado}
          onChange={onEstadoChange}
        />
      )}

      <div className="w-full sm:w-72">
        <ColaboradorSelect
          ariaLabel="Colaborador"
          placeholder="Elige o busca un colaborador"
          value={empleadoId}
          onChange={onEmpleadoChange}
          options={empleados}
          isLoading={empleadosLoading}
          onSearchChange={onEmpleadoSearchChange}
          onOpenChange={onEmpleadoOpenChange}
          selectedLabel={empleadoNombre}
        />
      </div>

      {!empleadoId && hasActiveFilters && (
        <Button variant="ghost" size="lg" onClick={onClearFilters}>
          <XIcon data-icon="inline-start" />
          Limpiar filtros
        </Button>
      )}

      {empleadoId && (
        <Button variant="outline" onClick={onVolverATodas}>
          <ArrowLeftIcon data-icon="inline-start" />
          Volver a todas
        </Button>
      )}

      {planillaEnlace && (
        <Button
          variant="outline"
          render={
            <Link
              to={buildPlanillaPath(planillaEnlace.id)}
              state={{ nombre: planillaEnlace.nombre }}
            />
          }
        >
          Ver planilla
        </Button>
      )}
    </div>
  );
}
