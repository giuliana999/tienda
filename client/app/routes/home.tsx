import { useEffect, useState } from "react";
import type { Route } from "./+types/home";

type Producto = {
  id_producto: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  stock: number;
};

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Carpintería CILSA — Tienda" },
    { name: "description", content: "Muebles de madera artesanales" },
  ];
}

export default function Home() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/productos")
      .then((res) => {
        if (!res.ok) throw new Error("No se pudieron cargar los productos");
        return res.json();
      })
      .then(setProductos)
      .catch((err: Error) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container">
          <span className="navbar-brand mb-0 h1">🪵 Carpintería CILSA</span>
        </div>
      </nav>

      <header className="bg-light border-bottom py-5 mb-4">
        <div className="container">
          <h1 className="display-5 fw-bold">Nuestros productos</h1>
          <p className="lead text-body-secondary mb-0">
            Muebles de madera artesanales, hechos a mano.
          </p>
        </div>
      </header>

      <main className="container pb-5">
        {cargando && (
          <div className="text-center py-5">
            <div className="spinner-border text-secondary" role="status" />
            <p className="mt-3 text-body-secondary">Cargando productos…</p>
          </div>
        )}

        {error && (
          <div className="alert alert-danger" role="alert">
            {error} ¿Está corriendo el backend? (npm run dev)
          </div>
        )}

        {!cargando && !error && productos.length === 0 && (
          <div className="alert alert-info" role="alert">
            Todavía no hay productos. Corré <code>npm run seed</code> para
            cargar datos de ejemplo.
          </div>
        )}

        <div className="row g-4">
          {productos.map((p) => (
            <div className="col-12 col-sm-6 col-lg-3" key={p.id_producto}>
              <div className="card h-100 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title">{p.nombre}</h5>
                  <p className="card-text text-body-secondary small">
                    {p.descripcion}
                  </p>
                </div>
                <div className="card-footer bg-white d-flex justify-content-between align-items-center">
                  <span className="fw-bold">
                    ${p.precio.toLocaleString("es-AR")}
                  </span>
                  <span
                    className={`badge ${p.stock > 0 ? "text-bg-success" : "text-bg-danger"}`}
                  >
                    {p.stock > 0 ? `${p.stock} en stock` : "Sin stock"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
