const ROL_LABELS: Record<string, string> = {
  JYP: "JyP",
  ADMIN: "Administrador",
  CONTADOR: "Contador",
  RRHH: "Recursos Humanos",
  ASISTENTE: "Asistente",
  EMPLEADO: "Empleado",
};

/** Nombre legible de un rol; uno desconocido se devuelve tal cual */
export const getRolLabel = (rol: string): string => ROL_LABELS[rol] ?? rol;
