import { ProductCard } from "~/components/ProductCard/ProductCard";
import type { ProductGridProps } from "./props";

export function ProductGrid({ productos }: ProductGridProps) {
  return (
    <div className="row g-4 text-start">
      {productos.map((producto) => (
        <div className="col-12 col-sm-6 col-lg-4" key={producto.id_producto}>
          <ProductCard producto={producto} />
        </div>
      ))}
    </div>
  );
}
