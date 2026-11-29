import { StatusBadge } from "@/components/feedback/StatusBadge";
import { LoadingButton } from "@/components/form/LoadingButton";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatPeriodo } from "@/lib/periodo.utils";
import { useDeclararMes } from "../../hooks/useDeclararMes";
import type { PlanillaResumen } from "../../types/planillas.types";

interface DeclararMesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  periodo: string;
  validadas: readonly PlanillaResumen[];
}

/**
 * Modal para confirmar, seguir el avance y ver el resumen al declarar todas las
 * planillas validadas del mes
 *
 * @remarks
 * Impide cerrarse mientras hay una declaración en curso; para abortar se usa el
 * botón "Detener", que frena el recorrido al terminar la planilla actual.
 */
export function DeclararMesModal({
  open,
  onOpenChange,
  periodo,
  validadas,
}: DeclararMesModalProps) {
  const {
    fase,
    deteniendo,
    progreso,
    resultado,
    ejecutar,
    detener,
    reiniciar,
  } = useDeclararMes(periodo);

  const enCurso = fase === "cargando" || fase === "ejecutando";
  const mes = formatPeriodo(periodo);
  const totalValidadas = validadas.length;

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && enCurso) return;
    if (!nextOpen) {
      reiniciar();
    }
    onOpenChange(nextOpen);
  };

  const handleCerrar = () => {
    if (enCurso) return;
    reiniciar();
    onOpenChange(false);
  };

  const porcentaje =
    progreso.total > 0
      ? Math.min(
          100,
          Math.max(0, Math.round((progreso.actual / progreso.total) * 100)),
        )
      : 0;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent showCloseButton={false} className="sm:max-w-lg">
        {fase === "inactivo" && (
          <>
            <DialogHeader>
              <DialogTitle>Declarar validadas de {mes}</DialogTitle>
              <DialogDescription>
                Se declararán {totalValidadas}{" "}
                {totalValidadas === 1
                  ? "planilla validada"
                  : "planillas validadas"}{" "}
                de {mes}. Después de declararlas ya no se podrán cambiar ni
                recalcular.
              </DialogDescription>
            </DialogHeader>

            <DialogFooter>
              <Button variant="outline" onClick={handleCerrar}>
                Cancelar
              </Button>
              <Button onClick={() => void ejecutar(validadas)}>
                Declarar{" "}
                {totalValidadas === 1
                  ? "1 planilla"
                  : `${totalValidadas} planillas`}
              </Button>
            </DialogFooter>
          </>
        )}

        {enCurso && (
          <>
            <DialogHeader>
              <DialogTitle>Declarando planillas de {mes}</DialogTitle>
              <DialogDescription>
                {`${progreso.actual} de ${progreso.total} · ${progreso.colaborador}`}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-2">
              <div
                role="progressbar"
                aria-label={`Avance de declaración de planillas de ${mes}`}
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
              {deteniendo && (
                <p className="text-xs text-muted-foreground">
                  Se detendrá el recorrido al terminar la planilla en curso…
                </p>
              )}
            </div>

            <DialogFooter>
              <LoadingButton
                variant="outline"
                isLoading={deteniendo}
                loadingText="Deteniendo…"
                onClick={detener}
              >
                Detener
              </LoadingButton>
            </DialogFooter>
          </>
        )}

        {fase === "resumen" && resultado && (
          <>
            <DialogHeader>
              <DialogTitle>Resumen de declaración</DialogTitle>
              <DialogDescription>
                {resultado.detenido
                  ? `Proceso detenido. Se revisaron ${resultado.declaradas.length + resultado.fallidas.length} de ${resultado.total} planillas.`
                  : `Proceso finalizado sobre ${resultado.total} ${resultado.total === 1 ? "planilla" : "planillas"} de ${mes}.`}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <StatusBadge tone="success" withDot>
                  {resultado.declaradas.length}{" "}
                  {resultado.declaradas.length === 1
                    ? "declarada"
                    : "declaradas"}
                </StatusBadge>
                {resultado.fallidas.length > 0 && (
                  <StatusBadge tone="danger" withDot>
                    {resultado.fallidas.length}{" "}
                    {resultado.fallidas.length === 1
                      ? "con error"
                      : "con errores"}
                  </StatusBadge>
                )}
              </div>

              {resultado.fallidas.length > 0 && (
                <div className="max-h-60 overflow-y-auto rounded-lg border bg-muted/30 p-3">
                  <p className="mb-2 text-xs font-medium text-muted-foreground">
                    Planillas que no se pudieron declarar:
                  </p>
                  <ul className="space-y-1.5 text-sm">
                    {resultado.fallidas.map((item) => (
                      <li key={item.id}>
                        <span className="font-medium">{item.nombre}</span> —{" "}
                        <span className="text-muted-foreground">
                          {item.motivo}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button onClick={handleCerrar}>Cerrar</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
