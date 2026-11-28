import { Router } from "express";
import { db } from "../db.js";
import { verificarToken } from "../middleware/auth.js";

export const comprasRouter = Router();

// Checkout directo sin login: guarda o actualiza al comprador en USUARIO
// y registra CARRITO + DETALLE_CARRITO + COMPRA + DETALLE_COMPRA en una transacción.
comprasRouter.post("/checkout", (req, res) => {
  const { cliente, items } = req.body ?? {};
  const { nombre, apellido, email, dni, celular } = cliente ?? {};

  if (!nombre?.trim() || !apellido?.trim()) {
    return res.status(400).json({ error: "El nombre y apellido son obligatorios" });
  }
  if (!email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: "Ingresá un correo electrónico válido" });
  }
  const dniLimpio = String(dni ?? "").replace(/\D/g, "");
  if (dniLimpio.length < 7 || dniLimpio.length > 9) {
    return res.status(400).json({ error: "Ingresá un DNI válido (7 a 9 números)" });
  }
  const celularLimpio = String(celular ?? "").trim();
  if (celularLimpio.replace(/\D/g, "").length < 8) {
    return res.status(400).json({ error: "Ingresá un número de celular válido" });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "El carrito está vacío" });
  }

  // Validamos cada producto contra la base de datos y verificamos stock.
  const productosValidados = [];
  for (const item of items) {
    const idProducto = Number(item?.id_producto);
    const cantidad = Number(item?.cantidad);

    if (!Number.isInteger(idProducto) || !Number.isInteger(cantidad) || cantidad <= 0) {
      return res.status(400).json({ error: "Datos de producto o cantidad inválidos" });
    }

    const producto = db
      .prepare("SELECT id_producto, nombre, precio, stock, imagen FROM PRODUCTO WHERE id_producto = ?")
      .get(idProducto);

    if (!producto) {
      return res.status(404).json({ error: `El producto #${idProducto} no existe` });
    }
    if (cantidad > producto.stock) {
      return res.status(409).json({
        error: `Stock insuficiente para "${producto.nombre}" (quedan ${producto.stock} unidades)`,
      });
    }

    productosValidados.push({
      id_producto: producto.id_producto,
      nombre: producto.nombre,
      precio: producto.precio,
      imagen: producto.imagen,
      cantidad,
      subtotal: producto.precio * cantidad,
    });
  }

  const emailLimpio = email.trim().toLowerCase();
  const fecha = new Date().toISOString();
  const total = productosValidados.reduce((acc, p) => acc + p.subtotal, 0);

  db.exec("BEGIN");
  try {
    let usuario = db
      .prepare("SELECT id_usuario FROM USUARIO WHERE email = ?")
      .get(emailLimpio);

    let idUsuario;
    if (usuario) {
      idUsuario = usuario.id_usuario;
      db.prepare(
        "UPDATE USUARIO SET nombre = ?, apellido = ?, dni = ?, celular = ? WHERE id_usuario = ?"
      ).run(nombre.trim(), apellido.trim(), dniLimpio, celularLimpio, idUsuario);
    } else {
      const nuevoUsuario = db
        .prepare(
          "INSERT INTO USUARIO (nombre, apellido, email, dni, celular, contrasena_hash) VALUES (?, ?, ?, ?, ?, '')"
        )
        .run(nombre.trim(), apellido.trim(), emailLimpio, dniLimpio, celularLimpio);
      idUsuario = Number(nuevoUsuario.lastInsertRowid);
    }

    const carrito = db
      .prepare("INSERT INTO CARRITO (id_usuario, fecha, estado) VALUES (?, ?, 'confirmado')")
      .run(idUsuario, fecha);
    const idCarrito = Number(carrito.lastInsertRowid);

    const insertarDetalleCarrito = db.prepare(
      "INSERT INTO DETALLE_CARRITO (id_carrito, id_producto, cantidad) VALUES (?, ?, ?)"
    );
    for (const p of productosValidados) {
      insertarDetalleCarrito.run(idCarrito, p.id_producto, p.cantidad);
    }

    const compra = db
      .prepare("INSERT INTO COMPRA (id_carrito, fecha, total) VALUES (?, ?, ?)")
      .run(idCarrito, fecha, total);
    const idCompra = Number(compra.lastInsertRowid);

    const insertarDetalleCompra = db.prepare(
      "INSERT INTO DETALLE_COMPRA (id_compra, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)"
    );
    const descontarStock = db.prepare(
      "UPDATE PRODUCTO SET stock = stock - ? WHERE id_producto = ?"
    );

    for (const p of productosValidados) {
      insertarDetalleCompra.run(idCompra, p.id_producto, p.cantidad, p.precio);
      descontarStock.run(p.cantidad, p.id_producto);
    }

    db.exec("COMMIT");

    res.status(201).json({
      id_compra: idCompra,
      fecha,
      total,
      cliente: {
        id_usuario: idUsuario,
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        email: emailLimpio,
        dni: dniLimpio,
        celular: celularLimpio,
      },
      items: productosValidados,
    });
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
});

// Consultar compras realizadas por email o DNI (sin necesidad de login).
comprasRouter.get("/consultar", (req, res) => {
  const email = String(req.query.email ?? "").trim().toLowerCase();
  const dni = String(req.query.dni ?? "").replace(/\D/g, "");

  if (!email && !dni) {
    return res.status(400).json({ error: "Ingresá tu email o DNI para consultar tus compras" });
  }

  const compras = db
    .prepare(
      `SELECT c.id_compra, c.fecha, c.total,
              u.nombre, u.apellido, u.email, u.dni, u.celular
       FROM COMPRA c
       JOIN CARRITO car ON car.id_carrito = c.id_carrito
       JOIN USUARIO u ON u.id_usuario = car.id_usuario
       WHERE (? != '' AND LOWER(u.email) = ?)
          OR (? != '' AND u.dni = ?)
       ORDER BY c.id_compra DESC`
    )
    .all(email, email, dni, dni);

  const obtenerItems = db.prepare(
    `SELECT dc.id_producto, dc.cantidad, dc.precio_unitario,
            p.nombre, p.imagen
     FROM DETALLE_COMPRA dc
     JOIN PRODUCTO p ON p.id_producto = dc.id_producto
     WHERE dc.id_compra = ?`
  );

  const resultado = compras.map((c) => ({
    ...c,
    items: obtenerItems.all(c.id_compra),
  }));

  res.json(resultado);
});

// Rutas autenticadas heredadas (se mantienen por compatibilidad).
comprasRouter.get("/", verificarToken, (req, res) => {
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

comprasRouter.post("/", verificarToken, (req, res) => {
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

  for (const d of detalles) {
    if (d.cantidad > d.stock) {
      return res.status(409).json({
        error: `Stock insuficiente para "${d.nombre}" (quedan ${d.stock})`,
      });
    }
  }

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
