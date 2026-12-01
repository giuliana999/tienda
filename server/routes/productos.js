import { Router } from "express";
import { db } from "../db.js";
import { verificarToken, verificarAdmin } from "../middleware/auth.js";

export const productosRouter = Router();

function parsearProducto(fila) {
  if (!fila) return null;
  let detallesParseados = null;
  if (fila.detalles) {
    try {
      detallesParseados =
        typeof fila.detalles === "string"
          ? JSON.parse(fila.detalles)
          : fila.detalles;
    } catch {
      detallesParseados = fila.detalles;
    }
  }
  return {
    ...fila,
    detalles: detallesParseados,
  };
}

function serializarDetalles(detalles) {
  if (!detalles) return null;
  if (Array.isArray(detalles) && detalles.length === 0) return null;
  return typeof detalles === "string" ? detalles : JSON.stringify(detalles);
}

productosRouter.get("/", (req, res) => {
  const { categoria } = req.query;

  const filas = categoria
    ? db
        .prepare(
          "SELECT * FROM PRODUCTO WHERE categoria = ? ORDER BY id_producto DESC"
        )
        .all(String(categoria))
    : db.prepare("SELECT * FROM PRODUCTO ORDER BY id_producto DESC").all();

  res.json(filas.map(parsearProducto));
});

productosRouter.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "ID de producto inválido" });
  }

  const producto = db
    .prepare("SELECT * FROM PRODUCTO WHERE id_producto = ?")
    .get(id);

  if (!producto) {
    return res.status(404).json({ error: "Producto no encontrado" });
  }

  res.json(parsearProducto(producto));
});

// Devuelve un mensaje de error si los datos no son válidos, o null si está ok.
function validarProducto(body) {
  const { nombre, precio, stock, categoria } = body ?? {};
  if (typeof nombre !== "string" || !nombre.trim()) {
    return "El nombre es obligatorio";
  }
  if (typeof precio !== "number" || Number.isNaN(precio) || precio < 0) {
    return "El precio debe ser un número mayor o igual a 0";
  }
  if (!Number.isInteger(stock) || stock < 0) {
    return "El stock debe ser un entero mayor o igual a 0";
  }
  if (
    categoria !== undefined &&
    (typeof categoria !== "string" || !categoria.trim())
  ) {
    return "La categoría debe ser un texto no vacío";
  }
  return null;
}

productosRouter.post("/", verificarToken, verificarAdmin, (req, res) => {
  const error = validarProducto(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const {
    nombre,
    descripcion = null,
    precio,
    stock,
    categoria = "general",
    imagen = "",
    detalles = null,
  } = req.body;

  const result = db
    .prepare(
      `INSERT INTO PRODUCTO (nombre, descripcion, precio, stock, categoria, imagen, detalles)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      nombre.trim(),
      descripcion ?? null,
      precio,
      stock,
      categoria.trim(),
      typeof imagen === "string" ? imagen.trim() : "",
      serializarDetalles(detalles)
    );

  const producto = db
    .prepare("SELECT * FROM PRODUCTO WHERE id_producto = ?")
    .get(result.lastInsertRowid);

  res.status(201).json(parsearProducto(producto));
});

productosRouter.put("/:id", verificarToken, verificarAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "ID de producto inválido" });
  }

  const existente = db
    .prepare("SELECT * FROM PRODUCTO WHERE id_producto = ?")
    .get(id);

  if (!existente) {
    return res.status(404).json({ error: "Producto no encontrado" });
  }

  const error = validarProducto(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const {
    nombre,
    descripcion = null,
    precio,
    stock,
    categoria = "general",
    imagen,
    detalles,
  } = req.body;

  const nuevaImagen =
    typeof imagen === "string" ? imagen.trim() : (existente.imagen ?? "");
  const nuevosDetalles =
    detalles !== undefined ? serializarDetalles(detalles) : existente.detalles;

  db.prepare(
    `UPDATE PRODUCTO
     SET nombre = ?, descripcion = ?, precio = ?, stock = ?, categoria = ?, imagen = ?, detalles = ?
     WHERE id_producto = ?`
  ).run(
    nombre.trim(),
    descripcion ?? null,
    precio,
    stock,
    categoria.trim(),
    nuevaImagen,
    nuevosDetalles,
    existente.id_producto
  );

  const producto = db
    .prepare("SELECT * FROM PRODUCTO WHERE id_producto = ?")
    .get(existente.id_producto);

  res.json(parsearProducto(producto));
});

productosRouter.delete("/:id", verificarToken, verificarAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "ID de producto inválido" });
  }

  const result = db
    .prepare("DELETE FROM PRODUCTO WHERE id_producto = ?")
    .run(id);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Producto no encontrado" });
  }
  res.status(204).send();
});