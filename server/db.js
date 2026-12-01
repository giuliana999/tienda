import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Se puede apuntar a otra base con la variable de entorno DB_PATH.
const DB_PATH = process.env.DB_PATH ?? path.join(__dirname, "tienda.db");

export const db = new DatabaseSync(DB_PATH);

db.exec("PRAGMA foreign_keys = ON;");

// Aseguramos las columnas dni y celular en USUARIO para compras sin login.
const columnasUsuario = db.prepare("PRAGMA table_info(USUARIO)").all().map((c) => c.name);
if (!columnasUsuario.includes("dni")) {
  db.exec("ALTER TABLE USUARIO ADD COLUMN dni TEXT NOT NULL DEFAULT '';");
}
if (!columnasUsuario.includes("celular")) {
  db.exec("ALTER TABLE USUARIO ADD COLUMN celular TEXT NOT NULL DEFAULT '';");
}

if (!columnasUsuario.includes("rol")) {
  db.exec("ALTER TABLE USUARIO ADD COLUMN rol TEXT NOT NULL DEFAULT 'cliente';");
}