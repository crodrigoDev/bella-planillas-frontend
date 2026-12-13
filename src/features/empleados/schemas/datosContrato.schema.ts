import { NuevoContratoFormSchema } from "@/features/contratos/schemas/contrato.schema";

/**
 * Esquema del paso 3 (contrato) del registro de un empleado
 *
 * @remarks
 * Reutiliza las mismas reglas de modalidad y vigencia que el alta de contrato
 * desde la ficha, sin `empleado_id` porque el empleado aún no existe en este paso.
 */
export const DatosContratoSchema = NuevoContratoFormSchema;

/** Datos del paso 3 ya validados */
export type DatosContratoDraft = typeof DatosContratoSchema._output;
