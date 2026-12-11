import { useEffect } from "react";
import { DownloadIcon } from "lucide-react";

import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useSustentoPdf } from "../../hooks/useDerechohabientes";
import type { Sustento } from "../../types/derechohabientes.types";

interface VerSustentoModalProps {
  sustento: Sustento;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Modal que muestra el PDF de un sustento y permite descargarlo
 *
 * @remarks
 * El archivo se pide solo cuando el modal se abre: el contenido se monta al
 * abrir y se desmonta al cerrar.
 */
export function VerSustentoModal({
  sustento,
  open,
  onOpenChange,
}: VerSustentoModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="sm:max-w-4xl">
        <VerSustentoContent sustento={sustento} />
      </DialogContent>
    </Dialog>
  );
}

function VerSustentoContent({ sustento }: { sustento: Sustento }) {
  const { data: url, error } = useSustentoPdf(sustento.id);

  // Libera la URL temporal cuando el visor se cierra o llega otro archivo
  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);

  return (
    <>
      <DialogHeader>
        <DialogTitle>Sustento</DialogTitle>
        <DialogDescription className="truncate">
          {sustento.nombre_archivo}
        </DialogDescription>
      </DialogHeader>

      <ErrorAlert error={error} />

      {url ? (
        <iframe
          src={url}
          title={sustento.nombre_archivo}
          className="h-[70vh] w-full rounded-md border"
        />
      ) : (
        !error && <Skeleton className="h-[70vh] w-full" />
      )}

      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" />}>
          Cerrar
        </DialogClose>
        {url && (
          <Button
            render={<a href={url} download={sustento.nombre_archivo} />}
            nativeButton={false}
          >
            <DownloadIcon data-icon="inline-start" />
            Descargar
          </Button>
        )}
      </DialogFooter>
    </>
  );
}
