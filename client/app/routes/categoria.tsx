import type { Route } from "./+types/categoria";
import { useParams } from "react-router";
import { Breadcrumb } from "~/components/Breadcrumb/Breadcrumb";
import { ProductGrid } from "~/components/ProductGrid/ProductGrid";
import { obtenerCategoria } from "~/data/categorias";
import { productosPorCategoria } from "~/data/productos";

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

  if (!categoria) {
    throw new Response("Categoría no encontrada", { status: 404 });
  }

  return (
    <main>
      <section className="container text-center my-5">
        <Breadcrumb
          items={[
            { etiqueta: "Inicio", to: "/" },
            { etiqueta: categoria.nombre },
          ]}
        />

        <h2 className="mb-4 fw-bold">{categoria.titulo}</h2>

        <ProductGrid productos={productosPorCategoria(categoria.slug)} />
      </section>
    </main>
  );
}
