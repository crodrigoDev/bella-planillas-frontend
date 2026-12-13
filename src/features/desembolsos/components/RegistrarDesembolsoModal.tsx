import { TriangleAlertIcon } from "lucide-react";
import { Controller, FormProvider } from "react-hook-form";

import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { TONE_BADGE } from "@/components/feedback/statusTone.config";
import { SelectorMes } from "@/components/filters/SelectorMes";
import { FormField } from "@/components/form/FormField";
import { ModalFormFooter } from "@/components/form/ModalFormFooter";
import { TextField } from "@/components/form/TextField";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCurrency, toTitleCase } from "@/lib/format.utils";
import {
  MESES_MAXIMOS_DESCUENTO,
  MESES_PREVIOS_DESCUENTO,
} from "../config/desembolsos.config";
import { useRegistrarDesembolsoForm } from "../hooks/useRegistrarDesembolsoForm";
import type { AdelantoPendiente } from "../types/desembolsos.types";
import {
  getTextoMeses,
  getTextoMesesPrevios,
} from "../utils/desembolsos.utils";

interface RegistrarDesembolsoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  adelanto: AdelantoPendiente | null;
}

const DESCRIPCION_MES_DESCUENTO = `Desde ${getTextoMesesPrevios(MESES_PREVIOS_DESCUENTO)} a la entrega hasta ${getTextoMeses(MESES_MAXIMOS_DESCUENTO)} después. Se descontará en la planilla de ese mes, que debe seguir abierta.`;

/**
 * Modal para registrar la entrega de un adelanto de sueldo aprobado
 *
 * @remarks
 * El formulario vive dentro del contenido y se remonta con el identificador del
 * adelanto para descartar errores o valores de un intento anterior.
 */
export function RegistrarDesembolsoModal({
  open,
  onOpenChange,
  adelanto,
}: RegistrarDesembolsoModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="sm:max-w-lg">
        {adelanto && (
          <RegistrarDesembolsoForm
            key={adelanto.id}
            adelanto={adelanto}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

interface RegistrarDesembolsoFormProps {
  adelanto: AdelantoPendiente;
  onClose: () => void;
}

function RegistrarDesembolsoForm({
  adelanto,
  onClose,
}: RegistrarDesembolsoFormProps) {
  const {
    methods,
    handleSubmit,
    hoy,
    fechaMinima,
    periodoMinimo,
    periodoMaximo,
    isPending,
    error,
  } = useRegistrarDesembolsoForm({ adelanto, onClose });

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit} noValidate className="grid gap-4">
        <DialogHeader>
          <DialogTitle>Registrar entrega de adelanto</DialogTitle>
          <DialogDescription>
            Indica la fecha en que se entregó el dinero, la referencia del pago
            y el mes en que se descontará.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-1 rounded-lg border bg-muted/40 p-3 text-sm">
          <div className="flex items-center justify-between gap-2 font-medium">
            <span>{toTitleCase(adelanto.colaborador)}</span>
            <span className="tabular-nums">
              {formatCurrency(Number(adelanto.monto))}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {adelanto.codigo} · Doc. {adelanto.nro_documento}
          </p>
        </div>

        <TextField
          name="fecha"
          label="Fecha de entrega"
          required
          type="date"
          min={fechaMinima || undefined}
          max={hoy}
        />

        <FormField
          name="periodo_descuento"
          label="Mes de descuento"
          required
          description={DESCRIPCION_MES_DESCUENTO}
        >
          {() => (
            <Controller
              name="periodo_descuento"
              control={methods.control}
              render={({ field }) => (
                <div className="pt-1">
                  <SelectorMes
                    periodo={field.value}
                    onChange={field.onChange}
                    periodoMinimo={periodoMinimo}
                    periodoMaximo={periodoMaximo}
                  />
                </div>
              )}
            />
          )}
        </FormField>

        <TextField
          name="referencia"
          label="Referencia"
          required
          maxLength={200}
          placeholder="Ej. N.° de operación o comprobante"
          description="Entre 5 y 200 caracteres."
        />

        <Alert className={TONE_BADGE.warning}>
          <TriangleAlertIcon aria-hidden />
          <AlertDescription className="text-warning-soft-foreground">
            Revisa la fecha y el mes antes de registrar: la entrega no se puede
            corregir ni anular después.
          </AlertDescription>
        </Alert>

        <ErrorAlert
          error={error}
          title="No se pudo registrar la entrega"
        />

        <ModalFormFooter
          isPending={isPending}
          submitLabel="Registrar entrega"
          loadingText="Registrando…"
        />
      </form>
    </FormProvider>
  );
}
