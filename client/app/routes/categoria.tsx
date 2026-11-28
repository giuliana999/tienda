import { useEffect, useMemo, useRef, useState } from "react";
import type { Route } from "./+types/categoria";
import { Link, useParams } from "react-router";
import { obtenerProductos } from "~/api/productos";
import type { ProductoApi } from "~/api/productos";
import { CATEGORIAS, obtenerCategoria } from "~/data/categorias";
import { Breadcrumb } from "~/components/Breadcrumb/Breadcrumb";
import { Cargando } from "~/components/Cargando/Cargando";
import { ProductGrid } from "~/components/ProductGrid/ProductGrid";

type Orden = "recientes" | "precio-asc" | "precio-desc" | "nombre";

const OPCIONES_ORDEN: { valor: Orden; etiqueta: string; icono: string }[] = [
  { valor: "recientes", etiqueta: "Destacados", icono: "bi-stars" },
  { valor: "precio-asc", etiqueta: "Precio: menor a mayor", icono: "bi-sort-numeric-down" },
  { valor: "precio-desc", etiqueta: "Precio: mayor a menor", icono: "bi-sort-numeric-up" },
  { valor: "nombre", etiqueta: "Nombre: A - Z", icono: "bi-sort-alpha-down" },
];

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
  const [ordenAbierto, setOrdenAbierto] = useState(false);
  const [soloConStock, setSoloConStock] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ordenAbierto) return;
    function alHacerClicAfuera(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOrdenAbierto(false);
      }
    }
    function alPresionarEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setOrdenAbierto(false);
    }
    document.addEventListener("mousedown", alHacerClicAfuera);
    document.addEventListener("keydown", alPresionarEscape);
    return () => {
      document.removeEventListener("mousedown", alHacerClicAfuera);
      document.removeEventListener("keydown", alPresionarEscape);
    };
  }, [ordenAbierto]);

  useEffect(() => {
    if (!categoria) return;

    setProductos(null);
    setError(false);
    setBusqueda("");
    setOrden("recientes");
    setOrdenAbierto(false);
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
              <div className="dropdown-orden" ref={dropdownRef}>
                <button
                  type="button"
                  className={`dropdown-orden-trigger${ordenAbierto ? " abierto" : ""}`}
                  onClick={() => setOrdenAbierto((v) => !v)}
                  aria-haspopup="listbox"
                  aria-expanded={ordenAbierto}
                >
                  <span className="d-flex align-items-center gap-2 text-truncate">
                    <i className="bi bi-arrow-down-up text-secondary" />
                    <span className="text-secondary small">Ordenar:</span>
                    <strong className="text-white fw-semibold text-truncate">
                      {OPCIONES_ORDEN.find((o) => o.valor === orden)?.etiqueta}
                    </strong>
                  </span>
                  <i
                    className={`bi bi-chevron-down dropdown-orden-flecha${ordenAbierto ? " rotada" : ""}`}
                  />
                </button>

                {ordenAbierto && (
                  <ul className="dropdown-orden-menu" role="listbox">
                    {OPCIONES_ORDEN.map((opcion) => {
                      const activa = opcion.valor === orden;
                      return (
                        <li key={opcion.valor} role="option" aria-selected={activa}>
                          <button
                            type="button"
                            className={`dropdown-orden-item${activa ? " activo" : ""}`}
                            onClick={() => {
                              setOrden(opcion.valor);
                              setOrdenAbierto(false);
                            }}
                          >
                            <span className="d-flex align-items-center gap-2">
                              <i className={`bi ${opcion.icono}`} />
                              <span>{opcion.etiqueta}</span>
                            </span>
                            {activa && <i className="bi bi-check2" />}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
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
