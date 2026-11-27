import { ProductCard } from "~/components/ProductCard/ProductCard";
import { ProductDetailsModal } from "~/components/ProductDetailsModal/ProductDetailsModal";
import type { ProductGridProps } from "./props";

export function ProductGrid({ productos }: ProductGridProps) {
  return (
    <>
      <div className="row g-4">
        {productos.map((producto) => (
          <div className="col-12 col-md-4" key={producto.id_producto}>
            <ProductCard producto={producto} />
          </div>
        ))}
      </div>

      {productos.map((producto) => (
        <ProductDetailsModal key={producto.id_producto} producto={producto} />
      ))}
    </>
  );
}
