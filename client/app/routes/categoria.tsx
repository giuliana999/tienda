import { useEffect, useMemo, useState } from "react";
import type { Route } from "./+types/categoria";
import { Link, useParams } from "react-router";
import { obtenerProductos } from "~/api/productos";
import type { ProductoApi } from "~/api/productos";
import { CATEGORIAS, obtenerCategoria } from "~/data/categorias";
import { Breadcrumb } from "~/components/Breadcrumb/Breadcrumb";
import { Cargando } from "~/components/Cargando/Cargando";
import { ProductGrid } from "~/components/ProductGrid/ProductGrid";

type Orden = "recientes" | "precio-asc" | "precio-desc" | "nombre";

export function meta({ params }: Route.MetaArgs) {
  const categoria = obtenerCategoria(params.slug);
  return [
    { title: `${categoria?.nombre ?? "Categoría"} - Alto Mueble` },
    {
      name: "description",
      content: "Carpintería artesanal & muebles a medida.",
    },
  ];
}

export default function Categoria() {
  const { slug } = useParams();
  const categoria = obtenerCategoria(slug);

  const [productos, setProductos] = useState<ProductoApi[] | null>(null);
  const [error, setError] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [orden, setOrden] = useState<Orden>("recientes");
  const [soloConStock, setSoloConStock] = useState(false);

  useEffect(() => {
    if (!categoria) return;

    setProductos(null);
    setError(false);
    setBusqueda("");
    setOrden("recientes");
    setSoloConStock(false);

    obtenerProductos(categoria.slug)
      .then(setProductos)
      .catch(() => setError(true));
  }, [categoria]);

  const productosFiltrados = useMemo(() => {
    if (!productos) return [];
    const texto = busqueda.trim().toLowerCase();

    const filtrados = productos.filter((p) => {
      if (soloConStock && p.stock <= 0) return false;
      if (!texto) return true;
      return (
        p.nombre.toLowerCase().includes(texto) ||
        (p.descripcion ?? "").toLowerCase().includes(texto)
      );
    });

    const copia = [...filtrados];
    if (orden === "precio-asc") copia.sort((a, b) => a.precio - b.precio);
    if (orden === "precio-desc") copia.sort((a, b) => b.precio - a.precio);
    if (orden === "nombre") copia.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    return copia;
  }, [productos, busqueda, orden, soloConStock]);

  if (!categoria) {
    throw new Response("Categoría no encontrada", { status: 404 });
  }

  return (
    <main>
      <section className="container my-5">
        <Breadcrumb
          items={[
            { etiqueta: "Inicio", to: "/" },
            { etiqueta: categoria.nombre },
          ]}
        />

        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-2 mb-4">
          <div>
            <span className="eyebrow-carpinteria">Catálogo del taller</span>
            <h1 className="h2 fw-bold text-white mt-1 mb-0">{categoria.titulo}</h1>
          </div>
          {productos && (
            <span className="small text-secondary">
              Mostrando <strong className="text-white">{productosFiltrados.length}</strong>{" "}
              de {productos.length}{" "}
              {productos.length === 1 ? "producto" : "productos"}
            </span>
          )}
        </div>

        {/* Barra de categorías + filtros */}
        <div className="barra-filtros">
          <div className="d-flex flex-wrap gap-2 pb-3 mb-3 border-bottom border-dark">
            {CATEGORIAS.map((cat) => (
              <Link
                key={cat.slug}
                to={`/categorias/${cat.slug}`}
                className={`btn-categoria-pill text-decoration-none${cat.slug === categoria.slug ? " activo" : ""}`}
              >
                {cat.nombre}
              </Link>
            ))}
          </div>

          <div className="row g-2 align-items-center">
            <div className="col-md-5">
              <div className="filtro-busqueda-wrap">
                <i className="bi bi-search filtro-busqueda-icono" />
                <input
                  type="text"
                  className="form-control form-control-oscuro filtro-busqueda-input"
                  placeholder={`Buscar en ${categoria.nombre.toLowerCase()}...`}
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
                {busqueda && (
                  <button
                    type="button"
                    className="filtro-busqueda-limpiar"
                    onClick={() => setBusqueda("")}
                    aria-label="Limpiar búsqueda"
                  >
                    <i className="bi bi-x-lg" />
                  </button>
                )}
              </div>
            </div>

            <div className="col-sm-6 col-md-4">
              <select
                className="form-select select-oscuro"
                value={orden}
                onChange={(e) => setOrden(e.target.value as Orden)}
                aria-label="Ordenar productos"
              >
                <option value="recientes">Ordenar: Destacados</option>
                <option value="precio-asc">Precio: menor a mayor</option>
                <option value="precio-desc">Precio: mayor a menor</option>
                <option value="nombre">Nombre: A - Z</option>
              </select>
            </div>

            <div className="col-sm-6 col-md-3 d-flex justify-content-md-end">
              <button
                type="button"
                className={`chip-filtro w-100 justify-content-center${soloConStock ? " activo" : ""}`}
                onClick={() => setSoloConStock((v) => !v)}
              >
                <i className={`bi ${soloConStock ? "bi-check-circle-fill" : "bi-funnel"}`} />
                Solo disponibles
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            No se pudieron cargar los productos. ¿Está corriendo el backend?
          </div>
        )}

        {!error && !productos && <Cargando />}

        {!error && productos && productos.length === 0 && (
          <div className="alert alert-info" role="alert">
            No hay productos en esta categoría todavía.
          </div>
        )}

        {!error && productos && productos.length > 0 && productosFiltrados.length === 0 && (
          <div className="alert alert-secondary d-flex justify-content-between align-items-center flex-wrap gap-2" role="alert">
            <span>No encontramos muebles que coincidan con tu filtro.</span>
            <button
              type="button"
              className="btn-carpinteria-fantasma"
              onClick={() => {
                setBusqueda("");
                setSoloConStock(false);
                setOrden("recientes");
              }}
            >
              Limpiar filtros
            </button>
          </div>
        )}

        {!error && productos && productosFiltrados.length > 0 && (
          <ProductGrid productos={productosFiltrados} />
        )}
      </section>
    </main>
  );
}
