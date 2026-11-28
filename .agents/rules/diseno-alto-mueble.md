---
trigger: always_on
description: Regla obligatoria del sistema de diseño de Alto Mueble (paleta blanco y oscuro, español y animaciones suaves).
---

# Regla Obligatoria — Alto Mueble

Antes de crear o modificar cualquier componente, vista, estilo o funcionalidad en este proyecto:

1. **Todo en español**: UI, textos, mensajes de error, comentarios y commits.
2. **Respetar estrictamente la paleta blanco + oscuro/grafito**:
   - Fondo principal `#1a1a1a`, superficies principales (Navbar, Footer, Cards, Filtros, Beneficios) en `#141414` con bordes `#2a2a2a`, y acentos/hovers principales en `#ffffff`.
   - No usar tonos marrones/dorados ni botones verdes/azules genéricos de Bootstrap. Usar siempre `.btn-carpinteria-primario`, `.btn-carpinteria-secundario`, `.btn-carpinteria-fantasma`, `.btn-categoria-pill` y `.chip-filtro`.
3. **Sin apariciones bruscas**: toda alerta, resultado de búsqueda o notificación debe animar su entrada/salida con suavidad.
4. **Sin modales para detalle de producto**: cada producto tiene su página dedicada `/productos/:id`.
5. **Compra sin login**: el checkout solicita Nombre, Apellido, Email, DNI y Celular y persiste en `server/tienda.db`.
6. Para la guía completa de componentes, clases y tokens, consultar `.agents/skills/diseno-alto-mueble/SKILL.md`.
