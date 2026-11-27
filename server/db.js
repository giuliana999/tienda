import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Se puede apuntar a otra base con la variable de entorno DB_PATH.
const DB_PATH = process.env.DB_PATH ?? path.join(__dirname, "tienda.db");

export const db = new DatabaseSync(DB_PATH);

db.exec("PRAGMA foreign_keys = ON;");
