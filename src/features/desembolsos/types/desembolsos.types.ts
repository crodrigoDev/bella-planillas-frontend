/**
 * Adelanto de sueldo aprobado que todavía está pendiente de entrega
 */
export interface AdelantoPendiente {
  id: string;
  codigo: string;
  empleado_id: string;
  colaborador: string;
  nro_documento: string;
  monto: string;
  fecha_limite: string | null;
  created_at: string;
}

/**
 * Desembolso registrado como respuesta del servidor
 */
export interface DesembolsoRegistrado {
  id: string;
  solicitud_id: string;
  fecha: string;
  periodo_descuento: string;
  referencia: string;
  monto: string;
}
