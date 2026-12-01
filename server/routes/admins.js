import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "../db.js";
import { verificarToken, verificarAdmin } from "../middleware/auth.js";

export const adminsRouter = Router();

// Todas las rutas de gestión de admins requieren token válido y rol 'admin'
adminsRouter.use(verificarToken, verificarAdmin);

// Listar administradores
adminsRouter.get("/", (_req, res) => {
  const admins = db
    .prepare(
      `SELECT id_usuario, nombre, apellido, email, dni, celular, rol
       FROM USUARIO
       WHERE rol = 'admin'
       ORDER BY id_usuario ASC`
    )
    .all();

  res.json(admins);
});

// Crear nuevo administrador
adminsRouter.post("/", (req, res) => {
  const {
    nombre,
    apellido,
    email,
    contrasena,
    dni = "",
    celular = "",
  } = req.body ?? {};

  if (!nombre?.trim() || !apellido?.trim()) {
    return res
      .status(400)
      .json({ error: "Nombre y apellido son obligatorios" });
  }
  if (!email?.trim() || !email.includes("@")) {
    return res.status(400).json({ error: "Email inválido" });
  }
  if (!contrasena || String(contrasena).length < 6) {
    return res
      .status(400)
      .json({ error: "La contraseña debe tener al menos 6 caracteres" });
  }

  const emailLimpio = email.trim().toLowerCase();
  const hash = bcrypt.hashSync(String(contrasena), 10);

  try {
    const result = db
      .prepare(
        `INSERT INTO USUARIO (nombre, apellido, email, contrasena_hash, dni, celular, rol)
         VALUES (?, ?, ?, ?, ?, ?, 'admin')`
      )
      .run(
        nombre.trim(),
        apellido.trim(),
        emailLimpio,
        hash,
        String(dni ?? "").trim(),
        String(celular ?? "").trim()
      );

    const creado = db
      .prepare(
        `SELECT id_usuario, nombre, apellido, email, dni, celular, rol
         FROM USUARIO
         WHERE id_usuario = ?`
      )
      .get(result.lastInsertRowid);

    res.status(201).json(creado);
  } catch (err) {
    if (String(err.message).includes("UNIQUE")) {
      return res.status(409).json({ error: "Ese email ya está registrado" });
    }
    throw err;
  }
});

// Editar administrador (si envían 'contrasena' no vacía, actualiza el hash; si queda vacía, mantiene la actual)
adminsRouter.put("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "ID de administrador inválido" });
  }

  const existente = db
    .prepare("SELECT * FROM USUARIO WHERE id_usuario = ? AND rol = 'admin'")
    .get(id);

  if (!existente) {
    return res.status(404).json({ error: "Administrador no encontrado" });
  }

  const { nombre, apellido, email, contrasena, dni, celular } = req.body ?? {};

  if (!nombre?.trim() || !apellido?.trim()) {
    return res
      .status(400)
      .json({ error: "Nombre y apellido son obligatorios" });
  }
  if (!email?.trim() || !email.includes("@")) {
    return res.status(400).json({ error: "Email inválido" });
  }

  const emailLimpio = email.trim().toLowerCase();
  let nuevoHash = existente.contrasena_hash;

  if (contrasena && String(contrasena).trim().length > 0) {
    if (String(contrasena).trim().length < 6) {
      return res
        .status(400)
        .json({ error: "La nueva contraseña debe tener al menos 6 caracteres" });
    }
    nuevoHash = bcrypt.hashSync(String(contrasena).trim(), 10);
  }

  try {
    db.prepare(
      `UPDATE USUARIO
       SET nombre = ?, apellido = ?, email = ?, contrasena_hash = ?, dni = ?, celular = ?
       WHERE id_usuario = ? AND rol = 'admin'`
    ).run(
      nombre.trim(),
      apellido.trim(),
      emailLimpio,
      nuevoHash,
      dni !== undefined ? String(dni).trim() : (existente.dni ?? ""),
      celular !== undefined ? String(celular).trim() : (existente.celular ?? ""),
      id
    );

    const actualizado = db
      .prepare(
        `SELECT id_usuario, nombre, apellido, email, dni, celular, rol
         FROM USUARIO
         WHERE id_usuario = ?`
      )
      .get(id);

    res.json(actualizado);
  } catch (err) {
    if (String(err.message).includes("UNIQUE")) {
      return res.status(409).json({ error: "Ese email ya está en uso" });
    }
    throw err;
  }
});

// Eliminar administrador
adminsRouter.delete("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "ID de administrador inválido" });
  }

  // Evita que el admin logueado borre su propia cuenta
  if (req.usuario?.id === id) {
    return res
      .status(400)
      .json({ error: "No podés eliminar tu propia cuenta mientras estás conectado" });
  }

  const totalAdmins = db
    .prepare("SELECT COUNT(*) AS total FROM USUARIO WHERE rol = 'admin'")
    .get();

  const objetivo = db
    .prepare("SELECT id_usuario FROM USUARIO WHERE id_usuario = ? AND rol = 'admin'")
    .get(id);

  if (!objetivo) {
    return res.status(404).json({ error: "Administrador no encontrado" });
  }

  if ((totalAdmins?.total ?? 0) <= 1) {
    return res
      .status(400)
      .json({ error: "Debe quedar al menos un administrador en el sistema" });
  }

  db.prepare("DELETE FROM USUARIO WHERE id_usuario = ? AND rol = 'admin'").run(id);
  res.status(204).send();
});