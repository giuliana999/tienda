---
name: diseno-alto-mueble
description: >-
  Sistema de diseño obligatorio de Alto Mueble (carpintería y tienda online).
  Usar SIEMPRE antes de crear o modificar componentes, páginas, botones, cards,
  filtros, alertas o estilos CSS para respetar la paleta monocromática oscuro y
  blanco, la tipografía, las animaciones suaves y las convenciones en español.
---

# Sistema de Diseño — Alto Mueble

## 1. Idioma y tono
- **TODO** debe estar en **español** (interfaz, etiquetas, alertas, placeholders, títulos, comentarios, mensajes de error y commits).
- Tono claro, sobrio y cercano, orientado a una tienda de carpintería y muebles.

## 2. Paleta de colores oficial (Monocromática Oscuro + Blanco)
**NO** introducir paletas marrones/doradas ni verdes chillones de Bootstrap en elementos de navegación, botones o badges generales.

| Uso | Color |
| --- | --- |
| Fondo principal (`body`) | `#1a1a1a` |
| Superficie primaria (Navbar, Footer, Cards base, Filtros, Beneficios) | `#141414` |
| Superficie elevada / paneles (`.panel-oscuro`, modales, cards degradado) | `#1b1b1b` → `#141414` / `#242424` |
| Superficie secundaria (botones secundarios, inputs, chips inactivos) | `#1e1e1e` / `#242424` |
| Bordes sutiles | `#2a2a2a` (hover: `#444444` o `#ffffff`) |
| Texto principal / títulos / acentos activos | `#ffffff` |
| Texto secundario | `#cccccc` / `#b5b5b5` |
| Texto atenuado / metadata | `#888888` / `#9a9a9a` |
| Estado de éxito puntual (solo confirmación de compra / botón recién agregado) | `#1b5e3d` / `#34a86e` |
| Estado de error puntual (solo alertas de error / quitar producto) | `#ef4444` sobre fondo oscuro translúcido |

## 3. Tipografía
- **Marca (`Alto Mueble`)**: `'Danfo', cursive`
- **Interfaz general**: `'Montserrat', Verdana, sans-serif`

## 4. Botones (evitar look Bootstrap crudo)
Usar siempre las clases propias definidas en `client/app/styles.css` en lugar de `btn-primary`, `btn-success` o `btn-outline-light`:
- `.btn-carpinteria-primario`: botón principal **blanco limpio con texto `#141414`**, brillo sutil en hover y elevación suave (para *Comprar ahora*, *Finalizar compra*, acciones principales).
- `.btn-carpinteria-secundario`: botón grafito oscuro (`#303030` → `#242424`) con borde `#484848` que pasa a borde `#ffffff` en hover (para *Agregar*, *Agregar al carrito*). Soporta `.estado-agregado` al confirmar.
- `.btn-carpinteria-fantasma`: botón transparente con borde `#424242` que pasa a blanco en hover (para *Ver detalle*, *Buscar pedidos*, acciones secundarias).
- `.btn-icono-peligro`: botón minimalista para eliminar ítems.
- `.btn-categoria-pill` / `.chip-filtro`: estado inactivo en `#1e1e1e` con borde `#303030`, estado `.activo` o `:hover` en fondo `#ffffff` con texto `#141414`.

## 5. Navbar y Footer
- Ambos comparten exactamente el mismo fondo `#141414` y borde `#2a2a2a`.
- Links de Navbar: hover/activo en `#ffffff` con fondo `rgba(255, 255, 255, 0.07)` y subrayado blanco animado desde el centro.
- Íconos sociales del Footer: círculos `#1e1e1e` con borde `#333333` que en hover pasan a fondo `#ffffff` e ícono `#141414`.

## 6. Cards de producto y Detalle
- El detalle de cada producto **siempre es una página dedicada** (`/productos/:id`), nunca un modal.
- Las cards usan degradado oscuro (`#1b1b1b` → `#141414`), borde `#2a2a2a`, imagen enmarcada con margen interno y esquinas redondeadas, badges tipo pill con `backdrop-filter`, precio destacado, cuotas, especificación clave y acciones limpias.
- Cada producto debe tener su propia imagen única y acorde en `client/public/img/`.

## 7. Animaciones y transiciones obligatorias
- **Ninguna alerta o notificación debe aparecer ni desaparecer de golpe**:
  - Todas las `.alert` usan la animación `alertaEntrada` y fondo oscuro translúcido acorde al sitio.
  - Las notificaciones flotantes animan entrada y salida suavemente.
- Los procesos importantes (como finalizar compra en `/carrito`) deben mostrar un progreso visual claro por etapas con tiempos cuidados antes de presentar el resultado final.

## 8. Flujo de compra y base de datos
- No se requiere login ni registro para comprar.
- Al finalizar la compra en `/carrito` se solicitan **Nombre, Apellido, Email, DNI y Celular**, registrando todo en `server/tienda.db` (`USUARIO`, `CARRITO`, `DETALLE_CARRITO`, `COMPRA`, `DETALLE_COMPRA`) y descontando `stock` en `PRODUCTO`.
