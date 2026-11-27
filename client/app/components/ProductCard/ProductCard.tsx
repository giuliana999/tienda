import type { ProductCardProps } from "./props";

export function ProductCard({ producto }: ProductCardProps) {
  return (
    <div className="card h-100">
      <img src={producto.imagen} className="card-img-top" alt={producto.nombre} />
      <div className="card-body">
        <h5 className="card-title">{producto.nombre}</h5>
        <p className="card-text">{producto.descripcion}</p>
        <div>
          <button type="button" className="btn btn-agregar">
            <i className="bi bi-cart-plus" /> Agregar al carro
          </button>
          <button
            type="button"
            className="btn btn-outline-light"
            data-bs-toggle="modal"
            data-bs-target={`#modal-${producto.id_producto}`}
          >
            <i className="bi bi-eye" /> Ver más
          </button>
        </div>
      </div>
    </div>
  );
}
