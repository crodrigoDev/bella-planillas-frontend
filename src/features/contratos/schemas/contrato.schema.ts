import {
  CrearContratoSchema,
  EditarContratoSchema,
  ModalidadContratoEnum,
  RenovarContratoSchema,
} from "@jyp/shared-contracts";

import { esModalidadSinFechaFin } from "../config/contratos.config";

type FechasContrato = {
  tipo_modalidad?: string | null;
  fecha_inicio?: string;
  fecha_fin?: string | null;
};

// La fecha de fin es obligatoria salvo en modalidades indefinidas (si aún no
// se eligió modalidad, primero se pide elegirla).
const fechaFinRequerida = ({ tipo_modalidad, fecha_fin }: FechasContrato) =>
  !tipo_modalidad ||
  esModalidadSinFechaFin(tipo_modalidad) ||
  Boolean(fecha_fin);

const fechaFinRequeridaError = {
  message: "Indica la fecha de fin del contrato.",
  path: ["fecha_fin"],
};

// Se valida antes de enviar que el fin no sea anterior al inicio
const fechaFinValida = ({
  tipo_modalidad,
  fecha_inicio,
  fecha_fin,
}: FechasContrato) =>
  esModalidadSinFechaFin(tipo_modalidad) ||
  !fecha_inicio ||
  !fecha_fin ||
  fecha_inicio <= fecha_fin;

const fechaFinError = {
  message: "La fecha de fin no puede ser anterior a la de inicio.",
  path: ["fecha_fin"],
};

/**
 * Esquema del formulario de un contrato nuevo
 *
 * @remarks
 * Sin `empleado_id` (lo pone la ficha). Exige fecha de fin en las modalidades
 * que no son indefinidas.
 */
export const NuevoContratoFormSchema = CrearContratoSchema.omit({
  empleado_id: true,
})
  .refine(fechaFinRequerida, fechaFinRequeridaError)
  .refine(fechaFinValida, fechaFinError);

/**
 * Esquema del formulario de edición de un contrato
 *
 * @remarks
 * Parte del esquema compartido manteniendo la modalidad obligatoria y exige
 * fecha de fin salvo en modalidades indefinidas.
 */
export const EditarContratoFormSchema = EditarContratoSchema.extend({
  tipo_modalidad: ModalidadContratoEnum,
})
  .refine(fechaFinRequerida, fechaFinRequeridaError)
  .refine(fechaFinValida, fechaFinError);

/**
 * Esquema del formulario de renovación de un contrato
 *
 * @remarks
 * Exige elegir una modalidad del catálogo y la fecha de fin salvo en
 * modalidades indefinidas.
 */
export const RenovarContratoFormSchema = RenovarContratoSchema.extend({
  tipo_modalidad: ModalidadContratoEnum,
})
  .refine(fechaFinRequerida, fechaFinRequeridaError)
  .refine(fechaFinValida, fechaFinError);
