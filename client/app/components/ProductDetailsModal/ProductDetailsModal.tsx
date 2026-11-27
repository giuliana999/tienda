import { formatearPrecio } from "~/utils/formato";
import type { ProductDetailsModalProps } from "./props";

export function ProductDetailsModal({ producto }: ProductDetailsModalProps) {
  const modalId = `modal-${producto.id_producto}`;

  return (
    <div
      className="modal fade"
      id={modalId}
      tabIndex={-1}
      aria-labelledby={`${modalId}-titulo`}
      aria-hidden="true"
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title" id={`${modalId}-titulo`}>
              {producto.nombre} - Detalles
            </h5>
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
            />
          </div>
          <div className="modal-body text-center">
            <img src={producto.imagen} className="modal-img mb-3" alt={producto.nombre} />
            <h5 className="text-success fw-bold">
              Precio: {formatearPrecio(producto.precio)}
            </h5>
            {producto.descripcion && (
              <p className="text-secondary text-start mt-3">{producto.descripcion}</p>
            )}
            {producto.detalles && (
              <p className="text-secondary text-start mt-3">
                {producto.detalles.map((detalle, index) => (
                  <span key={detalle.etiqueta}>
                    {index > 0 && <br />}
                    <strong>{detalle.etiqueta}:</strong> {detalle.texto}
                  </span>
                ))}
              </p>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">
              Cerrar
            </button>
            <button type="button" className="btn btn-agregar">
              <i className="bi bi-cart-plus" /> Agregar al carro
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
