import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/home";
import { obtenerProductos } from "~/api/productos";
import type { ProductoApi } from "~/api/productos";
import { Cargando } from "~/components/Cargando/Cargando";
import { HeroCarousel } from "~/components/HeroCarousel/HeroCarousel";
import { ProductGrid } from "~/components/ProductGrid/ProductGrid";
import { CATEGORIAS } from "~/data/categorias";

// "Más buscados" muestra los productos de esta categoría.
const CATEGORIA_DESTACADOS = "cajoneras";

const SLIDES = [
  { src: "/img/hero.jpg", alt: "Muebles de carpintería y diseño" },
  { src: "/img/puertas.jpg", alt: "Puertas artesanales a medida" },
  { src: "/img/sillas.jpg", alt: "Sillas y banquetas de madera" },
];

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Alto Mueble - Tienda Online" },
    { name: "description", content: "Carpintería artesanal & muebles a medida." },
  ];
}

export default function Home() {
  const [productos, setProductos] = useState<ProductoApi[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    obtenerProductos(CATEGORIA_DESTACADOS)
      .then(setProductos)
      .catch(() => setError(true));
  }, []);

  return (
    <main>
      <section className="container my-4">
        <HeroCarousel images={SLIDES} />
      </section>

      {/* Franja de diferenciales del taller */}
      <section className="container my-4">
        <div className="row g-3 franja-beneficios">
          <div className="col-6 col-lg-3">
            <div className="beneficio-item">
              <span className="beneficio-icono-circulo">
                <i className="bi bi-hammer" />
              </span>
              <div>
                <strong>Taller propio</strong>
                <span>Carpintería artesanal</span>
              </div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="beneficio-item">
              <span className="beneficio-icono-circulo">
                <i className="bi bi-credit-card" />
              </span>
              <div>
                <strong>6 cuotas sin interés</strong>
                <span>10% OFF transferencia</span>
              </div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="beneficio-item">
              <span className="beneficio-icono-circulo">
                <i className="bi bi-truck" />
              </span>
              <div>
                <strong>Envíos a todo el país</strong>
                <span>Embalaje reforzado</span>
              </div>
            </div>
          </div>
          <div className="col-6 col-lg-3">
            <div className="beneficio-item">
              <span className="beneficio-icono-circulo">
                <i className="bi bi-award" />
              </span>
              <div>
                <strong>12 meses de garantía</strong>
                <span>Directo de fábrica</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Accesos rápidos a categorías */}
      <section className="container my-4">
        <div className="barra-categorias-home">
          <span className="small text-secondary me-1">Explorar por categoría:</span>
          {CATEGORIAS.map((cat) => (
            <Link
              key={cat.slug}
              to={`/categorias/${cat.slug}`}
              className="btn-categoria-pill text-decoration-none"
            >
              {cat.nombre}
            </Link>
          ))}
        </div>
      </section>

      <section className="container text-center my-5">
        <div className="mb-4">
          <span className="eyebrow-carpinteria">Selección del taller</span>
          <h2 className="fw-bold text-white mt-1 mb-0">Más buscados</h2>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            No se pudieron cargar los productos. ¿Está corriendo el backend?
          </div>
        )}

        {!error && !productos && <Cargando />}

        {!error && productos && <ProductGrid productos={productos} />}
      </section>
    </main>
  );
}
