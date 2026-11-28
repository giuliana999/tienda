import { Router } from "express";
import { db } from "../db.js";
import { verificarToken } from "../middleware/auth.js";

export const carritoRouter = Router();

// Todas las rutas de carrito requieren estar logueado.
carritoRouter.use(verificarToken);

// Devuelve el carrito pendiente del usuario, creándolo si no existe.
function obtenerCarritoPendiente(id_usuario) {
  let carrito = db
    .prepare("SELECT * FROM CARRITO WHERE id_usuario = ? AND estado = 'pendiente'")
    .get(id_usuario);

  if (!carrito) {
    const fecha = new Date().toISOString();
    const result = db
      .prepare("INSERT INTO CARRITO (id_usuario, fecha, estado) VALUES (?, ?, 'pendiente')")
      .run(id_usuario, fecha);

    carrito = db
      .prepare("SELECT * FROM CARRITO WHERE id_carrito = ?")
      .get(result.lastInsertRowid);
  }
  return carrito;
}

function obtenerDetalles(id_carrito) {
  return db
    .prepare(
      `SELECT d.id_detalle, d.id_producto, d.cantidad,
              p.nombre, p.precio, p.imagen, p.stock, p.categoria,
              (d.cantidad * p.precio) AS subtotal
       FROM DETALLE_CARRITO d
       JOIN PRODUCTO p ON p.id_producto = d.id_producto
       WHERE d.id_carrito = ?
       ORDER BY d.id_detalle`
    )
    .all(id_carrito);
}

carritoRouter.get("/", (req, res) => {
  const carrito = obtenerCarritoPendiente(req.usuario.id);
  res.json({ ...carrito, productos: obtenerDetalles(carrito.id_carrito) });
});

carritoRouter.post("/productos", (req, res) => {
  const { id_producto, cantidad = 1 } = req.body ?? {};

  if (!Number.isInteger(cantidad) || cantidad <= 0) {
    return res.status(400).json({ error: "La cantidad debe ser un entero mayor a 0" });
  }

  const producto = db
    .prepare("SELECT * FROM PRODUCTO WHERE id_producto = ?")
    .get(id_producto);

  if (!producto) {
    return res.status(404).json({ error: "Producto no encontrado" });
  }

  const carrito = obtenerCarritoPendiente(req.usuario.id);

  // Si ya está en el carrito, acumulamos la cantidad.
  const existente = db
    .prepare(
      "SELECT cantidad FROM DETALLE_CARRITO WHERE id_carrito = ? AND id_producto = ?"
    )
    .get(carrito.id_carrito, producto.id_producto);

  const cantidadFinal = (existente?.cantidad ?? 0) + cantidad;

  if (cantidadFinal > producto.stock) {
    return res.status(409).json({
      error: `Stock insuficiente: quedan ${producto.stock} unidades de "${producto.nombre}"`,
    });
  }

  if (existente) {
    db.prepare(
      "UPDATE DETALLE_CARRITO SET cantidad = ? WHERE id_carrito = ? AND id_producto = ?"
    ).run(cantidadFinal, carrito.id_carrito, producto.id_producto);
  } else {
    db.prepare(
      "INSERT INTO DETALLE_CARRITO (id_carrito, id_producto, cantidad) VALUES (?, ?, ?)"
    ).run(carrito.id_carrito, producto.id_producto, cantidad);
  }

  res.status(201).json({ ...carrito, productos: obtenerDetalles(carrito.id_carrito) });
});

carritoRouter.put("/productos/:id_producto", (req, res) => {
  const carrito = obtenerCarritoPendiente(req.usuario.id);
  const { cantidad } = req.body ?? {};

  if (!Number.isInteger(cantidad) || cantidad <= 0) {
    return res.status(400).json({ error: "La cantidad debe ser un entero mayor a 0" });
  }

  const detalle = db
    .prepare(
      "SELECT * FROM DETALLE_CARRITO WHERE id_carrito = ? AND id_producto = ?"
    )
    .get(carrito.id_carrito, req.params.id_producto);

  if (!detalle) {
    return res.status(404).json({ error: "Ese producto no está en el carrito" });
  }

  const producto = db
    .prepare("SELECT * FROM PRODUCTO WHERE id_producto = ?")
    .get(detalle.id_producto);

  if (cantidad > producto.stock) {
    return res.status(409).json({
      error: `Stock insuficiente: quedan ${producto.stock} unidades de "${producto.nombre}"`,
    });
  }

  db.prepare(
    "UPDATE DETALLE_CARRITO SET cantidad = ? WHERE id_detalle = ?"
  ).run(cantidad, detalle.id_detalle);

  res.json({ ...carrito, productos: obtenerDetalles(carrito.id_carrito) });
});

carritoRouter.delete("/productos/:id_producto", (req, res) => {
  const carrito = obtenerCarritoPendiente(req.usuario.id);

  const result = db
    .prepare(
      "DELETE FROM DETALLE_CARRITO WHERE id_carrito = ? AND id_producto = ?"
    )
    .run(carrito.id_carrito, req.params.id_producto);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Ese producto no está en el carrito" });
  }

  res.json({ ...carrito, productos: obtenerDetalles(carrito.id_carrito) });
});
