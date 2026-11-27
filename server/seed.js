// Uso: npm run seed (solo inserta si las tablas están vacías).
import bcrypt from "bcryptjs";
import { db } from "./db.js";

const PRODUCTOS = [
  ["Mesa de madera maciza", "Mesa de 4 puestos en pino tratado, medida 1.40 x 0.80 m.", 250000, 5],
  ["Silla de roble", "Silla artesanal de roble con asiento tapizado.", 85000, 12],
  ["Repisa flotante", "Repisa de pared 90 cm, soporta hasta 15 kg.", 45000, 20],
  ["Banco de cocina", "Banco largo de madera maciza, 1.20 m.", 95000, 8],
  ["Mesa de luz", "Mesa de luz con cajón, madera lustrada.", 78000, 10],
  ["Perchero de pie", "Perchero de madera con base estable, 1.70 m.", 62000, 6],
  ["Cajonera de despacho", "Cajonera de 3 cajones con rieles metálicos.", 130000, 4],
  ["Tabla de picar", "Tabla de quebracho colorado, 40 x 25 cm.", 18000, 30],
];

const productosCount = db.prepare("SELECT COUNT(*) AS n FROM PRODUCTO").get();
if (productosCount.n > 0) {
  console.log("Ya hay productos cargados, no se vuelve a sembrar.");
} else {
  const insertar = db.prepare(
    "INSERT INTO PRODUCTO (nombre, descripcion, precio, stock) VALUES (?, ?, ?, ?)"
  );
  for (const p of PRODUCTOS) insertar.run(...p);
  console.log(`Insertados ${PRODUCTOS.length} productos de ejemplo.`);
}

const DEMO_EMAIL = "demo@carpinteria.com";
const usuarioExiste = db.prepare("SELECT 1 FROM USUARIO WHERE email = ?").get(DEMO_EMAIL);
if (!usuarioExiste) {
  const hash = bcrypt.hashSync("demo1234", 10);
  db.prepare(
    "INSERT INTO USUARIO (nombre, apellido, email, contrasena_hash) VALUES (?, ?, ?, ?)"
  ).run("Usuario", "Demo", DEMO_EMAIL, hash);
  console.log(`Usuario demo creado: ${DEMO_EMAIL} / demo1234`);
} else {
  console.log("El usuario demo ya existe.");
}
