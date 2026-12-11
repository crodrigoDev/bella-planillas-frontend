import { PencilIcon, PlusIcon } from "lucide-react";
import { Link } from "react-router-dom";

import { buildEditarDatosFinancierosPath } from "@/app/routes/path";
import { DetalleTabEstado } from "@/components/feedback/DetalleTabEstado";
import { FormSection } from "@/components/form/FormSection";
import { ResumenCampo } from "@/components/form/ResumenCampo";
import { Button } from "@/components/ui/button";
import { getOptionLabel } from "@/lib/catalogos.utils";
import { formatCurrency, maskEnd, orDash } from "@/lib/format.utils";
import {
  REGIMEN_PENSION_LABELS,
  REGIMEN_SALUD_OPTIONS,
  REGIMENES_SALUD_CON_EPS,
  TIPO_COMISION_OPTIONS,
  TIPO_CUENTA_OPTIONS,
} from "../config/datosFinancieros.config";
import { useDatosFinancierosEmpleado } from "../hooks/useDatosFinancieros";

interface DatosFinancierosEmpleadoProps {
  empleadoId: string;
  /** Oculta acciones de registro y enlaces de edición */
  soloLectura?: boolean;
  /** Ruta a la pantalla de registro o edición (por defecto la ficha de RRHH) */
  editarTo?: string;
  /** Estado de navegación que se pasa al abrir el formulario */
  editarState?: unknown;
  /** Muestra el botón "Editar" en la sección cuando ya existen datos */
  mostrarEditar?: boolean;
  /** Texto del botón cuando todavía no hay datos */
  registrarLabel?: string;
  /** Título de la sección cuando hay datos */
  titulo?: string;
  /** Título cuando todavía no hay datos */
  sinDatosTitulo?: string;
  /** Descripción cuando todavía no hay datos */
  sinDatosDescripcion?: string;
}

/**
 * Pestaña Datos financieros de la ficha: pensiones, sueldo, cuentas y salud
 *
 * @remarks
 * Si todavía no hay datos, ofrece registrarlos salvo en modo solo lectura. El
 * backend ya envía los números de cuenta, CCI y CUSPP enmascarados; aquí solo
 * se muestran con `maskEnd`, nunca completos.
 */
export function DatosFinancierosEmpleado({
  empleadoId,
  soloLectura = false,
  editarTo,
  editarState,
  mostrarEditar = false,
  registrarLabel = "Registrar datos financieros",
  titulo = "Datos financieros",
  sinDatosTitulo,
  sinDatosDescripcion,
}: DatosFinancierosEmpleadoProps) {
  const { data, isLoading, error, refetch } =
    useDatosFinancierosEmpleado(empleadoId);
  const destinoEdicion = editarTo ?? buildEditarDatosFinancierosPath(empleadoId);

  return (
    <>
      <DetalleTabEstado
        isLoading={isLoading}
        error={error}
        onRetry={() => refetch()}
        isEmpty={!data}
        emptyTitle={
          sinDatosTitulo ??
          (soloLectura ? "Sin datos de pago" : "Sin datos financieros")
        }
        emptyDescription={
          sinDatosDescripcion ??
          (soloLectura
            ? "Este colaborador todavía no tiene datos de pago registrados. Pídeselos a Recursos Humanos."
            : "Este empleado todavía no tiene datos financieros registrados.")
        }
      >
        {data && (
          <FormSection
            title={titulo}
            description="Previsión social, remuneración, cuentas y salud."
            action={
              !soloLectura && mostrarEditar ? (
                <Button
                  variant="outline"
                  size="sm"
                  nativeButton={false}
                  render={<Link to={destinoEdicion} state={editarState} />}
                >
                  <PencilIcon data-icon="inline-start" />
                  Editar
                </Button>
              ) : undefined
            }
          >
            <ResumenCampo
              label="Régimen previsional"
              value={
                data.regimen_nombre
                  ? (REGIMEN_PENSION_LABELS[data.regimen_nombre] ??
                    data.regimen_nombre)
                  : "--"
              }
              className="sm:col-span-2"
            />
            {data.afp_nombre && (
              <>
                <ResumenCampo label="AFP administradora" value={data.afp_nombre} />
                <ResumenCampo label="CUSPP" value={maskEnd(data.cuspp, 3)} />
                <ResumenCampo
                  label="Tipo de comisión"
                  value={getOptionLabel(TIPO_COMISION_OPTIONS, data.tipo_comision)}
                />
              </>
            )}

            <ResumenCampo
              label="Sueldo básico mensual"
              value={formatCurrency(data.sueldo_basico)}
            />

            <ResumenCampo
              label="Banco de abono"
              value={orDash(data.banco_sueldo_nombre)}
            />
            <ResumenCampo
              label="Tipo de cuenta"
              value={getOptionLabel(TIPO_CUENTA_OPTIONS, data.tipo_cuenta_sueldo)}
            />
            <ResumenCampo
              label="Nº de cuenta"
              value={maskEnd(data.nro_cuenta_sueldo)}
            />
            <ResumenCampo label="CCI" value={maskEnd(data.cci_sueldo)} />

            <ResumenCampo
              label="Entidad de CTS"
              value={orDash(data.banco_cts_nombre)}
            />
            <ResumenCampo
              label="Tipo de cuenta CTS"
              value={getOptionLabel(TIPO_CUENTA_OPTIONS, data.tipo_cuenta_cts)}
            />
            <ResumenCampo
              label="Nº de cuenta CTS"
              value={maskEnd(data.nro_cuenta_cts)}
            />
            <ResumenCampo label="CCI CTS" value={maskEnd(data.cci_cts)} />

            <ResumenCampo
              label="Régimen de salud"
              value={getOptionLabel(REGIMEN_SALUD_OPTIONS, data.regimen_salud)}
              className="sm:col-span-2"
            />
            {REGIMENES_SALUD_CON_EPS.includes(data.regimen_salud) && (
              <>
                <ResumenCampo label="Entidad EPS" value={orDash(data.eps_nombre)} />
                <ResumenCampo label="Plan contratado" value={orDash(data.eps_plan)} />
                <ResumenCampo
                  label="Copago mensual"
                  value={formatCurrency(data.eps_costo_adicional)}
                />
              </>
            )}
          </FormSection>
        )}
      </DetalleTabEstado>

      {/* En RRHH, Editar está en el menú Editar de la cabecera; aquí se ofrece el primer registro o editar cuando se solicita */}
      {!soloLectura && !isLoading && !error && !data && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link to={destinoEdicion} state={editarState} />}
          >
            <PlusIcon data-icon="inline-start" />
            {registrarLabel}
          </Button>
        </div>
      )}
    </>
  );
}
