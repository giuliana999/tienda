import { Router } from "express";
import { db } from "../db.js";

export const productosRouter = Router();

productosRouter.get("/", (req, res) => {
  const { categoria } = req.query;

  const filas = categoria
    ? db
        .prepare("SELECT * FROM PRODUCTO WHERE categoria = ? ORDER BY id_producto DESC")
        .all(String(categoria))
    : db.prepare("SELECT * FROM PRODUCTO ORDER BY id_producto DESC").all();

  // `detalles` se guarda como texto JSON; se entrega ya parseado.
  const productos = filas.map((fila) => ({
    ...fila,
    detalles: fila.detalles ? JSON.parse(fila.detalles) : null,
  }));

  res.json(productos);
});

productosRouter.get("/:id", (req, res) => {
  const producto = db
    .prepare("SELECT * FROM PRODUCTO WHERE id_producto = ?")
    .get(req.params.id);

  if (!producto) {
    return res.status(404).json({ error: "Producto no encontrado" });
  }

  res.json({
    ...producto,
    detalles: producto.detalles ? JSON.parse(producto.detalles) : null,
  });
});

// Devuelve un mensaje de error si los datos no son válidos, o null si está ok.
function validarProducto(body) {
  const { nombre, precio, stock, categoria } = body ?? {};
  if (typeof nombre !== "string" || !nombre.trim()) {
    return "El nombre es obligatorio";
  }
  if (typeof precio !== "number" || precio < 0) {
    return "El precio debe ser un número mayor o igual a 0";
  }
  if (!Number.isInteger(stock) || stock < 0) {
    return "El stock debe ser un entero mayor o igual a 0";
  }
  if (categoria !== undefined && (typeof categoria !== "string" || !categoria.trim())) {
    return "La categoría debe ser un texto no vacío";
  }
  return null;
}

productosRouter.post("/", (req, res) => {
  const error = validarProducto(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const { nombre, descripcion = null, precio, stock, categoria = "general" } = req.body;
  const result = db
    .prepare(
      "INSERT INTO PRODUCTO (nombre, descripcion, precio, stock, categoria) VALUES (?, ?, ?, ?, ?)"
    )
    .run(nombre.trim(), descripcion, precio, stock, categoria.trim());

  const producto = db
    .prepare("SELECT * FROM PRODUCTO WHERE id_producto = ?")
    .get(result.lastInsertRowid);

  res.status(201).json(producto);
});

productosRouter.put("/:id", (req, res) => {
  const existente = db
    .prepare("SELECT * FROM PRODUCTO WHERE id_producto = ?")
    .get(req.params.id);

  if (!existente) {
    return res.status(404).json({ error: "Producto no encontrado" });
  }

  const error = validarProducto(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const { nombre, descripcion = null, precio, stock, categoria = "general" } = req.body;
  db.prepare(
    "UPDATE PRODUCTO SET nombre = ?, descripcion = ?, precio = ?, stock = ?, categoria = ? WHERE id_producto = ?"
  ).run(nombre.trim(), descripcion, precio, stock, categoria.trim(), existente.id_producto);

  const producto = db
    .prepare("SELECT * FROM PRODUCTO WHERE id_producto = ?")
    .get(existente.id_producto);

  res.json(producto);
});

productosRouter.delete("/:id", (req, res) => {
  const result = db
    .prepare("DELETE FROM PRODUCTO WHERE id_producto = ?")
    .run(req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Producto no encontrado" });
  }
  res.status(204).send();
});
