import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { perfilService } from "../services/perfil.service";
import type { CambiarPasswordDto } from "../types/perfil.types";

/**
 * Mutación para cambiar la contraseña del usuario con sesión
 *
 * @param onSuccess - Se ejecuta tras mostrar el aviso, por ejemplo para cerrar la sesión
 */
export function useCambiarPassword(onSuccess: () => Promise<void> | void) {
  return useMutation({
    mutationFn: (dto: CambiarPasswordDto) =>
      perfilService.cambiarPassword(dto),
    onSuccess: async () => {
      toast.success("Tu contraseña se cambió. Vuelve a iniciar sesión.");
      await onSuccess();
    },
  });
}
