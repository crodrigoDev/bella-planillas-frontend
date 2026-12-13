import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";

import {
  getDesembolsoResolver,
  type DesembolsoFormDatos,
  type DesembolsoFormValues,
} from "../schemas/desembolso.schema";
import type { AdelantoPendiente } from "../types/desembolsos.types";
import {
  getHoyLima,
  getRangoDescuento,
  ISO_DATE_REGEX,
  toFechaLima,
} from "../utils/desembolsos.utils";
import { useRegistrarDesembolso } from "./useDesembolsoActions";

interface UseRegistrarDesembolsoFormParams {
  adelanto: AdelantoPendiente;
  onClose: () => void;
}

/**
 * Estado, límites de fecha y envío del formulario para registrar la entrega de un adelanto
 */
export function useRegistrarDesembolsoForm({
  adelanto,
  onClose,
}: UseRegistrarDesembolsoFormParams) {
  const mutation = useRegistrarDesembolso();
  const hoy = getHoyLima();
  const fechaMinima = toFechaLima(adelanto.created_at);

  const methods = useForm<
    DesembolsoFormValues,
    unknown,
    DesembolsoFormDatos
  >({
    resolver: getDesembolsoResolver(fechaMinima),
    defaultValues: {
      fecha: hoy,
      periodo_descuento: hoy.slice(0, 7),
      referencia: "",
    },
  });

  const fechaElegida = useWatch({ control: methods.control, name: "fecha" });
  const fechaBase = ISO_DATE_REGEX.test(fechaElegida) ? fechaElegida : hoy;
  const { minimo: periodoMinimo, maximo: periodoMaximo } =
    getRangoDescuento(fechaBase);

  // TextField sobrescribe onChange con register(), por eso sincronizamos el mes al cambiar la fecha vigilada
  useEffect(() => {
    if (!ISO_DATE_REGEX.test(fechaElegida)) return;

    const periodoActual = methods.getValues("periodo_descuento");

    if (periodoActual < periodoMinimo) {
      methods.setValue("periodo_descuento", periodoMinimo, {
        shouldValidate: true,
      });
    } else if (periodoActual > periodoMaximo) {
      methods.setValue("periodo_descuento", periodoMaximo, {
        shouldValidate: true,
      });
    }
  }, [fechaElegida, periodoMinimo, periodoMaximo, methods]);

  const onSubmit = (datos: DesembolsoFormDatos) => {
    mutation.mutate(
      {
        solicitud_id: adelanto.id,
        fecha: datos.fecha,
        periodo_descuento: datos.periodo_descuento,
        referencia: datos.referencia,
      },
      { onSuccess: onClose },
    );
  };

  return {
    methods,
    handleSubmit: methods.handleSubmit(onSubmit),
    hoy,
    fechaMinima,
    periodoMinimo,
    periodoMaximo,
    isPending: mutation.isPending,
    error: mutation.error,
  };
}
