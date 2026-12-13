import { useState, type ComponentProps } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import { Eye, EyeOff } from "lucide-react";
import { FormProvider, useForm, useFormContext } from "react-hook-form";

import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { FormField } from "@/components/form/FormField";
import { ModalFormFooter } from "@/components/form/ModalFormFooter";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { zodResolverOptions } from "@/lib/zodMessages.utils";
import { useCambiarPassword } from "../hooks/useCambiarPassword";
import {
  CambiarPasswordSchema,
  type CambiarPasswordDatos,
} from "../schemas/cambiarPassword.schema";

const resolver = zodResolver(CambiarPasswordSchema, zodResolverOptions);
type CambiarPasswordFormValues = Parameters<typeof resolver>[0];

const CAMPOS_BACKEND = ["password_actual", "nueva_password"] as const;

interface PasswordModalFieldProps
  extends Omit<ComponentProps<typeof InputGroupInput>, "name" | "id" | "type"> {
  name: keyof CambiarPasswordFormValues;
  label: string;
}

function PasswordModalField({
  name,
  label,
  ...inputProps
}: PasswordModalFieldProps) {
  const { register } = useFormContext<CambiarPasswordFormValues>();
  const [visible, setVisible] = useState(false);

  return (
    <FormField name={name} label={label} required>
      {(invalid) => (
        <InputGroup className="h-10">
          <InputGroupInput
            id={name}
            type={visible ? "text" : "password"}
            aria-invalid={invalid}
            {...inputProps}
            {...register(name)}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              type="button"
              size="icon-sm"
              disabled={inputProps.disabled}
              aria-label="Mostrar contraseña"
              aria-pressed={visible}
              onClick={() => setVisible((prev) => !prev)}
            >
              {visible ? (
                <EyeOff aria-hidden="true" />
              ) : (
                <Eye aria-hidden="true" />
              )}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      )}
    </FormField>
  );
}

interface CambiarPasswordModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPasswordChanged: () => Promise<void> | void;
}

/**
 * Modal para cambiar la contraseña de la cuenta actual
 *
 * @remarks
 * El formulario vive dentro del contenido para que se reinicie al cerrar. Al
 * guardar, el servidor cierra las sesiones del usuario y se vuelve al inicio de
 * sesión.
 */
export function CambiarPasswordModal({
  open,
  onOpenChange,
  onPasswordChanged,
}: CambiarPasswordModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false}>
        <CambiarPasswordForm
          onSuccess={async () => {
            onOpenChange(false);
            await onPasswordChanged();
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

function CambiarPasswordForm({
  onSuccess,
}: {
  onSuccess: () => Promise<void>;
}) {
  const [generalError, setGeneralError] = useState<unknown>(null);
  const methods = useForm<
    CambiarPasswordFormValues,
    unknown,
    CambiarPasswordDatos
  >({
    resolver,
    defaultValues: {
      password_actual: "",
      nueva_password: "",
      confirmar_password: "",
    },
    mode: "onTouched",
  });

  const cambiar = useCambiarPassword(onSuccess);

  const handleSubmit = (valores: CambiarPasswordDatos) => {
    setGeneralError(null);

    cambiar.mutate(
      {
        password_actual: valores.password_actual,
        nueva_password: valores.nueva_password,
      },
      {
        onError: (error) => {
          if (isAxiosError<{ errores?: Record<string, string[]> }>(error)) {
            const errores = error.response?.data?.errores;
            if (errores && typeof errores === "object") {
              let tieneErrorDeCampo = false;

              for (const campo of CAMPOS_BACKEND) {
                const mensajes = errores[campo];
                const mensaje = Array.isArray(mensajes)
                  ? mensajes[0]
                  : undefined;
                if (typeof mensaje === "string" && mensaje.trim()) {
                  methods.setError(campo, {
                    type: "server",
                    message: mensaje,
                  });
                  tieneErrorDeCampo = true;
                }
              }

              if (tieneErrorDeCampo) return;
            }
          }

          setGeneralError(error);
        },
      },
    );
  };

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(handleSubmit)}
        noValidate
        className="grid gap-4"
      >
        <DialogHeader>
          <DialogTitle>Cambiar contraseña</DialogTitle>
          <DialogDescription>
            Al guardar el cambio, se cerrará tu sesión para que vuelvas a
            ingresar con la nueva contraseña.
          </DialogDescription>
        </DialogHeader>

        <FieldGroup>
          <PasswordModalField
            name="password_actual"
            label="Contraseña actual"
            autoComplete="current-password"
            placeholder="Escribe tu contraseña actual"
            disabled={cambiar.isPending}
            autoFocus
          />
          <PasswordModalField
            name="nueva_password"
            label="Nueva contraseña"
            autoComplete="new-password"
            placeholder="Mínimo 12 caracteres"
            disabled={cambiar.isPending}
          />
          <PasswordModalField
            name="confirmar_password"
            label="Confirmar nueva contraseña"
            autoComplete="new-password"
            placeholder="Repite la nueva contraseña"
            disabled={cambiar.isPending}
          />
        </FieldGroup>

        <ErrorAlert error={generalError} />

        <ModalFormFooter
          isPending={cambiar.isPending}
          submitLabel="Cambiar contraseña"
        />
      </form>
    </FormProvider>
  );
}
