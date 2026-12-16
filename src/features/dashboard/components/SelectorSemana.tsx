import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatRangoSemana, getFechasSemana, sumarSemanas } from "../utils/dashboard.utils";

interface SelectorSemanaProps {
  semana: string;
  semanaMinima: string;
  semanaInicial: string;
  esMesActual: boolean;
  isLoading: boolean;
  onChange: (semana: string | undefined) => void;
}

/** Permite recorrer las semanas del mes y volver a la semana inicial */
export function SelectorSemana({
  semana,
  semanaMinima,
  semanaInicial,
  esMesActual,
  isLoading,
  onChange,
}: SelectorSemanaProps) {
  const fechas = getFechasSemana(semana);
  const esSemanaInicial = semana === semanaInicial;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Semana anterior"
          disabled={isLoading || semana <= semanaMinima}
          onClick={() => onChange(sumarSemanas(semana, -1))}
        >
          <ChevronLeftIcon />
        </Button>
        <p aria-live="polite" className="min-w-32 px-2 text-center text-sm font-semibold">
          {formatRangoSemana(semana, fechas[6])}
        </p>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Semana siguiente"
          disabled={isLoading || semana >= semanaInicial}
          onClick={() => {
            const siguiente = sumarSemanas(semana, 1);
            onChange(siguiente === semanaInicial ? undefined : siguiente);
          }}
        >
          <ChevronRightIcon />
        </Button>
      </div>
      {!esSemanaInicial && (
        <Button
          type="button"
          variant="link"
          size="xs"
          onClick={() => onChange(undefined)}
        >
          {esMesActual ? "Volver a esta semana" : "Volver a la última semana"}
        </Button>
      )}
    </div>
  );
}
