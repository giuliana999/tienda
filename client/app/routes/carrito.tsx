import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/carrito";
import { obtenerProductos, type ProductoApi } from "~/api/productos";
import { CarritoItem } from "~/components/CarritoItem/CarritoItem";
import { CarritoResumen } from "~/components/CarritoResumen/CarritoResumen";
import { CarritoVacio } from "~/components/CarritoVacio/CarritoVacio";
import { ProductGrid } from "~/components/ProductGrid/ProductGrid";
import { useCarrito } from "~/context/CarritoContext";
import { CATEGORIAS } from "~/data/categorias";
import {
  CODIGO_CUPON,
  ENVIO_GRATIS_DESDE,
  calcularResumen,
} from "~/utils/carrito";
import { formatearPrecio } from "~/utils/formato";

interface Aviso {
  mensaje: string;
  icono: string;
}

const CATEGORIAS_VALIDAS = new Set(CATEGORIAS.map((categoria) => categoria.slug));

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Tu carrito - Alto Mueble" },
    {
      name: "description",
      content: "Revisá los muebles de tu carrito y coordiná tu compra.",
    },
  ];
}

export default function Carrito() {
  const { items, cambiarCantidad, quitar } = useCarrito();
  const [cuponActivo, setCuponActivo] = useState(false);
  const [aviso, setAviso] = useState<Aviso | null>(null);

  const resumen = useMemo(
    () => calcularResumen(items, cuponActivo),
    [items, cuponActivo]
  );

  const [productos, setProductos] = useState<ProductoApi[]>([]);

  useEffect(() => {
    let activo = true;

    obtenerProductos()
      .then((data) => {
        if (activo) setProductos(data);
      })
      .catch(() => {
        if (activo) setProductos([]);
      });

    return () => {
      activo = false;
    };
  }, []);

  const recomendados = useMemo(() => {
    const idsEnCarrito = new Set(items.map((item) => item.idProducto));
    const categoriasVistas = new Set<string>();

    return productos
      .filter((producto) => {
        if (!CATEGORIAS_VALIDAS.has(producto.categoria)) return false;
        if (idsEnCarrito.has(producto.id_producto)) return false;
        if (categoriasVistas.has(producto.categoria)) return false;

        categoriasVistas.add(producto.categoria);
        return true;
      })
      .slice(0, 3);
  }, [productos, items]);

  useEffect(() => {
    if (!aviso) return;
    const timer = setTimeout(() => setAviso(null), 3200);
    return () => clearTimeout(timer);
  }, [aviso]);


  function mostrarAviso(mensaje: string, icono = "bi-check-circle-fill") {
    setAviso({ mensaje, icono });
  }

  function quitarItem(idProducto: number) {
    quitar(idProducto);
    mostrarAviso("Producto eliminado del carrito", "bi-trash3-fill");
  }

  function aplicarCupon(codigo: string): boolean {
    if (codigo.trim().toUpperCase() !== CODIGO_CUPON) return false;

    setCuponActivo(true);
    mostrarAviso(`${CODIGO_CUPON} aplicado: 10% de descuento`);
    return true;
  }

  function quitarCupon() {
    setCuponActivo(false);
    mostrarAviso("Cupón quitado", "bi-ticket-perforated-fill");
  }

  function finalizarCompra() {
    mostrarAviso(
      "El checkout estará disponible próximamente.",
      "bi-info-circle-fill"
    );
  }

  if (items.length === 0) {
    return <CarritoVacio />;
  }

  const envioGratis = resumen.envio === 0;

  return (
    <main className="carrito-page">
      <div className="container py-4 py-lg-5">
        <div className="page-head head-acciones">
          <h1>Tu carrito</h1>
          <Link to="/" className="btn btn-borde">
            <i className="bi bi-arrow-left me-1" /> Seguir comprando
          </Link>
        </div>

        <div className="row g-4 align-items-start">
          <div className="col-lg-8">
            <div className="card panel-carrito">
              <div className="encabezado-items d-none d-xxl-grid">
                <span className="col-producto">Producto</span>
                <span>Cantidad</span>
                <span>Subtotal</span>
                <span />
              </div>

              {items.map((item) => (
                <CarritoItem
                  key={item.idProducto}
                  item={item}
                  onCambiarCantidad={cambiarCantidad}
                  onQuitar={quitarItem}
                />
              ))}
            </div>

            <div className="card envio-free">
              <div className="icono" aria-hidden="true">
                <i className="bi bi-truck" />
              </div>
              <div className="flex-grow-1">
                <p>
                  {envioGratis
                    ? "¡Tenés envío gratis!"
                    : `Te faltan ${formatearPrecio(resumen.faltaParaEnvioGratis)} para el envío gratis`}
                </p>
                <div
                  className="progress"
                  role="progressbar"
                  aria-label="Progreso hacia el envío gratis"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(resumen.porcentajeEnvio)}
                >
                  <div
                    className="progress-bar"
                    style={{ width: `${resumen.porcentajeEnvio}%` }}
                  />
                </div>
                <small>
                  {envioGratis
                    ? `Tu compra supera los ${formatearPrecio(ENVIO_GRATIS_DESDE)}. Coordinamos la entrega al finalizar.`
                    : `Sumá productos hasta alcanzar los ${formatearPrecio(ENVIO_GRATIS_DESDE)} y el envío corre por nuestra cuenta.`}
                </small>
              </div>
            </div>

            <div className="card beneficios">
              <div className="beneficio">
                <i className="bi bi-credit-card" aria-hidden="true" />
                <div>
                  <strong>12 cuotas sin interés</strong>
                  <span>Con tarjetas bancarias seleccionadas.</span>
                </div>
              </div>
              <div className="beneficio">
                <i className="bi bi-box-seam" aria-hidden="true" />
                <div>
                  <strong>Envío con cuidado</strong>
                  <span>Embalaje reforzado para muebles.</span>
                </div>
              </div>
              <div className="beneficio">
                <i className="bi bi-arrow-counterclockwise" aria-hidden="true" />
                <div>
                  <strong>Devolución en 30 días</strong>
                  <span>Si no era lo que esperabas, lo resolvemos.</span>
                </div>
              </div>
            </div>
          </div>

          <aside className="col-lg-4 align-self-stretch">
            <CarritoResumen
              resumen={resumen}
              cuponActivo={cuponActivo}
              onAplicarCupon={aplicarCupon}
              onQuitarCupon={quitarCupon}
              onFinalizar={finalizarCompra}
            />
          </aside>
        </div>

        {recomendados.length > 0 && (
          <section
            className="carrito-recomendados"
            aria-labelledby="recomendados-titulo"
          >
            <div className="d-flex flex-wrap align-items-end justify-content-between gap-2 mb-3">
              <div>
                <h2 className="section-title" id="recomendados-titulo">
                  También te puede interesar
                </h2>
                <p className="section-sub">
                  Piezas que combinan con tu selección.
                </p>
              </div>
              <Link to="/" className="link-am d-none d-sm-inline-flex">
                Ver catálogo <i className="bi bi-arrow-right" />
              </Link>
            </div>

            <ProductGrid productos={recomendados} />
          </section>
        )}
      </div>

      <div
        className={`carrito-toast${aviso ? " mostrar" : ""}`}
        role="status"
        aria-live="polite"
      >
        {aviso && (
          <>
            <i className={`bi ${aviso.icono}`} />
            <span>{aviso.mensaje}</span>
          </>
        )}
      </div>
    </main>
  );
}
