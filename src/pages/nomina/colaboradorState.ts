export interface ColaboradorState {
  nombre?: string;
  documento?: string;
}

/**
 * Extrae nombre y documento del colaborador desde el estado de navegación
 */
export const getColaboradorState = (state: unknown): ColaboradorState => {
  if (typeof state !== "object" || state === null) return {};

  const { nombre, documento } = state as {
    nombre?: unknown;
    documento?: unknown;
  };

  return {
    nombre:
      typeof nombre === "string" && nombre.trim() ? nombre.trim() : undefined,
    documento:
      typeof documento === "string" && documento.trim()
        ? documento.trim()
        : undefined,
  };
};

/**
 * Conserva solo el objeto de estado si tiene al menos un dato del colaborador
 */
export const toColaboradorNavigationState = (
  colaborador: ColaboradorState,
): ColaboradorState | undefined =>
  colaborador.nombre || colaborador.documento ? colaborador : undefined;
