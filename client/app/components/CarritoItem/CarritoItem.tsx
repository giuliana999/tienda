import { formatearPrecio } from "~/utils/formato";
import type { CarritoItemProps } from "./props";

export function CarritoItem({
  item,
  onCambiarCantidad,
  onQuitar,
}: CarritoItemProps) {
  const maxCantidad = Math.max(1, Math.min(item.stock, 10));

  return (
    <article className="linea-item">
      <div className="item-media am-thumb">
        <img src={item.imagen} alt={item.nombre} />
      </div>

      <div className="item-info">
        <span className="item-cat">{item.categoria}</span>
        <h2 className="item-title">{item.nombre}</h2>
        <p className="item-meta">{item.variante}</p>
        <div className="item-dispo">
          <span className="punto" aria-hidden="true" />
          {item.stock > 0 ? "En stock" : "Sin stock"}
          <span className="separador" aria-hidden="true">
            ·
          </span>
          <span className="entrega">{item.entrega}</span>
        </div>
        <div className="item-precio-unit">
          {formatearPrecio(item.precio)} <small>c/u</small>
        </div>
      </div>

      <div className="item-cantidad">
        <div className="qty" role="group" aria-label={`Cantidad de ${item.nombre}`}>
          <button
            type="button"
            onClick={() => onCambiarCantidad(item.idProducto, item.cantidad - 1)}
            disabled={item.cantidad <= 1}
            aria-label="Restar uno"
          >
            <i className="bi bi-dash" />
          </button>
          <input
            type="number"
            min={1}
            max={maxCantidad}
            step={1}
            value={item.cantidad}
            inputMode="numeric"
            aria-label="Cantidad"
            onChange={(event) =>
              onCambiarCantidad(item.idProducto, Number(event.target.value))
            }
          />
          <button
            type="button"
            onClick={() => onCambiarCantidad(item.idProducto, item.cantidad + 1)}
            disabled={item.cantidad >= maxCantidad}
            aria-label="Sumar uno"
          >
            <i className="bi bi-plus" />
          </button>
        </div>
      </div>

      <div className="item-subtotal">
        {formatearPrecio(item.precio * item.cantidad)}
      </div>

      <button
        type="button"
        className="item-quitar"
        onClick={() => onQuitar(item.idProducto)}
        aria-label={`Quitar ${item.nombre} del carrito`}
      >
        <i className="bi bi-trash3" />
      </button>
    </article>
  );
}
