import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EyeIcon } from "lucide-react";

import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { StatusBadge } from "@/components/feedback/StatusBadge";
import { FileDropzone } from "@/components/form/FileDropzone";
import { ModalFormFooter } from "@/components/form/ModalFormFooter";
import { SelectField } from "@/components/form/SelectField";
import { TextField } from "@/components/form/TextField";
import { AccionButton } from "@/components/page/AccionButton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { getOptionLabel } from "@/lib/catalogos.utils";
import { getArchivoError, type ReglasArchivo } from "@/lib/archivo.utils";
import { formatDate } from "@/lib/format.utils";
import { zodResolverOptions } from "@/lib/zodMessages.utils";
import {
  SUSTENTO_MAX_BYTES,
  SUSTENTO_TIPOS_ARCHIVO,
  TIPO_SUSTENTO_OPTIONS,
} from "../../config/derechohabientes.config";
import { useSubirSustento } from "../../hooks/useDerechohabienteActions";
import {
  useDerechohabienteSustentos,
  useDescargarSustento,
} from "../../hooks/useDerechohabientes";
import { SustentoFormSchema } from "../../schemas/sustento.schema";
import type {
  Derechohabiente,
  Sustento,
} from "../../types/derechohabientes.types";
import { VerSustentoModal } from "./VerSustentoModal";

const resolver = zodResolver(SustentoFormSchema, zodResolverOptions);

type SustentoValues = Parameters<typeof resolver>[0];
type SustentoDatos = typeof SustentoFormSchema._output;

interface SustentosModalProps {
  derechohabiente: Derechohabiente;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Modal con los sustentos de un derechohabiente y el formulario para adjuntar otro
 *
 * @remarks
 * Permite abrir los PDF en un visor y descargar los documentos de Word. El
 * contenido está dentro del modal: se pide y se arma al abrir, y se descarta
 * al cerrar.
 */
export function SustentosModal({
  derechohabiente,
  open,
  onOpenChange,
}: SustentosModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl"
      >
        <SustentosContent
          derechohabiente={derechohabiente}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

const esPdf = (nombreArchivo: string): boolean =>
  nombreArchivo.toLowerCase().endsWith(".pdf");

/** Fechas del sustento en una línea: "02/11/2026 - 02/11/2027", solo la emisión o solo el vencimiento */
const getFechasSustento = (sustento: Sustento): string => {
  const { fecha_emision, fecha_vencimiento } = sustento;

  if (fecha_emision && fecha_vencimiento)
    return `${formatDate(fecha_emision)} - ${formatDate(fecha_vencimiento)}`;
  if (fecha_emision) return `Emitido ${formatDate(fecha_emision)}`;
  if (fecha_vencimiento) return `Vence ${formatDate(fecha_vencimiento)}`;

  return "";
};

interface SustentosContentProps {
  derechohabiente: Derechohabiente;
  onClose: () => void;
}

function SustentosContent({ derechohabiente, onClose }: SustentosContentProps) {
  const [sustentoPdf, setSustentoPdf] = useState<Sustento | null>(null);
  const { data, error, isLoading } = useDerechohabienteSustentos(
    derechohabiente.id,
  );
  const descargar = useDescargarSustento();

  const handleVer = (sustento: Sustento) => {
    if (esPdf(sustento.nombre_archivo)) {
      descargar.reset();
      setSustentoPdf(sustento);
      return;
    }

    descargar.mutate(sustento);
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Sustentos</DialogTitle>
        <DialogDescription>
          Documentos que acreditan el vínculo de {derechohabiente.nombres}{" "}
          {derechohabiente.apellidos}.
        </DialogDescription>
      </DialogHeader>

      {isLoading ? (
        <Skeleton className="h-16 w-full" />
      ) : error ? (
        <ErrorAlert error={error} />
      ) : data?.documentos.length ? (
        <>
          <ul className="max-h-52 divide-y overflow-y-auto rounded-lg border">
            {data.documentos.map((sustento) => (
              <li
                key={sustento.id}
                className="flex items-center justify-between gap-3 px-3 py-2.5"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">
                      {getOptionLabel(
                        TIPO_SUSTENTO_OPTIONS,
                        sustento.tipo_documento,
                      )}
                    </p>
                    {sustento.vigente && (
                      <StatusBadge tone="success" className="shrink-0">
                        Vigente
                      </StatusBadge>
                    )}
                  </div>
                  {/* Siempre dos líneas: el nombre se corta y las fechas, si hay, van al lado */}
                  <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
                    <p className="min-w-0 truncate">{sustento.nombre_archivo}</p>
                    <p className="shrink-0 text-xs">
                      {getFechasSustento(sustento)}
                    </p>
                  </div>
                </div>

                <AccionButton
                  label="Ver"
                  icon={EyeIcon}
                  onClick={() => handleVer(sustento)}
                  tone="info"
                  disabledReason={
                    descargar.isPending ? "Descargando el archivo…" : undefined
                  }
                />
              </li>
            ))}
          </ul>
          <ErrorAlert error={descargar.error} />
        </>
      ) : (
        <EmptyState title="Todavía no hay sustentos adjuntos." variant="dashed" />
      )}

      <SustentoForm derechohabienteId={derechohabiente.id} onClose={onClose} />

      {sustentoPdf && (
        <VerSustentoModal
          sustento={sustentoPdf}
          open
          onOpenChange={(open) => {
            if (!open) setSustentoPdf(null);
          }}
        />
      )}
    </>
  );
}

interface SustentoFormProps {
  derechohabienteId: string;
  onClose: () => void;
}

// Mismas reglas que el backend, para avisar antes de enviar
const REGLAS_ARCHIVO: ReglasArchivo = {
  tipos: SUSTENTO_TIPOS_ARCHIVO,
  maxBytes: SUSTENTO_MAX_BYTES,
  descripcionTipo: "un PDF o un documento de Word",
};

function SustentoForm({ derechohabienteId, onClose }: SustentoFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const mutation = useSubirSustento();

  const methods = useForm<SustentoValues, unknown, SustentoDatos>({
    resolver,
  });

  const archivoError = getArchivoError(file, REGLAS_ARCHIVO);

  const onSubmit = (values: SustentoDatos) => {
    if (!file || archivoError) return;

    mutation.mutate(
      { dto: { ...values, derechohabiente_id: derechohabienteId }, file },
      { onSuccess: onClose },
    );
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(onSubmit)}
        noValidate
        className="grid gap-4 border-t pt-4"
      >
        <p className="text-sm font-medium">Adjuntar un sustento</p>

        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            name="tipo_documento"
            label="Tipo de documento"
            required
            options={TIPO_SUSTENTO_OPTIONS}
            placeholder="Selecciona un tipo"
            fieldClassName="col-span-full"
          />
          <TextField
            name="fecha_emision"
            label="Fecha de emisión"
            optional
            type="date"
          />
          <TextField
            name="fecha_vencimiento"
            label="Fecha de vencimiento"
            optional
            type="date"
          />
        </div>

        <Field>
          <FieldLabel htmlFor="sustento-archivo">Archivo</FieldLabel>
          <FileDropzone
            id="sustento-archivo"
            file={file}
            onChange={setFile}
            accept=".pdf,.doc,.docx"
            hint="PDF o Word"
            invalid={Boolean(archivoError)}
            disabled={mutation.isPending}
          />
          {archivoError && <FieldError>{archivoError}</FieldError>}
        </Field>

        <ErrorAlert error={mutation.error} />

        <ModalFormFooter
          isPending={mutation.isPending}
          submitLabel="Adjuntar"
          loadingText="Subiendo…"
          disabled={!file || Boolean(archivoError)}
          cancelLabel="Cerrar"
        />
      </form>
    </FormProvider>
  );
}
