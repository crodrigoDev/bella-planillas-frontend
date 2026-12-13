/**
 * Contiene las rutas disponibles dentro de la aplicación.
 */
export const ROUTE_PATHS = {
  root: "/",

  auth: {
    login: "/login",
    recuperarPassword: "/recuperar-password",
    restablecerPassword: "/restablecer-password",
  },

  dashboard: "/dashboard",

  gestionPersonal: {
    empleados: "/empleados",
    nuevoEmpleado: "/empleados/nuevo",
    importarEmpleados: "/empleados/importar",
    detalleEmpleado: "/empleados/:id",
    editarEmpleado: "/empleados/:id/editar",
    editarDatosFinancieros: "/empleados/:id/editar-datos-financieros",
    detalleEmpleadoContratos: "/empleados/:id/contratos",
    detalleEmpleadoDerechohabientes: "/empleados/:id/derechohabientes",
    detalleEmpleadoAsistencia: "/empleados/:id/asistencia",
    detalleEmpleadoHistorial: "/empleados/:id/historial",
    contratos: "/contratos",
    solicitudes: "/solicitudes",
    nuevaSolicitud: "/solicitudes/nueva",
    detalleSolicitud: "/solicitudes/:id",
  },

  organizacion: {
    areas: "/areas",
    cargos: "/cargos",
  },

  asistencia: {
    jornadas: "/jornadas",
    nuevaJornada: "/jornadas/nueva",
    editarJornada: "/jornadas/:id/editar",
    marcaciones: "/marcaciones",
    importarMarcaciones: "/marcaciones/importar",
    cierreMensual: "/cierre-mensual",
    calendario: "/calendario",
  },

  nomina: {
    planillas: "/planillas",
    detallePlanilla: "/planillas/:id",
    novedades: "/novedades",
    adelantos: "/nomina/adelantos",
    catalogos: "/nomina/catalogos",
    colaboradores: "/nomina/colaboradores",
    datosColaborador: "/nomina/colaboradores/:id",
    datosColaboradorContratos: "/nomina/colaboradores/:id/contratos",
    datosColaboradorAsistencia: "/nomina/colaboradores/:id/asistencia",
    editarDatosPago: "/nomina/colaboradores/:id/datos-pago/editar",
    exportaciones: "/exportaciones",
  },

  auditoria: "/auditoria",
  detalleAuditoria: "/auditoria/:id",

  perfil: "/perfil",
} as const;

/**
 * Arma la ruta de la ficha de un empleado
 *
 * @param section - Pestaña de la ficha ("contratos"); sin ella, la pestaña Información
 */
export const buildEmpleadoPath = (id: string, section?: string): string =>
  `${ROUTE_PATHS.gestionPersonal.empleados}/${id}${section ? `/${section}` : ""}`;

/**
 * Arma la ruta de la edición de un empleado
 */
export const buildEditarEmpleadoPath = (id: string): string =>
  buildEmpleadoPath(id, "editar");

/**
 * Arma la ruta de los datos financieros de un empleado (registro o edición)
 */
export const buildEditarDatosFinancierosPath = (id: string): string =>
  buildEmpleadoPath(id, "editar-datos-financieros");

/**
 * Arma la ruta de la edición de una jornada
 */
export const buildEditarJornadaPath = (id: string): string =>
  `${ROUTE_PATHS.asistencia.jornadas}/${id}/editar`;

/**
 * Arma la ruta del detalle de una solicitud
 *
 * @param idOCodigo - Id o código (`SOL-2026-001`) de la solicitud
 */
export const buildSolicitudPath = (idOCodigo: string): string =>
  `${ROUTE_PATHS.gestionPersonal.solicitudes}/${idOCodigo}`;

/**
 * Arma la ruta del detalle de un registro de auditoría
 *
 * @param id - Id de la fila de actividad (no el del registro modificado)
 */
export const buildAuditoriaDetallePath = (id: string): string =>
  `${ROUTE_PATHS.auditoria}/${id}`;

/**
 * Arma la ruta del detalle de una planilla
 */
export const buildPlanillaPath = (id: string): string =>
  `${ROUTE_PATHS.nomina.planillas}/${id}`;

/**
 * Arma la ruta de novedades de planilla con el mes y colaborador opcionales
 */
export const buildNovedadesPath = ({
  periodo,
  empleadoId,
  empleado,
}: {
  periodo: string;
  empleadoId?: string;
  empleado?: string;
}): string => {
  const params = new URLSearchParams();
  if (periodo) params.set("periodo", periodo);
  if (empleadoId) params.set("empleado_id", empleadoId);
  if (empleado) params.set("empleado", empleado);

  const query = params.toString();
  return query
    ? `${ROUTE_PATHS.nomina.novedades}?${query}`
    : ROUTE_PATHS.nomina.novedades;
};

/**
 * Arma la ruta de un colaborador en el módulo de nómina
 *
 * @param section - Pestaña ("contratos", "asistencia"); sin ella, la pestaña Datos de pago
 */
export const buildDatosColaboradorPath = (id: string, section?: string): string =>
  `${ROUTE_PATHS.nomina.colaboradores}/${id}${section ? `/${section}` : ""}`;

/**
 * Arma la ruta para registrar o editar los datos de pago de un colaborador en nómina
 */
export const buildEditarDatosPagoPath = (id: string): string =>
  buildDatosColaboradorPath(id, "datos-pago/editar");
