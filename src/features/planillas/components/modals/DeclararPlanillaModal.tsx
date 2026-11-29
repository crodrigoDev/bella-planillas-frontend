import { useEffect, useRef } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { FormProvider, useForm } from "react-hook-form";
import { z } from "zod";

import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { FormField } from "@/components/form/FormField";
import { ModalFormFooter } from "@/components/form/ModalFormFooter";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/lib/api/apiError.utils";
import { formatPeriodo } from "@/lib/periodo.utils";
import { zodResolverOptions } from "@/lib/zodMessages.utils";
import { planillasKey } from "../../hooks/usePlanillas";
import { useDeclararPlanilla } from "../../hooks/usePlanillaActions";

const DeclararPlanillaSchema = z.object({
  motivo: z
    .string()
    .trim()
    .refine(
      (valor) => valor === "" || valor.length >= 5,
      "El comentario debe tener al menos 5 caracteres",
    )
    .refine(
      (valor) => valor.length <= 1000,
      "El comentario no puede superar los 1000 caracteres",
    ),
});

const resolver = zodResolver(DeclararPlanillaSchema, zodResolverOptions);

type DeclararValues = Parameters<typeof resolver>[0];
type DeclararDatos = z.output<typeof DeclararPlanillaSchema>;

const getSugerenciaDeclaracion = (
  mensajeError: string | null,
): string | null => {
  if (!mensajeError) return null;

  if (mensajeError.includes("cambió desde que fue consultada")) {
    return "Otra persona actualizó esta planilla. Cierra esta ventana para ver los datos actuales.";
  }

  return null;
};

interface DeclararPlanillaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  planillaId: string;
  /** Versión actual consultada en el detalle */
  version: number;
  nombre: string;
  periodo: string;
}

/**
 * Modal para declarar de forma definitiva una planilla validada
 *
 * @remarks
 * El formulario vive dentro del contenido y se descarta al cerrar para limpiar
 * los mensajes de intentos anteriores.
 */
export function DeclararPlanillaModal({
  open,
  onOpenChange,
  planillaId,
  version,
  nombre,
  periodo,
}: DeclararPlanillaModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false}>
        <DeclararPlanillaForm
          planillaId={planillaId}
          version={version}
          nombre={nombre}
          periodo={periodo}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

interface DeclararPlanillaFormProps {
  planillaId: string;
  version: number;
  nombre: string;
  periodo: string;
  onClose: () => void;
}

function DeclararPlanillaForm({
  planillaId,
  version,
  nombre,
  periodo,
  onClose,
}: DeclararPlanillaFormProps) {
  const queryClient = useQueryClient();
  const mutation = useDeclararPlanilla(planillaId);
  const refrescarAlCerrarRef = useRef(false);

  const methods = useForm<DeclararValues, unknown, DeclararDatos>({
    resolver,
    defaultValues: { motivo: "" },
  });

  const esConflicto =
    isAxiosError(mutation.error) && mutation.error.response?.status === 409;

  useEffect(() => {
    if (esConflicto) {
      refrescarAlCerrarRef.current = true;
    }
  }, [esConflicto]);

  useEffect(
    () => () => {
      if (refrescarAlCerrarRef.current) {
        void queryClient.invalidateQueries({
          queryKey: planillasKey.detail(planillaId),
        });
      }
    },
    [queryClient, planillaId],
  );

  const mensajeError = mutation.error
    ? getApiErrorMessage(mutation.error)
    : null;
  const sugerencia = getSugerenciaDeclaracion(mensajeError);

  const onSubmit = (datos: DeclararDatos) =>
    mutation.mutate(
      {
        version,
        motivo: datos.motivo || undefined,
      },
      { onSuccess: onClose },
    );

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(onSubmit)}
        noValidate
        className="grid gap-4"
      >
        <DialogHeader>
          <DialogTitle>Declarar planilla</DialogTitle>
          <DialogDescription>
            Vas a declarar la planilla de {nombre} de {formatPeriodo(periodo)}.
            Después de declararla ya no se podrá cambiar ni recalcular.
          </DialogDescription>
        </DialogHeader>

        <FormField
          name="motivo"
          label="Observación (opcional)"
          description="Si escribes una observación, debe tener entre 5 y 1000 caracteres."
        >
          {(invalid) => (
            <Textarea
              id="motivo"
              maxLength={1000}
              placeholder="Agrega una observación sobre la declaración si lo necesitas"
              aria-invalid={invalid}
              {...methods.register("motivo")}
            />
          )}
        </FormField>

        <ErrorAlert
          error={mutation.error}
          title="No se pudo declarar la planilla"
        >
          {sugerencia && <span className="mt-1 block">{sugerencia}</span>}
        </ErrorAlert>

        <ModalFormFooter
          isPending={mutation.isPending}
          submitLabel="Declarar planilla"
          loadingText="Declarando…"
        />
      </form>
    </FormProvider>
  );
}
