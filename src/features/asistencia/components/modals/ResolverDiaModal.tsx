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
import { FieldDescription } from "@/components/ui/field";
import { formatDate } from "@/lib/format.utils";
import { zodResolverOptions } from "@/lib/zodMessages.utils";
import {
  COMPENSACION_DESCANSO_OPTIONS,
  EXCEPCION_DESCANSO_OPTIONS,
  RECONOCER_SOBRETIEMPO_OPTIONS,
  RESULTADO_AUSENCIA_OPTIONS,
  TIPO_MARCA_LABELS,
} from "../../config/asistencia.config";
import { useResolverDia } from "../../hooks/useAsistenciaActions";
import {
  ResolverDiaFormSchema,
  toResolverDiaDto,
  type ResolverDiaFormDatos,
} from "../../schemas/asistencia.schema";
import type { DiaAsistencia } from "../../types/asistencia.types";
import {
  getHorasMarcasDia,
  getMarcasRepetidas,
  getOpcionesResolverDia,
} from "../../utils/detalleDiario.utils";
import { MotivoField } from "../MotivoField";

const resolver = zodResolver(ResolverDiaFormSchema, zodResolverOptions);

const AVISO_MARCAS_DESCANSO =
  "Las marcaciones de este día están incompletas o fuera de orden. Corrígelas primero con «Corregir marcaciones».";

type ResolverDiaValues = Parameters<typeof resolver>[0];

interface ResolverDiaModalProps {
  empleadoId: string;
  periodo: string;
  dia: DiaAsistencia | undefined;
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
  dia,
  onClose,
}: ResolverDiaModalProps) {
  return (
    <Dialog open={dia !== undefined} onOpenChange={(open) => !open && onClose()}>
      <DialogContent showCloseButton={false} className="sm:max-w-lg">
        {dia && (
          <ResolverDiaForm
            key={dia.fecha}
            empleadoId={empleadoId}
            periodo={periodo}
            dia={dia}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

interface ResolverDiaFormProps extends ResolverDiaModalProps {
  dia: DiaAsistencia;
}

function ResolverDiaForm({
  empleadoId,
  periodo,
  dia,
  onClose,
}: ResolverDiaFormProps) {
  const mutation = useResolverDia(empleadoId, periodo);
  const { opciones, avisos, marcasCompletas } = getOpcionesResolverDia(dia);

  const methods = useForm<ResolverDiaValues, unknown, ResolverDiaFormDatos>({
    resolver,
    // Los campos del tipo que no se eligió dejan de validarse y de enviarse
    shouldUnregister: true,
    defaultValues: {
      ...getHorasMarcasDia(dia.marcas),
      excepcion: "NO",
      tipo: opciones.length === 1 ? opciones[0].value : undefined,
    },
  });

  const tipo = useWatch({ control: methods.control, name: "tipo" });
  const compensacion = useWatch({ control: methods.control, name: "compensacion" });
  const marcasRepetidas = getMarcasRepetidas(dia.marcas)
    .map(({ tipo, hora }) => `${TIPO_MARCA_LABELS[tipo]} ${hora}`)
    .join(", ");
  const requiereCorregirMarcas = tipo === "TRABAJO_DESCANSO" && !marcasCompletas;
  const descripcionTipo = requiereCorregirMarcas
    ? [...avisos, AVISO_MARCAS_DESCANSO].join(" ")
    : avisos.join(" ");

  const handleSaveDecision = methods.handleSubmit((values) => {
    if (!opciones.some(({ value }) => value === values.tipo)) {
      methods.setError("tipo", {
        type: "manual",
        message: "Elige una de las opciones disponibles para este día.",
      });
      return;
    }

    mutation.mutate(toResolverDiaDto(values, empleadoId, dia.fecha), {
      onSuccess: onClose,
    });
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (methods.getValues("tipo") === "TRABAJO_DESCANSO" && !marcasCompletas) {
      event.preventDefault();
      methods.setError("tipo", { type: "manual", message: AVISO_MARCAS_DESCANSO });
      return;
    }

    void handleSaveDecision(event);
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid gap-4"
      >
        <DialogHeader>
          <DialogTitle>Resolver el día {formatDate(dia.fecha)}</DialogTitle>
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
            options={opciones}
            description={descripcionTipo}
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

          {tipo === "TRABAJO_DESCANSO" && marcasCompletas && (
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
              <FieldDescription className="col-span-full">
                Vienen las marcaciones actuales del día. Cambia solo las que
                estén mal; si dejas una vacía, se quita del día.
              </FieldDescription>
              {marcasRepetidas && (
                <FieldDescription className="col-span-full">
                  Hay marcaciones repetidas: {marcasRepetidas}. Si corresponden
                  a otra marca (por ejemplo, el regreso del almuerzo),
                  escríbelas en su campo; si no, se quitarán del día.
                </FieldDescription>
              )}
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
