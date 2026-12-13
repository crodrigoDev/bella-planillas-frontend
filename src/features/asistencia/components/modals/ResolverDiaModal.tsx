import { FormProvider, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { FormEvent } from "react";

import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { ModalFormFooter } from "@/components/form/ModalFormFooter";
import { SelectField } from "@/components/form/SelectField";
import { TextField } from "@/components/form/TextField";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate } from "@/lib/format.utils";
import { zodResolverOptions } from "@/lib/zodMessages.utils";
import {
  COMPENSACION_DESCANSO_OPTIONS,
  EXCEPCION_DESCANSO_OPTIONS,
  RECONOCER_SOBRETIEMPO_OPTIONS,
  RESULTADO_AUSENCIA_OPTIONS,
  TIPO_DECISION_OPTIONS,
} from "../../config/asistencia.config";
import { useResolverDia } from "../../hooks/useAsistenciaActions";
import {
  ResolverDiaFormSchema,
  toResolverDiaDto,
  type ResolverDiaFormDatos,
} from "../../schemas/asistencia.schema";
import type { MarcaDia } from "../../types/asistencia.types";
import { tieneMarcasDescansoValidas } from "../../utils/detalleDiario.utils";
import { MotivoField } from "../MotivoField";

const resolver = zodResolver(ResolverDiaFormSchema, zodResolverOptions);

const AVISO_MARCAS_DESCANSO =
  "Las marcaciones de este día están incompletas o fuera de orden. Corrígelas primero con «Corregir marcaciones».";

type ResolverDiaValues = Parameters<typeof resolver>[0];

interface ResolverDiaModalProps {
  empleadoId: string;
  periodo: string;
  /** Día que se resuelve (YYYY-MM-DD); null mientras el modal está cerrado */
  fecha: string | null;
  /** Si el día es un descanso o feriado, ofrece corregir las marcas o compensar el trabajo */
  esDescanso: boolean;
  /** Marcaciones registradas en el día que se resuelve */
  marcas: readonly MarcaDia[];
  onClose: () => void;
}

/**
 * Modal para resolver una ausencia, las marcaciones, el sobretiempo
 * o el trabajo en un día de descanso
 *
 * @remarks
 * Cada decisión pide un motivo y la referencia de la evidencia que la
 * respalda. Los campos que no corresponden al tipo elegido se ocultan y no se
 * envían. El formulario está dentro del contenido: al cerrarse se desmonta.
 */
export function ResolverDiaModal({
  empleadoId,
  periodo,
  fecha,
  esDescanso,
  marcas,
  onClose,
}: ResolverDiaModalProps) {
  return (
    <Dialog open={fecha !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent showCloseButton={false} className="sm:max-w-lg">
        {fecha && (
          <ResolverDiaForm
            empleadoId={empleadoId}
            periodo={periodo}
            fecha={fecha}
            esDescanso={esDescanso}
            marcas={marcas}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

interface ResolverDiaFormProps {
  empleadoId: string;
  periodo: string;
  fecha: string;
  esDescanso: boolean;
  marcas: readonly MarcaDia[];
  onClose: () => void;
}

function ResolverDiaForm({
  empleadoId,
  periodo,
  fecha,
  esDescanso,
  marcas,
  onClose,
}: ResolverDiaFormProps) {
  const mutation = useResolverDia(empleadoId, periodo);

  const methods = useForm<ResolverDiaValues, unknown, ResolverDiaFormDatos>({
    resolver,
    // Los campos del tipo que no se eligió dejan de validarse y de enviarse
    shouldUnregister: true,
    defaultValues: { excepcion: "NO" },
  });

  const tipo = useWatch({ control: methods.control, name: "tipo" });
  const compensacion = useWatch({ control: methods.control, name: "compensacion" });
  const marcasValidas = tieneMarcasDescansoValidas(marcas);
  const requiereCorregirMarcas = tipo === "TRABAJO_DESCANSO" && !marcasValidas;
  const tipoOptions = TIPO_DECISION_OPTIONS.filter(({ value }) =>
    esDescanso
      ? value === "MARCACIONES" || value === "TRABAJO_DESCANSO"
      : value !== "TRABAJO_DESCANSO",
  );

  const saveDecision = methods.handleSubmit((values) =>
    mutation.mutate(toResolverDiaDto(values, empleadoId, fecha), {
      onSuccess: onClose,
    }),
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (methods.getValues("tipo") === "TRABAJO_DESCANSO" && !marcasValidas) {
      event.preventDefault();
      methods.setError("tipo", { type: "manual", message: AVISO_MARCAS_DESCANSO });
      return;
    }

    void saveDecision(event);
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid gap-4"
      >
        <DialogHeader>
          <DialogTitle>Resolver el día {formatDate(fecha)}</DialogTitle>
          <DialogDescription>
            Deja constancia de qué pasó ese día. Al guardar, el resumen del mes
            se actualiza.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            name="tipo"
            label="Qué se resuelve"
            required
            options={tipoOptions}
            description={requiereCorregirMarcas ? AVISO_MARCAS_DESCANSO : undefined}
            placeholder="Selecciona una opción"
            fieldClassName="col-span-full"
          />

          {tipo === "AUSENCIA" && (
            <SelectField
              name="resultado"
              label="Resultado de la ausencia"
              required
              options={RESULTADO_AUSENCIA_OPTIONS}
              placeholder="Selecciona un resultado"
              fieldClassName="col-span-full"
            />
          )}

          {tipo === "SOBRETIEMPO" && (
            <SelectField
              name="reconocer"
              label="Sobretiempo"
              required
              options={RECONOCER_SOBRETIEMPO_OPTIONS}
              placeholder="Selecciona una opción"
              fieldClassName="col-span-full"
            />
          )}

          {tipo === "TRABAJO_DESCANSO" && marcasValidas && (
            <>
              <SelectField
                name="compensacion"
                label="Cómo se compensa"
                required
                options={COMPENSACION_DESCANSO_OPTIONS}
                description="Si se paga, se reconoce lo trabajado con sobretasa y las horas que pasen la jornada cuentan como horas extra."
                fieldClassName="col-span-full"
              />
              {compensacion === "PAGO" && (
                <SelectField
                  name="excepcion"
                  label="¿Está exceptuado del pago adicional?"
                  options={EXCEPCION_DESCANSO_OPTIONS}
                  fieldClassName="col-span-full"
                />
              )}
            </>
          )}

          {tipo === "MARCACIONES" && (
            <>
              <TextField
                name="hora_entrada"
                label="Entrada"
                optional
                type="time"
              />
              <TextField
                name="hora_salida_almuerzo"
                label="Salida a almorzar"
                optional
                type="time"
              />
              <TextField
                name="hora_entrada_almuerzo"
                label="Regreso de almorzar"
                optional
                type="time"
              />
              <TextField
                name="hora_salida"
                label="Salida"
                optional
                type="time"
              />
            </>
          )}

          <TextField
            name="referencia_evidencia"
            label="Evidencia"
            required
            placeholder="Ej. Memorándum 123, certificado médico"
            fieldClassName="col-span-full"
          />
          <MotivoField placeholder="Por qué se toma esta decisión" />
        </div>

        <ErrorAlert error={mutation.error} />

        <ModalFormFooter
          isPending={mutation.isPending}
          disabled={requiereCorregirMarcas}
          submitLabel="Resolver"
        />
      </form>
    </FormProvider>
  );
}
