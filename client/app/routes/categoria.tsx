import { useEffect, useState } from "react";
import type { Route } from "./+types/categoria";
import { useParams } from "react-router";
import { obtenerProductos } from "~/api/productos";
import type { ProductoApi } from "~/api/productos";
import { obtenerCategoria } from "~/data/categorias";
import { Breadcrumb } from "~/components/Breadcrumb/Breadcrumb";
import { Cargando } from "~/components/Cargando/Cargando";
import { ProductGrid } from "~/components/ProductGrid/ProductGrid";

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

  useEffect(() => {
    if (!categoria) return;

    setProductos(null);
    setError(false);

    obtenerProductos(categoria.slug)
      .then(setProductos)
      .catch(() => setError(true));
  }, [categoria]);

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

        {!error && productos && productos.length > 0 && (
          <ProductGrid productos={productos} />
        )}
      </section>
    </main>
  );
}
