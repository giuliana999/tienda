import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET ?? "secreto-de-desarrollo-cambiar";

export function firmarToken(usuario) {
  return jwt.sign(
    {
      id: usuario.id_usuario,
      email: usuario.email,
      rol: usuario.rol ?? "cliente",
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export function verificarToken(req, res, next) {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "Falta el token de autenticación" });
  }

  try {
    // Queda disponible como req.usuario en las rutas protegidas: { id, email, rol }
    req.usuario = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: "Token inválido o expirado" });
  }
}

export function verificarAdmin(req, res, next) {
  if (!req.usuario) {
    return res.status(401).json({ error: "No autenticado" });
  }

  if (req.usuario.rol !== "admin") {
    return res.status(403).json({
      error: "Acceso denegado: se requieren permisos de administrador",
    });
  }

  next();
}