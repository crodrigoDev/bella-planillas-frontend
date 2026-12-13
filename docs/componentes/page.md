# components/page/

[← Volver al índice](../README.md)

## AccionButton

Botón de icono con borde para una acción de una fila o tarjeta (editar, quitar,
adjuntar…), con su nombre en un tooltip y como `aria-label`. Al pasar el puntero toma el
fondo y el borde suaves de su tono. Úsalo para toda acción de icono en tablas, listas y
tarjetas en lugar de un `Button` suelto.

| Prop | Tipo | Notas |
| --- | --- | --- |
| `label` | `string` | Tooltip y `aria-label` |
| `icon` | `LucideIcon` | |
| `onClick` | `() => void` | |
| `tone` | `StatusTone?` | Color del icono y del hover: `"info"`, `"success"`, `"danger"`...; por defecto `"neutral"` (gris) |
| `disabledReason` | `string?` | Deshabilita el botón y muestra el motivo en el tooltip |

```tsx
<AccionButton
  label="Editar"
  icon={PencilIcon}
  onClick={() => setOpenModal("editar")}
/>
<AccionButton
  label="Anular"
  icon={CircleXIcon}
  onClick={() => setOpenModal("anular")}
  tone="danger"
/>
```

[`src/features/contratos/components/ContratoItem.tsx`](../../src/features/contratos/components/ContratoItem.tsx)

## PageHeader

Encabezado de una página: `h1`, descripción y una acción opcional a la derecha.

| Prop | Tipo | Notas |
| --- | --- | --- |
| `id` | `string` | Id del título, para el `aria-labelledby` de la sección |
| `title` | `string` | |
| `description` | `string?` | |
| `action` | `ReactNode?` | Por ejemplo el botón "Nuevo empleado" |

```tsx
<PageHeader
  id="nuevo-empleado-title"
  title="Nuevo empleado"
  description="Registra la información del colaborador en el sistema para dar de alta su legajo."
/>
```

[`src/pages/empleados/NuevoEmpleadoPage.tsx`](../../src/pages/empleados/NuevoEmpleadoPage.tsx) (con `action`: `EmpleadosPage.tsx`)

## PageTabs

Pestañas de una página donde cada una es un enlace. La activa sale de la URL (o de
`active`) y el subrayado se desliza hasta ella. Si todas comparten ruta y solo cambia un
parámetro (`?estado=...`), cada pestaña manda `active`. Exporta el tipo `PageTab`.

| Prop | Tipo | Notas |
| --- | --- | --- |
| `tabs` | `PageTab[]` | `{ to: string; label: ReactNode; end?: boolean; active?: boolean; state?: unknown }`. `end` = activa solo con la ruta exacta; `active` manda sobre la URL; `state` se pasa al enlace |
| `label` | `string` | Descripción de la navegación para lectores de pantalla |

```tsx
const getTabs = (id: string): PageTab[] => [
  { to: buildEmpleadoPath(id), label: "Información", end: true },
  { to: buildEmpleadoPath(id, "contratos"), label: "Contratos" },
  // ...
];

<PageTabs label="Secciones de la ficha" tabs={getTabs(empleado.id)} />
```

[`src/pages/empleados/EmpleadoDetalleLayout.tsx`](../../src/pages/empleados/EmpleadoDetalleLayout.tsx)

## BackLink

Enlace con flecha para volver a la página anterior ("Volver a Empleados", "Volver a la ficha").
No sirve para los enlaces de auth, forbidden y not-found, que tienen otro diseño.

| Prop | Tipo | Notas |
| --- | --- | --- |
| `to` | `string` | Ruta a la que vuelve |
| `state` | `unknown?` | Estado de navegación opcional al volver |
| `children` | `ReactNode` | Texto del enlace |

```tsx
<BackLink to={ROUTE_PATHS.gestionPersonal.empleados}>Volver a Empleados</BackLink>
```

[`src/pages/empleados/NuevoEmpleadoPage.tsx`](../../src/pages/empleados/NuevoEmpleadoPage.tsx)

## ResumenCifra

Tarjeta con una cifra grande y su nombre, para los resúmenes de las importaciones
(filas válidas, con error, guardadas...). El color del valor se pasa con `className`.
`ResumenMesCards` no la usa: es una cuadrícula de datos con otro diseño.

| Prop | Tipo | Notas |
| --- | --- | --- |
| `label` | `string` | Nombre de la cifra |
| `value` | `string \| number` | |
| `className` | `string?` | Color del valor: `text-success`, `text-destructive`... |

```tsx
<ResumenCifra
  label="Filas con error"
  value={filas_invalidas}
  className={filas_invalidas > 0 ? "text-destructive" : undefined}
/>
```

[`src/features/empleados/components/importacion/ImportarRevisionPaso.tsx`](../../src/features/empleados/components/importacion/ImportarRevisionPaso.tsx)
