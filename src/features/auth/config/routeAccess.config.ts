import { ROUTE_PATHS } from "@/app/routes/path";
import type { AuthRol } from "@/features/auth/types/auth.types";

const RRHH: AuthRol = "RRHH";
const CONTADOR: AuthRol = "CONTADOR";

// null permite el acceso a cualquier usuario autenticado
// Los permisos de consulta siguen los roles declarados en el backend
const ROUTE_ROLES: Readonly<Record<string, readonly AuthRol[] | null>> = {
  [ROUTE_PATHS.dashboard]: null,
  [ROUTE_PATHS.perfil]: null,
  [ROUTE_PATHS.gestionPersonal.empleados]: [RRHH],
  [ROUTE_PATHS.gestionPersonal.nuevoEmpleado]: [RRHH],
  [ROUTE_PATHS.gestionPersonal.importarEmpleados]: [RRHH],
  [ROUTE_PATHS.gestionPersonal.detalleEmpleado]: [RRHH],
  [ROUTE_PATHS.gestionPersonal.editarEmpleado]: [RRHH],
  [ROUTE_PATHS.gestionPersonal.editarDatosFinancieros]: [RRHH],
  [ROUTE_PATHS.gestionPersonal.detalleEmpleadoContratos]: [RRHH],
  [ROUTE_PATHS.gestionPersonal.detalleEmpleadoDerechohabientes]: [RRHH],
  [ROUTE_PATHS.gestionPersonal.detalleEmpleadoAsistencia]: [RRHH],
  [ROUTE_PATHS.gestionPersonal.detalleEmpleadoHistorial]: [RRHH],
  [ROUTE_PATHS.gestionPersonal.contratos]: [RRHH],
  [ROUTE_PATHS.gestionPersonal.solicitudes]: [RRHH, CONTADOR],
  [ROUTE_PATHS.gestionPersonal.nuevaSolicitud]: [RRHH],
  [ROUTE_PATHS.gestionPersonal.detalleSolicitud]: [RRHH, CONTADOR],
  [ROUTE_PATHS.organizacion.areas]: [RRHH],
  [ROUTE_PATHS.organizacion.cargos]: [RRHH],
  [ROUTE_PATHS.asistencia.jornadas]: [RRHH],
  [ROUTE_PATHS.asistencia.nuevaJornada]: [RRHH],
  [ROUTE_PATHS.asistencia.editarJornada]: [RRHH],
  [ROUTE_PATHS.asistencia.marcaciones]: [RRHH],
  [ROUTE_PATHS.asistencia.importarMarcaciones]: [RRHH],
  [ROUTE_PATHS.asistencia.cierreMensual]: [RRHH, CONTADOR],
  [ROUTE_PATHS.asistencia.calendario]: [RRHH],
  // Auditoría queda solo para RRHH por ahora
  [ROUTE_PATHS.auditoria]: [RRHH],
  [ROUTE_PATHS.detalleAuditoria]: [RRHH],
  [ROUTE_PATHS.nomina.planillas]: [CONTADOR],
  [ROUTE_PATHS.nomina.detallePlanilla]: [CONTADOR],
  [ROUTE_PATHS.nomina.novedades]: [CONTADOR],
  [ROUTE_PATHS.nomina.adelantos]: [CONTADOR],
  [ROUTE_PATHS.nomina.catalogos]: [CONTADOR],
  [ROUTE_PATHS.nomina.colaboradores]: [CONTADOR],
  [ROUTE_PATHS.nomina.datosColaborador]: [CONTADOR],
  [ROUTE_PATHS.nomina.datosColaboradorContratos]: [CONTADOR],
  [ROUTE_PATHS.nomina.datosColaboradorAsistencia]: [CONTADOR],
  [ROUTE_PATHS.nomina.editarDatosPago]: [CONTADOR],
  [ROUTE_PATHS.nomina.exportaciones]: [CONTADOR],
};

/** Comprueba si el rol puede abrir una ruta registrada */
export function canAccessRoute(path: string, role: AuthRol): boolean {
  const allowedRoles = ROUTE_ROLES[path];

  // Una ruta sin configurar no recibe acceso por defecto
  return allowedRoles === null || Boolean(allowedRoles?.includes(role));
}
