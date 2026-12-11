import { useState } from "react";
import { AlertTriangleIcon } from "lucide-react";

import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { StatusBadge } from "@/components/feedback/StatusBadge";
import { FormSection } from "@/components/form/FormSection";
import { OptionSelect } from "@/components/form/OptionSelect";
import { SelectField } from "@/components/form/SelectField";
import { TextField } from "@/components/form/TextField";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { orDash } from "@/lib/format.utils";
import {
  TIPOS_CUENTA_ABONO_BCP,
  TIPOS_CUENTA_CARGO_BCP,
} from "../../config/exportaciones.config";
import type {
  ColaboradorBcp,
  TipoCuentaAbonoBcp,
} from "../../types/exportaciones.types";
import { getHoyLimaIsoDate } from "../../utils/exportaciones.utils";

interface BcpHaberesSeccionProps {
  alcance: "TODOS" | "COLABORADOR";
  empleadoElegido: boolean;
  colaboradores: readonly ColaboradorBcp[] | undefined;
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  selecciones: Record<string, TipoCuentaAbonoBcp | "">;
  onCambiarTipo: (empleadoId: string, tipo: TipoCuentaAbonoBcp) => void;
  onAplicarFaltantes: (tipo: TipoCuentaAbonoBcp) => void;
  abonosError: string | null;
}

const OPCIONES_ABONO = TIPOS_CUENTA_ABONO_BCP.map((opcion) => ({
  value: opcion.value,
  label: opcion.label,
}));

const OPCIONES_CARGO = TIPOS_CUENTA_CARGO_BCP.map((opcion) => ({
  value: opcion.value,
  label: opcion.label,
}));

/**
 * Secciones de configuración para Haberes BCP: datos del pago y tipos de cuenta de abono
 */
export function BcpHaberesSeccion({
  alcance,
  empleadoElegido,
  colaboradores,
  isLoading,
  error,
  onRetry,
  selecciones,
  onCambiarTipo,
  onAplicarFaltantes,
  abonosError,
}: BcpHaberesSeccionProps) {
  const [loteTipo, setLoteTipo] = useState<TipoCuentaAbonoBcp | "">("");
  const hoyLima = getHoyLimaIsoDate();

  const lista = colaboradores ?? [];
  const incluidos = lista.filter((item) => item.tieneDatosPago);
  const excluidos = lista.length - incluidos.length;
  const faltantes = incluidos.filter(
    (item) => !(selecciones[item.empleadoId] ?? item.tipoSugerido),
  ).length;

  return (
    <>
      <FormSection
        title="Datos del pago"
        description="Cuenta de cargo de la empresa, fecha de ejecución y referencia del archivo."
      >
        <TextField
          name="cuentaCargo"
          label="Cuenta de cargo"
          required
          maxLength={13}
          inputMode="numeric"
          placeholder="13 dígitos"
        />
        <SelectField
          name="tipoCuentaCargo"
          label="Tipo de cuenta de cargo"
          required
          options={OPCIONES_CARGO}
          placeholder="Selecciona un tipo"
        />
        <TextField
          name="fechaPago"
          label="Fecha de pago"
          required
          type="date"
          min={hoyLima}
        />
        <TextField
          name="referencia"
          label="Referencia"
          required
          maxLength={40}
          placeholder="HABERES MES AÑO"
          description="Hasta 40 caracteres (letras, números, espacios o . ( ) # / @ & -)."
          fieldClassName="sm:col-span-2"
        />
      </FormSection>

      <FormSection
        title="Tipo de cuenta de cada colaborador"
        description="Solo se exportan planillas validadas o declaradas que tengan datos de pago."
      >
        <div className="col-span-full space-y-4">
          {alcance === "COLABORADOR" && !empleadoElegido ? (
            <p className="text-sm text-muted-foreground">
              Elige un colaborador para revisar su cuenta de abono.
            </p>
          ) : isLoading ? (
            <div className="space-y-2" aria-busy>
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
          ) : error ? (
            <ErrorAlert
              error={error}
              title="No se pudieron cargar los colaboradores del mes"
              onRetry={onRetry}
            />
          ) : lista.length === 0 ? (
            <Alert className="border-warning-border bg-warning-soft text-warning-soft-foreground">
              <AlertTriangleIcon />
              <AlertDescription className="text-warning-soft-foreground">
                {alcance === "COLABORADOR"
                  ? "Este colaborador no tiene una planilla validada o declarada en este mes."
                  : "No hay planillas validadas o declaradas en este mes para exportar."}
              </AlertDescription>
            </Alert>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <StatusBadge tone="info">
                    {incluidos.length}{" "}
                    {incluidos.length === 1
                      ? "va en el archivo"
                      : "van en el archivo"}
                  </StatusBadge>
                  {excluidos > 0 && (
                    <StatusBadge tone="warning">
                      {excluidos}{" "}
                      {excluidos === 1
                        ? "queda fuera sin datos de pago"
                        : "quedan fuera sin datos de pago"}
                    </StatusBadge>
                  )}
                  {faltantes > 0 && (
                    <StatusBadge tone="neutral">
                      {faltantes} por completar
                    </StatusBadge>
                  )}
                </div>

                {faltantes > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="w-52">
                      <OptionSelect
                        id="bcp-aplicar-faltantes"
                        options={OPCIONES_ABONO}
                        value={loteTipo || undefined}
                        onChange={(value) =>
                          setLoteTipo(value as TipoCuentaAbonoBcp)
                        }
                        placeholder="Tipo para los faltantes"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={!loteTipo}
                      onClick={() => {
                        if (loteTipo) {
                          onAplicarFaltantes(loteTipo);
                        }
                      }}
                    >
                      Aplicar a los que faltan
                    </Button>
                  </div>
                )}
              </div>

              {incluidos.length === 0 && (
                <Alert className="border-warning-border bg-warning-soft text-warning-soft-foreground">
                  <AlertTriangleIcon />
                  <AlertDescription className="text-warning-soft-foreground">
                    Ninguno de los colaboradores encontrados tiene datos de pago
                    registrados.
                  </AlertDescription>
                </Alert>
              )}

              {abonosError && (
                <p role="alert" className="text-sm font-medium text-destructive">
                  {abonosError}
                </p>
              )}

              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Colaborador</TableHead>
                      <TableHead>Documento</TableHead>
                      <TableHead>Banco</TableHead>
                      <TableHead className="w-60">Tipo de cuenta</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lista.map((colaborador) => {
                      const valor =
                        selecciones[colaborador.empleadoId] ??
                        colaborador.tipoSugerido;

                      return (
                        <TableRow key={colaborador.empleadoId}>
                          <TableCell className="font-medium">
                            {colaborador.nombreCompleto}
                          </TableCell>
                          <TableCell className="tabular-nums">
                            {orDash(colaborador.nroDocumento)}
                          </TableCell>
                          <TableCell>
                            {colaborador.tieneDatosPago
                              ? orDash(colaborador.bancoNombre)
                              : "Sin datos de pago"}
                          </TableCell>
                          <TableCell>
                            {colaborador.tieneDatosPago ? (
                              <OptionSelect
                                id={`bcp-tipo-${colaborador.empleadoId}`}
                                options={OPCIONES_ABONO}
                                value={valor || undefined}
                                onChange={(value) =>
                                  onCambiarTipo(
                                    colaborador.empleadoId,
                                    value as TipoCuentaAbonoBcp,
                                  )
                                }
                                placeholder="Selecciona un tipo"
                                invalid={Boolean(abonosError && !valor)}
                              />
                            ) : (
                              <StatusBadge tone="warning">
                                Sin datos de pago
                              </StatusBadge>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </div>
      </FormSection>
    </>
  );
}
