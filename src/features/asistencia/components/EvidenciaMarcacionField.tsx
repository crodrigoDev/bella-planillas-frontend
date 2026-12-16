import { useId } from "react";
import { useController, useFormContext } from "react-hook-form";

import { FileDropzone } from "@/components/form/FileDropzone";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { formatBytes } from "@/lib/archivo.utils";
import { EVIDENCIA_MARCACION } from "../config/asistencia.config";

const accept = Array.from(EVIDENCIA_MARCACION.formatos.values()).flat().join(",");
const limite = formatBytes(EVIDENCIA_MARCACION.maxBytes);

export function EvidenciaMarcacionField({ disabled }: { disabled: boolean }) {
  const id = useId();
  const { trigger } = useFormContext<{ evidencia?: File[] }>();
  const { field, fieldState } = useController<
    { evidencia?: File[] },
    "evidencia"
  >({ name: "evidencia" });
  const archivos = field.value ?? [];
  const archivo = archivos.length === 1 ? archivos[0] : null;
  const handleFiles = (files: File[]) => {
    field.onChange(files);
    void trigger("evidencia");
  };

  return (
    <Field className="col-span-full">
      <FieldLabel htmlFor={id}>Adjuntar sustento (opcional)</FieldLabel>
      <FileDropzone
        id={id}
        file={archivo}
        ref={(input) => field.ref(input)}
        onBlur={() => field.onBlur()}
        onChange={(file) => handleFiles(file ? [file] : [])}
        onMultipleFiles={handleFiles}
        accept={accept}
        hint={`Imagen o PDF de hasta ${limite}`}
        invalid={fieldState.invalid}
        disabled={disabled}
      />
      {fieldState.error?.message && (
        <FieldError>{fieldState.error.message}</FieldError>
      )}
      {archivos.length > 0 && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          disabled={disabled}
          onClick={() => handleFiles([])}
        >
          Quitar adjunto
        </Button>
      )}
    </Field>
  );
}
