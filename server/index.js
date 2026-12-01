import express from "express";
import cors from "cors";

import { productosRouter } from "./routes/productos.js";
import { usuariosRouter } from "./routes/usuarios.js";
import { carritoRouter } from "./routes/carrito.js";
import { comprasRouter } from "./routes/compras.js";
import { adminsRouter } from "./routes/admins.js";

const app = express();
const PORT = process.env.PORT ?? 3001;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/productos", productosRouter);
app.use("/api/usuarios", usuariosRouter);
app.use("/api/carrito", carritoRouter);
app.use("/api/compras", comprasRouter);
app.use("/api/admins", adminsRouter);

// Rutas de API desconocidas devuelven 404 en JSON (no HTML).
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

// Manejador de errores: cualquier throw en las rutas cae acá.
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Error interno del servidor" });
});

app.listen(PORT, () => {
  console.log(`✅ API escuchando en http://localhost:${PORT}`);
});
