import { Controller, FormProvider, useForm } from "react-hook-form";

import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { SelectorMes } from "@/components/filters/SelectorMes";
import { FormField } from "@/components/form/FormField";
import { ModalFormFooter } from "@/components/form/ModalFormFooter";
import { TextField } from "@/components/form/TextField";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getTodayIsoDate } from "@/lib/date.utils";
import { formatCurrency, toTitleCase } from "@/lib/format.utils";
import { getPeriodoActual } from "@/lib/periodo.utils";
import { useRegistrarDesembolso } from "../hooks/useDesembolsoActions";
import {
  desembolsoResolver,
  type DesembolsoFormDatos,
  type DesembolsoFormValues,
} from "../schemas/desembolso.schema";
import type { AdelantoPendiente } from "../types/desembolsos.types";

interface RegistrarDesembolsoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  adelanto: AdelantoPendiente | null;
}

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
  const mutation = useRegistrarDesembolso();
  const hoy = getTodayIsoDate();

  const methods = useForm<
    DesembolsoFormValues,
    unknown,
    DesembolsoFormDatos
  >({
    resolver: desembolsoResolver,
    defaultValues: {
      fecha: hoy,
      periodo_descuento: getPeriodoActual(),
      referencia: "",
    },
  });

  const onSubmit = (datos: DesembolsoFormDatos) => {
    mutation.mutate(
      {
        solicitud_id: adelanto.id,
        fecha: datos.fecha,
        periodo_descuento: datos.periodo_descuento,
        referencia: datos.referencia,
      },
      { onSuccess: onClose },
    );
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(onSubmit)}
        noValidate
        className="grid gap-4"
      >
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
          max={hoy}
        />

        <FormField
          name="periodo_descuento"
          label="Mes de descuento"
          required
          description="El monto se descontará en la planilla de ese mes, así que debe ser un mes que todavía no se haya validado."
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
                    permitirFuturos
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

        <ErrorAlert
          error={mutation.error}
          title="No se pudo registrar la entrega"
        />

        <ModalFormFooter
          isPending={mutation.isPending}
          submitLabel="Registrar entrega"
          loadingText="Registrando…"
        />
      </form>
    </FormProvider>
  );
}
