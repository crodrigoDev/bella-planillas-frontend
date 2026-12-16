import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { PaperclipIcon } from "lucide-react";
import { toast } from "sonner";

import { AccionButton } from "@/components/page/AccionButton";
import { getApiErrorMessage } from "@/lib/api/apiError.utils";
import { descargarArchivo } from "@/lib/archivo.utils";
import { EVIDENCIA_MARCACION } from "../../config/asistencia.config";
import { marcacionesService } from "../../services/marcaciones.service";

const INTERVALO_COMPROBAR_CIERRE_MS = 5_000;

const sePuedeMostrar = (archivo: Blob) =>
  EVIDENCIA_MARCACION.formatos.has(archivo.type) &&
  (archivo.type !== "application/pdf" || navigator.pdfViewerEnabled !== false);

const revokeOnClose = (pestana: Window, url: string) => {
  const intervalo = setInterval(() => {
    if (!pestana.closed) return;

    URL.revokeObjectURL(url);
    clearInterval(intervalo);
  }, INTERVALO_COMPROBAR_CIERRE_MS);
};

interface VerEvidenciaMarcacionProps {
  id: string;
  nombre: string | null;
}

export function VerEvidenciaMarcacion({ id, nombre }: VerEvidenciaMarcacionProps) {
  const { mutate, isPending } = useMutation({
    mutationFn: (pestana: Window | null) =>
      marcacionesService.descargarEvidencia(id).then((archivo) => {
        if (!pestana || pestana.closed || !sePuedeMostrar(archivo)) {
          pestana?.close();
          const extension = EVIDENCIA_MARCACION.formatos.get(archivo.type)?.[0] ?? "";
          descargarArchivo(archivo, nombre ?? `evidencia${extension}`);
          return;
        }

        const url = URL.createObjectURL(archivo);
        revokeOnClose(pestana, url);
        pestana.location.replace(url);
      }),
    onError: (error, pestana) => {
      pestana?.close();
      if (isAxiosError(error) && error.response?.status === 404) {
        toast.info("No se encontró el archivo de evidencia");
        return;
      }

      toast.error(getApiErrorMessage(error));
    },
  });

  const handleOpen = () => {
    // La pestaña se abre durante el clic para evitar el bloqueo de ventanas.
    const pestana = window.open("", "_blank");
    if (pestana) {
      pestana.opener = null;
      pestana.document.title = "Abriendo evidencia…";
    }
    mutate(pestana);
  };

  return (
    <AccionButton
      label={nombre ? `Ver evidencia · ${nombre}` : "Ver evidencia"}
      icon={PaperclipIcon}
      onClick={handleOpen}
      tone="info"
      disabledReason={isPending ? "Abriendo evidencia…" : undefined}
    />
  );
}
