import { useFormContext, useWatch } from "react-hook-form";

import { FormField } from "@/components/form/FormField";
import { SelectField } from "@/components/form/SelectField";
import { TextField } from "@/components/form/TextField";
import { Textarea } from "@/components/ui/textarea";
import {
  esModalidadSinFechaFin,
  getModalidadLabel,
  normalizarModalidad,
} from "../config/contratos.config";
import { useModalidadesContrato } from "../hooks/useCatalogos";

interface ContratoCamposProps {
  /** Modalidad guardada previamente en editar o renovar, para avisar si ya no está en el catálogo */
  modalidadGuardada?: string | null;
}

/**
 * Campos de un contrato que se repiten en nuevo, editar y renovar: modalidad,
 * fechas y observación
 *
 * @remarks
 * Debe usarse dentro de un `FormProvider` con los campos `tipo_modalidad`,
 * `fecha_inicio`, `fecha_fin` y `observacion`. La fecha de fin se oculta en
 * modalidades indefinidas.
 */
export function ContratoCampos({ modalidadGuardada }: ContratoCamposProps) {
  const { register, control } = useFormContext();
  const modalidades = useModalidadesContrato();

  const modalidad = useWatch({ control, name: "tipo_modalidad" });
  const modalidadDescription =
    modalidadGuardada && !normalizarModalidad(modalidadGuardada)
      ? `Modalidad registrada: ${getModalidadLabel(modalidades.data, modalidadGuardada)}. Elige la del catálogo.`
      : undefined;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <SelectField
        name="tipo_modalidad"
        label="Modalidad"
        required
        options={modalidades.data}
        placeholder="Selecciona una modalidad"
        isLoading={modalidades.isLoading}
        description={modalidadDescription}
        fieldClassName="col-span-full"
      />
      <TextField
        name="fecha_inicio"
        label="Fecha de inicio"
        required
        type="date"
      />
      {!esModalidadSinFechaFin(modalidad) && (
        <TextField
          name="fecha_fin"
          label="Fecha de fin"
          required={Boolean(modalidad)}
          optional
          type="date"
        />
      )}
      <FormField
        name="observacion"
        label="Observación"
        className="col-span-full"
      >
        {(invalid) => (
          <Textarea
            id="observacion"
            maxLength={500}
            aria-invalid={invalid}
            {...register("observacion", {
              setValueAs: (value: string) => value || undefined,
            })}
          />
        )}
      </FormField>
    </div>
  );
}
