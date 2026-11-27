import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "../db.js";
import { firmarToken } from "../middleware/auth.js";

export const usuariosRouter = Router();

usuariosRouter.post("/register", async (req, res) => {
  const { nombre, apellido, email, contrasena } = req.body ?? {};

  if (!nombre?.trim() || !apellido?.trim()) {
    return res
      .status(400)
      .json({ error: "Nombre y apellido son obligatorios" });
  }
  if (!email?.trim() || !email.includes("@")) {
    return res.status(400).json({ error: "Email inválido" });
  }
  if (!contrasena || contrasena.length < 6) {
    return res
      .status(400)
      .json({ error: "La contraseña debe tener al menos 6 caracteres" });
  }

  const emailLimpio = email.trim().toLowerCase();
  const hash = bcrypt.hashSync(contrasena, 10);

  try {
    const result = db
      .prepare(
        "INSERT INTO USUARIO (nombre, apellido, email, contrasena_hash) VALUES (?, ?, ?, ?)"
      )
      .run(nombre.trim(), apellido.trim(), emailLimpio, hash);

    const usuario = {
      id_usuario: result.lastInsertRowid,
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      email: emailLimpio,
    };

    res.status(201).json({ usuario, token: firmarToken(usuario) });
  } catch (err) {
    if (String(err.message).includes("UNIQUE")) {
      return res
        .status(409)
        .json({ error: "Ese email ya está registrado" });
    }
    throw err;
  }
});

usuariosRouter.post("/login", (req, res) => {
  const { email, contrasena } = req.body ?? {};

  if (!email || !contrasena) {
    return res
      .status(400)
      .json({ error: "Email y contraseña son obligatorios" });
  }

  const usuario = db
    .prepare("SELECT * FROM USUARIO WHERE email = ?")
    .get(String(email).trim().toLowerCase());

  if (!usuario || !bcrypt.compareSync(contrasena, usuario.contrasena_hash)) {
    return res
      .status(401)
      .json({ error: "Email o contraseña incorrectos" });
  }

  // Nunca devolvemos el hash al cliente.
  const { contrasena_hash, ...usuarioSinHash } = usuario;
  res.json({ usuario: usuarioSinHash, token: firmarToken(usuarioSinHash) });
});
