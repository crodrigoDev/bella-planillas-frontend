import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  formatPeriodo,
  getPeriodoActual,
  shiftPeriodo,
} from "@/lib/periodo.utils";

interface SelectorMesProps {
  /** Mes mostrado como YYYY-MM */
  periodo: string;
  onChange: (periodo: string) => void;
  /** Primer mes que se puede ver (YYYY-MM); antes del ingreso no hay datos */
  periodoMinimo?: string;
  /** Último mes que se puede elegir (YYYY-MM); si se indica, prevalece sobre `permitirFuturos` */
  periodoMaximo?: string;
  /** Permite elegir meses posteriores al mes actual */
  permitirFuturos?: boolean;
}

/**
 * Selector de mes con flechas para ir al anterior y al siguiente
 *
 * @remarks
 * Por defecto no deja pasar del mes actual ni ir antes de `periodoMinimo` si se indica.
 * Si se pasa `periodoMaximo`, ese tope reemplaza al límite del mes actual.
 */
export function SelectorMes({
  periodo,
  onChange,
  periodoMinimo,
  periodoMaximo,
  permitirFuturos = false,
}: SelectorMesProps) {
  const bloqueadoSiguiente =
    periodoMaximo !== undefined
      ? periodo >= periodoMaximo
      : !permitirFuturos && periodo >= getPeriodoActual();
  const esPrimerMes = periodoMinimo !== undefined && periodo <= periodoMinimo;

  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Mes anterior"
        disabled={esPrimerMes}
        onClick={() => onChange(shiftPeriodo(periodo, -1))}
      >
        <ChevronLeftIcon />
      </Button>

      <p
        aria-live="polite"
        className="min-w-40 px-2 text-center text-base font-semibold first-letter:uppercase"
      >
        {formatPeriodo(periodo)}
      </p>

      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="Mes siguiente"
        disabled={bloqueadoSiguiente}
        onClick={() => onChange(shiftPeriodo(periodo, 1))}
      >
        <ChevronRightIcon />
      </Button>
    </div>
  );
}
