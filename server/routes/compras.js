import { Router } from "express";
import { db } from "../db.js";
import { verificarToken } from "../middleware/auth.js";

export const comprasRouter = Router();

// Todas las rutas de compras requieren estar logueado.
comprasRouter.use(verificarToken);

comprasRouter.get("/", (req, res) => {
  const compras = db
    .prepare(
      `SELECT c.id_compra, c.fecha, c.total
       FROM COMPRA c
       JOIN CARRITO car ON car.id_carrito = c.id_carrito
       WHERE car.id_usuario = ?
       ORDER BY c.id_compra DESC`
    )
    .all(req.usuario.id);

  res.json(compras);
});

comprasRouter.post("/", (req, res) => {
  const carrito = db
    .prepare("SELECT * FROM CARRITO WHERE id_usuario = ? AND estado = 'pendiente'")
    .get(req.usuario.id);

  if (!carrito) {
    return res.status(404).json({ error: "No tenés un carrito pendiente" });
  }

  const detalles = db
    .prepare(
      `SELECT d.id_producto, d.cantidad, p.nombre, p.precio, p.stock
       FROM DETALLE_CARRITO d
       JOIN PRODUCTO p ON p.id_producto = d.id_producto
       WHERE d.id_carrito = ?`
    )
    .all(carrito.id_carrito);

  if (detalles.length === 0) {
    return res.status(400).json({ error: "El carrito está vacío" });
  }

  // Validamos stock antes de tocar nada.
  for (const d of detalles) {
    if (d.cantidad > d.stock) {
      return res.status(409).json({
        error: `Stock insuficiente para "${d.nombre}" (quedan ${d.stock})`,
      });
    }
  }

  // Transacción: o se confirma todo, o no se guarda nada.
  db.exec("BEGIN");
  try {
    const fecha = new Date().toISOString();
    const total = detalles.reduce((acc, d) => acc + d.cantidad * d.precio, 0);

    const compra = db
      .prepare("INSERT INTO COMPRA (id_carrito, fecha, total) VALUES (?, ?, ?)")
      .run(carrito.id_carrito, fecha, total);

    const insertarDetalle = db.prepare(
      "INSERT INTO DETALLE_COMPRA (id_compra, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)"
    );
    const descontarStock = db.prepare(
      "UPDATE PRODUCTO SET stock = stock - ? WHERE id_producto = ?"
    );

    for (const d of detalles) {
      insertarDetalle.run(compra.lastInsertRowid, d.id_producto, d.cantidad, d.precio);
      descontarStock.run(d.cantidad, d.id_producto);
    }

    db.prepare("UPDATE CARRITO SET estado = 'confirmado' WHERE id_carrito = ?").run(
      carrito.id_carrito
    );

    db.exec("COMMIT");
    res.status(201).json({ id_compra: compra.lastInsertRowid, fecha, total });
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
});
