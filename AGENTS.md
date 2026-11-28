# Instrucciones del Proyecto — Alto Mueble

Este archivo es leído automáticamente por cualquier agente de IA antes de interactuar con el repositorio.

## Reglas Obligatorias

1. **Idioma**: Todo el contenido del proyecto (interfaz, textos, documentación, comentarios y mensajes de commit) debe estar en **español**.
2. **Sistema de Diseño (obligatorio en cada cambio de UI)**:
   - Leer y respetar siempre la skill de diseño en `.agents/skills/diseno-alto-mueble/SKILL.md`.
   - Mantener la estética **monocromática oscuro y blanco** del proyecto:
     - Fondo de página `#1a1a1a`.
     - Navbar, Footer, barra de filtros, beneficios y base de cards en `#141414` con bordes `#2a2a2a`.
     - Botones principales en blanco limpio (`.btn-carpinteria-primario`), secundarios en grafito oscuro (`.btn-carpinteria-secundario`) y fantasma (`.btn-carpinteria-fantasma`). Evitar el estilo genérico de Bootstrap (`btn-primary`, `btn-success`, alertas claras).
     - Hovers en Navbar, Footer y filtros en blanco limpio (`#ffffff`).
   - Todas las alertas, notificaciones y procesos (como búsqueda de pedidos o finalización de compra) deben tener **transiciones y animaciones suaves**, nunca aparecer de golpe.
   - El detalle de producto es siempre una vista dedicada (`/productos/:id`), nunca un modal.
3. **Arquitectura y Datos**:
   - Backend en `server/` (Express + `node:sqlite` sobre `server/tienda.db`).
   - Frontend en `client/` (React Router v8 + Vite + Bootstrap grid + `client/app/styles.css`).
   - Las compras funcionan **sin login**: el carrito solicita Nombre, Apellido, Email, DNI y Celular al finalizar y guarda la transacción en `server/tienda.db`.
   - Inicio rápido en Windows mediante `start.bat`.
