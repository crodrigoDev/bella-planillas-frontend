import { useState } from "react";
import { KeyRoundIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatFechaHoraLima } from "@/lib/date.utils";
import { getRolLabel } from "../config/perfil.config";
import type { MiPerfil } from "../types/perfil.types";
import { CambiarPasswordModal } from "./CambiarPasswordModal";
import { DatoPerfil } from "./DatoPerfil";

interface CuentaCardProps {
  perfil: MiPerfil;
  onPasswordChanged: () => Promise<void> | void;
}

/**
 * Datos de la cuenta: correo, rol, último acceso y cambio de contraseña
 */
export function CuentaCard({ perfil, onPasswordChanged }: CuentaCardProps) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <section aria-labelledby="cuenta-perfil-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="cuenta-perfil-title" className="text-base font-semibold">
          Cuenta
        </h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setModalOpen(true)}
        >
          <KeyRoundIcon data-icon="inline-start" />
          Cambiar contraseña
        </Button>
      </div>

      <dl className="mt-2 divide-y border-t">
        <DatoPerfil label="Correo">{perfil.email}</DatoPerfil>
        <DatoPerfil label="Rol">{getRolLabel(perfil.rol)}</DatoPerfil>
        <DatoPerfil label="Último acceso">
          {perfil.ultimo_acceso
            ? formatFechaHoraLima(perfil.ultimo_acceso)
            : "--"}
        </DatoPerfil>
      </dl>

      <CambiarPasswordModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onPasswordChanged={onPasswordChanged}
      />
    </section>
  );
}
