import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import type { Route } from "./+types/producto";
import {
  obtenerProductoPorId,
  obtenerProductos,
  type ProductoApi,
} from "~/api/productos";
import { Breadcrumb } from "~/components/Breadcrumb/Breadcrumb";
import { Cargando } from "~/components/Cargando/Cargando";
import { ProductGrid } from "~/components/ProductGrid/ProductGrid";
import { useCart } from "~/context/CartContext";
import { obtenerCategoria } from "~/data/categorias";
import { formatearPrecio } from "~/utils/formato";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Detalle del producto - Alto Mueble" },
    { name: "description", content: "Especificaciones, stock y compra directa en Alto Mueble." },
  ];
}

export default function ProductoDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { agregarAlCarrito } = useCart();

  const [producto, setProducto] = useState<ProductoApi | null>(null);
  const [relacionados, setRelacionados] = useState<ProductoApi[]>([]);
  const [cantidad, setCantidad] = useState(1);
  const [recienAgregado, setRecienAgregado] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setCargando(true);
    setError(null);
    setCantidad(1);

    obtenerProductoPorId(id)
      .then((prod) => {
        setProducto(prod);
        document.title = `${prod.nombre} - Alto Mueble`;
        return obtenerProductos(prod.categoria).then((lista) => {
          setRelacionados(
            lista.filter((item) => item.id_producto !== prod.id_producto).slice(0, 3)
          );
        });
      })
      .catch((err) => {
        setError(
          err instanceof Error ? err.message : "No se pudo cargar el producto."
        );
      })
      .finally(() => setCargando(false));
  }, [id]);

  if (cargando) {
    return (
      <main className="container my-5">
        <Cargando />
      </main>
    );
  }

  if (error || !producto) {
    return (
      <main className="container my-5 text-center">
        <div className="panel-oscuro p-5">
          <i className="bi bi-exclamation-circle display-4 text-warning d-block mb-3" />
          <h1 className="h3 text-white mb-2">
            {error ?? "Producto no encontrado"}
          </h1>
          <p className="text-secondary mb-4">
            El mueble que buscás no está disponible o cambió de ubicación.
          </p>
          <Link to="/" className="btn-carpinteria-primario">
            <i className="bi bi-arrow-left" /> Volver al inicio
          </Link>
        </div>
      </main>
    );
  }

  const categoria = obtenerCategoria(producto.categoria);
  const sinStock = producto.stock <= 0;
  const pocasUnidades = producto.stock > 0 && producto.stock <= 4;
  const cuotaSinInteres = Math.round(producto.precio / 6);
  const precioTransferencia = Math.round(producto.precio * 0.9);

  function manejarAgregar() {
    if (!producto) return;
    const ok = agregarAlCarrito(producto, cantidad);
    if (ok) {
      setRecienAgregado(true);
      setTimeout(() => setRecienAgregado(false), 1200);
    }
  }

  function manejarComprarAhora() {
    if (!producto) return;
    const ok = agregarAlCarrito(producto, cantidad);
    if (ok) {
      navigate("/carrito");
    }
  }

  return (
    <main className="container my-4 my-md-5">
      <Breadcrumb
        items={[
          { etiqueta: "Inicio", to: "/" },
          ...(categoria
            ? [{ etiqueta: categoria.nombre, to: `/categorias/${categoria.slug}` }]
            : []),
          { etiqueta: producto.nombre },
        ]}
      />

      {/* Contenedor principal estilo ficha de producto (tipo Mercado Libre) */}
      <section className="panel-oscuro p-3 p-md-4 p-lg-5 mb-5">
        <div className="row g-4 g-lg-5">
          {/* Columna izquierda: imagen grande + descripción + especificaciones */}
          <div className="col-lg-7">
            <div className="detalle-imagen-box mb-4">
              {categoria && (
                <span className="badge-categoria-detalle">{categoria.nombre}</span>
              )}
              <img
                src={producto.imagen}
                alt={producto.nombre}
                className="detalle-imagen-principal"
              />
            </div>

            {producto.descripcion && (
              <div className="detalle-seccion pt-4 mt-4 border-top border-secondary">
                <h2 className="h5 text-white fw-bold mb-3">Descripción</h2>
                <p className="text-light-subtle lh-lg mb-0">
                  {producto.descripcion}
                </p>
              </div>
            )}

            {producto.detalles && producto.detalles.length > 0 && (
              <div className="detalle-seccion pt-4 mt-4 border-top border-secondary">
                <h2 className="h5 text-white fw-bold mb-3">
                  Características y especificaciones técnicas
                </h2>
                <div className="tabla-especificaciones">
                  {producto.detalles.map((detalle) => (
                    <div key={detalle.etiqueta} className="especificacion-fila">
                      <div className="especificacion-etiqueta">{detalle.etiqueta}</div>
                      <div className="especificacion-valor">{detalle.texto}</div>
                    </div>
                  ))}
                  <div className="especificacion-fila">
                    <div className="especificacion-etiqueta">Categoría</div>
                    <div className="especificacion-valor">
                      {categoria ? categoria.nombre : producto.categoria}
                    </div>
                  </div>
                  <div className="especificacion-fila">
                    <div className="especificacion-etiqueta">Garantía</div>
                    <div className="especificacion-valor">
                      12 meses por defectos de fabricación directa de taller.
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Columna derecha: panel de compra fijo */}
          <div className="col-lg-5">
            <div className="detalle-compra-card p-4 sticky-panel">
              <div className="d-flex align-items-center justify-content-between small text-secondary mb-2">
                <span>Nuevo · Fabricación artesanal</span>
                <span>Cód. #{producto.id_producto}</span>
              </div>

              <h1 className="h3 fw-bold text-white mb-3">{producto.nombre}</h1>

              <div className="mb-3">
                <div className="detalle-precio">{formatearPrecio(producto.precio)}</div>
                <div className="text-success small fw-medium mt-1">
                  <i className="bi bi-credit-card me-1" />
                  Hasta 6 cuotas sin interés de {formatearPrecio(cuotaSinInteres)}
                </div>
                <div className="small text-madera mt-1">
                  <i className="bi bi-bank me-1" />
                  10% OFF por transferencia: {formatearPrecio(precioTransferencia)}
                </div>
              </div>

              <div className="detalle-beneficio-envio p-3 rounded mb-4">
                <div className="d-flex align-items-start gap-2 mb-2">
                  <i className="bi bi-truck text-success fs-5" />
                  <div>
                    <strong className="d-block text-white small">
                      Envíos a todo el país
                    </strong>
                    <span className="text-secondary small">
                      Embalaje reforzado especial para muebles de carpintería.
                    </span>
                  </div>
                </div>
                <div className="d-flex align-items-start gap-2">
                  <i className="bi bi-shop text-madera fs-5" />
                  <div>
                    <strong className="d-block text-white small">
                      Retiro gratis por taller
                    </strong>
                    <span className="text-secondary small">
                      Coordinamos día y horario una vez confirmada tu compra.
                    </span>
                  </div>
                </div>
              </div>

              {/* Stock */}
              <div className="mb-3">
                {sinStock ? (
                  <span className="badge bg-danger px-3 py-2">
                    <i className="bi bi-x-circle me-1" /> Sin stock disponible
                  </span>
                ) : pocasUnidades ? (
                  <div className="small">
                    <span className="text-warning fw-semibold">
                      <i className="bi bi-exclamation-circle me-1" />
                      ¡Últimas {producto.stock}{" "}
                      {producto.stock === 1 ? "unidad disponible" : "unidades disponibles"}!
                    </span>
                  </div>
                ) : (
                  <div className="small">
                    <span className="text-success fw-semibold">
                      <i className="bi bi-check-circle me-1" />
                      Stock disponible
                    </span>{" "}
                    <span className="text-secondary">
                      ({producto.stock} unidades)
                    </span>
                  </div>
                )}
              </div>

              {/* Selector de cantidad */}
              {!sinStock && (
                <div className="d-flex align-items-center justify-content-between mb-4">
                  <span className="text-secondary small fw-medium">Cantidad:</span>
                  <div className="selector-cantidad">
                    <button
                      type="button"
                      className="btn-cantidad"
                      onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                      disabled={cantidad <= 1}
                      aria-label="Restar cantidad"
                    >
                      <i className="bi bi-dash" />
                    </button>
                    <span className="px-3 fw-bold text-white">{cantidad}</span>
                    <button
                      type="button"
                      className="btn-cantidad"
                      onClick={() =>
                        setCantidad((c) => Math.min(producto.stock, c + 1))
                      }
                      disabled={cantidad >= producto.stock}
                      aria-label="Sumar cantidad"
                    >
                      <i className="bi bi-plus" />
                    </button>
                  </div>
                </div>
              )}

              {/* Botones de acción */}
              <div className="d-grid gap-2 mb-4">
                <button
                  type="button"
                  className="btn-carpinteria-primario btn-lg-carpinteria w-100"
                  disabled={sinStock}
                  onClick={manejarComprarAhora}
                >
                  <i className="bi bi-bag-check" />
                  Comprar ahora
                </button>
                <button
                  type="button"
                  className={`btn-carpinteria-secundario btn-lg-carpinteria w-100${recienAgregado ? " estado-agregado" : ""}`}
                  disabled={sinStock}
                  onClick={manejarAgregar}
                >
                  <i className={`bi ${recienAgregado ? "bi-check-lg" : "bi-cart-plus"}`} />
                  {recienAgregado ? "¡Agregado al carrito!" : "Agregar al carrito"}
                </button>
              </div>

              {/* Garantías de carpintería */}
              <ul className="list-unstyled small text-secondary mb-0 d-flex flex-column gap-2 pt-3 border-top border-secondary">
                <li>
                  <i className="bi bi-shield-check text-success me-2" />
                  Compra directa sin necesidad de crear cuenta.
                </li>
                <li>
                  <i className="bi bi-hammer text-madera me-2" />
                  Maderas seleccionadas y terminación artesanal.
                </li>
                <li>
                  <i className="bi bi-award text-madera me-2" />
                  12 meses de garantía de fábrica.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Productos relacionados */}
      {relacionados.length > 0 && (
        <section className="my-5">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="h4 fw-bold text-white mb-0">
              Otros productos de {categoria ? categoria.nombre : "esta categoría"}
            </h2>
            {categoria && (
              <Link
                to={`/categorias/${categoria.slug}`}
                className="small link-madera text-decoration-none"
              >
                Ver todos <i className="bi bi-arrow-right ms-1" />
              </Link>
            )}
          </div>
          <ProductGrid productos={relacionados} />
        </section>
      )}
    </main>
  );
}
