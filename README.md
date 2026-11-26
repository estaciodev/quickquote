# QuickQuote · Cotizador Automotriz para WhatsApp

Aplicación web móvil-primero para talleres mecánicos (lista para Quito, Ecuador). El cliente selecciona su vehículo, servicios y fecha en menos de 1 minuto, y la solicitud llega ordenada directamente al WhatsApp del taller.

Sin bases de datos, sin usuarios y sin guardar datos personales en servidores.

## Uso local

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Adaptar para un cliente (2 minutos)

Edita **solo** `config/site.config.ts`:

| Campo | Descripción |
|---|---|
| `businessName`, `tagline`, `badgeText` | Nombre, descripción y etiqueta principal del taller |
| `logo` | Ruta en `/public` (ej. `/logo.svg`) o `null` para usar emblema con iniciales |
| `whatsappNumber` | Ecuador: `593` + 9 dígitos sin el `0` (ej. `593991234567`) |
| `colors` | Color primario, hover, acento y fondo |
| `contact` | Teléfono, sector, dirección, link de Google Maps, horario y tiempo de respuesta |
| `trust` | Calificación, reseñas, años de experiencia y garantías (o `null` para ocultar) |
| `vehicleTypes`, `services`, `popularBrands` | Catálogo local (ABC de motor, frenos, Pre-RTV, escáner, etc.) |
| `allowPreviewParams` | `true` para demos por URL; cambiar a `false` al entregar al cliente |

## Modo demo rápido para prospección en frío

Mientras `allowPreviewParams` esté en `true`, puedes personalizar la vista al instante solo cambiando la URL (ideal para sacar capturas o videos para cada taller sin editar código):

```text
/?taller=Mecánica+El+Norte&sector=La+Kennedy,+Quito&tel=099+876+5432&wa=593998765432&color=dc2626
```

Parámetros soportados: `taller`, `sector`, `direccion`, `tel`, `wa`, `horario`, `color` (hex sin `#`).
