import { XIcon } from "lucide-react";

import { FilterSelect } from "@/components/filters/FilterSelect";
import { ACTIVO_FILTER_OPTIONS } from "@/components/filters/filters.config";
import { SearchInput } from "@/components/filters/SearchInput";
import { Button } from "@/components/ui/button";
import type { ColaboradoresNominaFilters } from "../types/colaboradoresNomina.types";

interface ColaboradoresNominaToolbarProps {
  filters: ColaboradoresNominaFilters;
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onActivoChange: (value: string | undefined) => void;
  onClear: () => void;
}

/**
 * Barra de búsqueda y filtro de estado para la lista de colaboradores en nómina
 */
export function ColaboradoresNominaToolbar({
  filters,
  hasActiveFilters,
  onSearchChange,
  onActivoChange,
  onClear,
}: ColaboradoresNominaToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchInput
        className="flex-1 sm:w-auto sm:min-w-72"
        value={filters.search ?? ""}
        onSearch={onSearchChange}
        placeholder="Buscar por nombre o documento"
        ariaLabel="Buscar colaboradores"
      />

      <FilterSelect
        ariaLabel="Filtrar por estado"
        allLabel="Todos los estados"
        options={ACTIVO_FILTER_OPTIONS}
        value={
          filters.activo === undefined ? undefined : String(filters.activo)
        }
        onChange={onActivoChange}
      />

      {hasActiveFilters && (
        <Button variant="ghost" size="lg" onClick={onClear}>
          <XIcon data-icon="inline-start" />
          Limpiar filtros
        </Button>
      )}
    </div>
  );
}
