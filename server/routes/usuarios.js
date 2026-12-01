import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "../db.js";
import { firmarToken } from "../middleware/auth.js";

export const usuariosRouter = Router();

// Registro deshabilitado: solo se permite acceso mediante cuentas de administrador.
usuariosRouter.post("/register", (_req, res) => {
  return res.status(403).json({
    error: "El registro público está deshabilitado",
  });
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

  if (usuario.rol !== "admin") {
    return res.status(403).json({
      error: "Acceso denegado: este login es exclusivo para administradores",
    });
  }

  // Nunca devolvemos el hash al cliente.
  const { contrasena_hash, ...usuarioSinHash } = usuario;
  res.json({ usuario: usuarioSinHash, token: firmarToken(usuarioSinHash) });
});