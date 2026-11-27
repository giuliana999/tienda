import { useEffect, useState } from "react";
import type { Route } from "./+types/home";
import { obtenerProductos } from "~/api/productos";
import type { ProductoApi } from "~/api/productos";
import { Cargando } from "~/components/Cargando/Cargando";
import { HeroCarousel } from "~/components/HeroCarousel/HeroCarousel";
import { ProductGrid } from "~/components/ProductGrid/ProductGrid";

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

      <section className="container text-center my-5">
        <h2 className="mb-4 fw-bold">Más buscados</h2>

        {error && (
          <div className="alert alert-danger" role="alert">
            No se pudieron cargar los productos. ¿Está corriendo el backend?
          </div>
        )}

        {!error && !productos && <Cargando />}

        {!error && productos && (
          <ProductGrid productos={productos} />
        )}
      </section>
    </main>
  );
}
