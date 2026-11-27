import type { Route } from "./+types/home";
import { HeroCarousel } from "~/components/HeroCarousel/HeroCarousel";
import { ProductGrid } from "~/components/ProductGrid/ProductGrid";
import { productosDestacados } from "~/data/productos";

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
  return (
    <main>
      <section className="container my-4">
        <HeroCarousel images={SLIDES} />
      </section>

      <section className="container text-center my-5">
        <h2 className="mb-4 fw-bold">Más buscados</h2>
        <ProductGrid productos={productosDestacados()} />
      </section>
    </main>
  );
}
