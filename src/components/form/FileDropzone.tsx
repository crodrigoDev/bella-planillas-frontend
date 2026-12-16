import {
  useState,
  type ChangeEvent,
  type ComponentProps,
  type DragEvent,
} from "react";
import { CloudUploadIcon, FileTextIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface FileDropzoneProps extends Pick<ComponentProps<"input">, "ref" | "onBlur"> {
  id: string;
  /** Archivo elegido; null si todavía no hay ninguno */
  file: File | null;
  onChange: (file: File | null) => void;
  /** Recibe una selección múltiple para poder mostrar un error en el formulario */
  onMultipleFiles?: (files: File[]) => void;
  /** Tipos que acepta el selector, por ejemplo "application/pdf" */
  accept?: string;
  /** Texto pequeño debajo de la invitación, por ejemplo "Únicamente archivos PDF" */
  hint?: string;
  invalid?: boolean;
  disabled?: boolean;
}

/**
 * Zona para elegir un archivo con un clic o arrastrándolo
 *
 * @remarks
 * Solo guarda el archivo elegido; validar su tipo o tamaño le toca a quien
 * la usa. El campo de archivo real queda oculto pero accesible con teclado.
 */
export function FileDropzone({
  id,
  file,
  onChange,
  onMultipleFiles,
  ref,
  onBlur,
  accept,
  hint,
  invalid = false,
  disabled = false,
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files?.length) return;

    if (onMultipleFiles && files.length > 1) {
      onMultipleFiles(Array.from(files));
      return;
    }

    onChange(files[0]);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleFiles(event.target.files);
    if (onMultipleFiles) event.target.value = "";
  };

  const handleDragOver = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);

    if (!disabled) handleFiles(event.dataTransfer.files);
  };

  return (
    <label
      htmlFor={id}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-4 py-6 text-center transition-colors",
        "hover:bg-muted/50 has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
        isDragging && "border-ring bg-muted/50",
        invalid && "border-destructive",
        disabled && "pointer-events-none opacity-50",
      )}
    >
      <input
        id={id}
        ref={ref}
        type="file"
        accept={accept}
        onChange={handleChange}
        onBlur={onBlur}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        className="sr-only"
      />

      {file ? (
        <>
          <FileTextIcon className="size-8 text-muted-foreground" aria-hidden />
          {/* `w-0 min-w-full`: el nombre largo no ensancha el modal; se corta con "…" */}
          <p className="w-0 min-w-full truncate text-sm font-medium">
            {file.name}
          </p>
          <p className="text-xs text-muted-foreground">
            Haz clic o arrastra otro archivo para cambiarlo
          </p>
        </>
      ) : (
        <>
          <CloudUploadIcon
            className="size-8 text-muted-foreground"
            aria-hidden
          />
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-primary">
              Haz clic para buscar
            </span>{" "}
            o arrastra el archivo aquí
          </p>
          {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </>
      )}
    </label>
  );
}
