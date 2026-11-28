import { useState } from "react";
import { Link } from "react-router";
import { useCart } from "~/context/CartContext";
import { obtenerCategoria } from "~/data/categorias";
import { formatearPrecio } from "~/utils/formato";
import type { ProductCardProps } from "./props";

export function ProductCard({ producto }: ProductCardProps) {
  const { agregarAlCarrito } = useCart();
  const [recienAgregado, setRecienAgregado] = useState(false);

  const categoria = obtenerCategoria(producto.categoria);
  const sinStock = producto.stock <= 0;
  const pocasUnidades = producto.stock > 0 && producto.stock <= 4;
  const cuota = Math.round(producto.precio / 6);

  const datoDestacado = producto.detalles?.find(
    (d) =>
      d.etiqueta.toLowerCase().includes("material") ||
      d.etiqueta.toLowerCase().includes("medida")
  );

  function manejarAgregar() {
    const ok = agregarAlCarrito(producto, 1);
    if (ok) {
      setRecienAgregado(true);
      setTimeout(() => setRecienAgregado(false), 1100);
    }
  }

  return (
    <article className="card card-producto h-100">
      <Link
        to={`/productos/${producto.id_producto}`}
        className="card-img-wrap text-decoration-none"
      >
        {categoria && (
          <span className="card-badge-categoria">{categoria.nombre}</span>
        )}
        {sinStock ? (
          <span className="card-badge-stock badge-agotado">Sin stock</span>
        ) : pocasUnidades ? (
          <span className="card-badge-stock badge-pocas">
            Últimas {producto.stock} u.
          </span>
        ) : (
          <span className="card-badge-stock badge-disponible">Disponible</span>
        )}

        <img
          src={producto.imagen}
          className="card-img-top"
          alt={producto.nombre}
          loading="lazy"
        />
      </Link>

      <div className="card-body">
        <div>
          <Link
            to={`/productos/${producto.id_producto}`}
            className="card-title-link text-decoration-none"
          >
            <h3 className="card-title">{producto.nombre}</h3>
          </Link>

          <div className="card-precio-bloque mb-2">
            <div className="card-precio">{formatearPrecio(producto.precio)}</div>
            <div className="card-cuotas">
              6 cuotas sin interés de {formatearPrecio(cuota)}
            </div>
          </div>

          {producto.descripcion && (
            <p className="card-text card-descripcion-corta">{producto.descripcion}</p>
          )}

          {datoDestacado && (
            <div className="card-spec-carpinteria">
              <i className="bi bi-rulers me-1 text-madera" />
              <span>
                <strong>{datoDestacado.etiqueta}:</strong> {datoDestacado.texto}
              </span>
            </div>
          )}
        </div>

        <div className="card-acciones">
          <button
            type="button"
            className={`btn-carpinteria-secundario flex-grow-1${recienAgregado ? " estado-agregado" : ""}`}
            disabled={sinStock}
            onClick={manejarAgregar}
          >
            <i className={`bi ${recienAgregado ? "bi-check-lg" : "bi-bag-plus"}`} />
            {sinStock ? "Sin stock" : recienAgregado ? "Agregado" : "Agregar"}
          </button>
          <Link
            to={`/productos/${producto.id_producto}`}
            className="btn-carpinteria-fantasma"
          >
            Ver detalle <i className="bi bi-arrow-right-short fs-5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
