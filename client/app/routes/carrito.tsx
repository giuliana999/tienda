import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/carrito";
import {
  consultarComprasApi,
  type CompraConsultada,
  type RespuestaCheckout,
} from "~/api/carrito";
import { Breadcrumb } from "~/components/Breadcrumb/Breadcrumb";
import { useCart } from "~/context/CartContext";
import { formatearPrecio } from "~/utils/formato";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Carrito de compras - Alto Mueble" },
    { name: "description", content: "Finalizá tu compra en Alto Mueble." },
  ];
}

const PASOS_CHECKOUT = [
  {
    titulo: "Validando tus datos",
    detalle: "Verificando correo, DNI y contacto...",
    icono: "bi-person-check",
    progreso: 30,
  },
  {
    titulo: "Consultando stock en el taller",
    detalle: "Confirmando disponibilidad de cada mueble...",
    icono: "bi-box-seam",
    progreso: 65,
  },
  {
    titulo: "Registrando tu pedido",
    detalle: "Asociando tu compra y reservando unidades...",
    icono: "bi-receipt-cutoff",
    progreso: 90,
  },
];

function esperar(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

function formatearFecha(iso: string) {
  try {
    return new Date(iso).toLocaleString("es-AR", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

export default function Carrito() {
  const {
    items,
    subtotalTotal,
    cantidadTotal,
    actualizarCantidad,
    quitarProducto,
    finalizarCompra,
  } = useCart();

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [email, setEmail] = useState("");
  const [dni, setDni] = useState("");
  const [celular, setCelular] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [pasoProceso, setPasoProceso] = useState<number | null>(null);
  const [pedidoExitoOverlay, setPedidoExitoOverlay] = useState<number | null>(null);
  const [errorCheckout, setErrorCheckout] = useState<string | null>(null);
  const [compraConfirmada, setCompraConfirmada] = useState<RespuestaCheckout | null>(null);

  const [busquedaConsulta, setBusquedaConsulta] = useState("");
  const [consultando, setConsultando] = useState(false);
  const [errorConsulta, setErrorConsulta] = useState<string | null>(null);
  const [comprasConsultadas, setComprasConsultadas] = useState<CompraConsultada[] | null>(null);

  async function manejarCheckout(e: FormEvent) {
    e.preventDefault();
    setErrorCheckout(null);
    setEnviando(true);
    setPedidoExitoOverlay(null);
    setPasoProceso(0);

    try {
      // Disparamos la transacción real en paralelo mientras animamos las etapas.
      const promesaCompra = finalizarCompra({
        nombre,
        apellido,
        email,
        dni,
        celular,
      });

      await esperar(750);
      setPasoProceso(1);

      await esperar(850);
      setPasoProceso(2);

      const [resultado] = await Promise.all([promesaCompra, esperar(800)]);

      // Etapa de confirmación con checkmark SVG animado
      setPasoProceso(3);
      setPedidoExitoOverlay(resultado.id_compra);
      await esperar(1150);

      setPasoProceso(null);
      setPedidoExitoOverlay(null);
      setCompraConfirmada(resultado);
      setNombre("");
      setApellido("");
      setEmail("");
      setDni("");
      setCelular("");
    } catch (err) {
      setPasoProceso(null);
      setPedidoExitoOverlay(null);
      setErrorCheckout(
        err instanceof Error ? err.message : "No se pudo confirmar la compra"
      );
    } finally {
      setEnviando(false);
    }
  }

  async function manejarConsulta(e: FormEvent) {
    e.preventDefault();
    setErrorConsulta(null);
    const valor = busquedaConsulta.trim();
    if (!valor) {
      setErrorConsulta("Ingresá tu email o DNI para buscar tus compras.");
      return;
    }

    setConsultando(true);
    try {
      const esEmail = valor.includes("@");
      const [resultados] = await Promise.all([
        consultarComprasApi(esEmail ? { email: valor } : { dni: valor }),
        esperar(450),
      ]);
      setComprasConsultadas(resultados);
    } catch (err) {
      setErrorConsulta(
        err instanceof Error ? err.message : "No se pudieron consultar las compras"
      );
    } finally {
      setConsultando(false);
    }
  }

  const cuotaSinInteres = Math.round(subtotalTotal / 6);
  const pasoActual =
    pasoProceso !== null && pasoProceso < PASOS_CHECKOUT.length
      ? PASOS_CHECKOUT[pasoProceso]
      : null;

  return (
    <main className="container my-5">
      {/* Overlay animado durante la finalización de compra */}
      {pasoProceso !== null && (
        <div
          className="checkout-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Procesando tu compra"
        >
          <div className="checkout-modal-proceso">
            <div className="proceso-icono-wrap">
              {pasoProceso === 3 ? (
                <svg
                  className="check-svg"
                  viewBox="0 0 80 80"
                  aria-hidden="true"
                >
                  <circle className="check-circulo" cx="40" cy="40" r="36" />
                  <path className="check-tilde" d="M24 41 L35 52 L57 29" />
                </svg>
              ) : (
                <>
                  <div className="proceso-anillo" />
                  <i
                    className={`bi ${pasoActual?.icono ?? "bi-bag-check"} proceso-icono-centro`}
                  />
                </>
              )}
            </div>

            {pasoProceso === 3 ? (
              <>
                <span className="eyebrow-carpinteria mb-1">Compra registrada</span>
                <h2 className="h4 fw-bold text-white mb-1">
                  ¡Pedido #{pedidoExitoOverlay} confirmado!
                </h2>
                <p className="small text-secondary mb-0">
                  Preparando tu comprobante de compra...
                </p>
              </>
            ) : (
              <>
                <span className="eyebrow-carpinteria mb-1">Alto Mueble · Taller</span>
                <h2 className="h5 fw-bold text-white mb-1">
                  {pasoActual?.titulo}
                </h2>
                <p className="small text-secondary mb-0">
                  {pasoActual?.detalle}
                </p>
              </>
            )}

            <div className="proceso-barra-progreso">
              <div
                className="proceso-barra-relleno"
                style={{
                  width: `${pasoProceso === 3 ? 100 : (pasoActual?.progreso ?? 20)}%`,
                }}
              />
            </div>

            <ul className="proceso-pasos-lista">
              {PASOS_CHECKOUT.map((paso, idx) => {
                const completado = pasoProceso > idx;
                const activo = pasoProceso === idx;
                return (
                  <li
                    key={paso.titulo}
                    className={`proceso-paso-item${completado ? " completado" : activo ? " activo" : ""}`}
                  >
                    <i
                      className={`bi ${
                        completado
                          ? "bi-check-circle-fill"
                          : activo
                            ? "bi-record-circle"
                            : "bi-circle"
                      }`}
                    />
                    <span>{paso.titulo}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}

      <Breadcrumb
        items={[{ etiqueta: "Inicio", to: "/" }, { etiqueta: "Carrito de compras" }]}
      />

      <h1 className="h2 fw-bold text-white mb-4">Tu carrito de compras</h1>

      {compraConfirmada && (
        <section className="panel-oscuro p-4 p-md-5 mb-5 border-exito animar-entrada">
          <div className="d-flex align-items-center gap-3 mb-3">
            <i className="bi bi-check-circle-fill text-success fs-1" />
            <div>
              <span className="eyebrow-carpinteria">Comprobante de pedido</span>
              <h2 className="h4 fw-bold text-white mb-1">
                ¡Gracias por tu compra, {compraConfirmada.cliente.nombre}!
              </h2>
              <p className="text-secondary mb-0">
                Pedido <strong>#{compraConfirmada.id_compra}</strong> registrado el{" "}
                {formatearFecha(compraConfirmada.fecha)}
              </p>
            </div>
          </div>

          <div className="row g-3 my-3 p-3 rounded resumen-datos-cliente">
            <div className="col-md-4">
              <small className="text-secondary d-block">Comprador</small>
              <strong>
                {compraConfirmada.cliente.nombre} {compraConfirmada.cliente.apellido}
              </strong>
            </div>
            <div className="col-md-4">
              <small className="text-secondary d-block">Email</small>
              <strong>{compraConfirmada.cliente.email}</strong>
            </div>
            <div className="col-md-2">
              <small className="text-secondary d-block">DNI</small>
              <strong>{compraConfirmada.cliente.dni}</strong>
            </div>
            <div className="col-md-2">
              <small className="text-secondary d-block">Celular</small>
              <strong>{compraConfirmada.cliente.celular}</strong>
            </div>
          </div>

          <h3 className="h6 text-uppercase text-secondary mt-4 mb-3">
            Detalle del pedido
          </h3>
          <div className="table-responsive">
            <table className="table table-dark table-borderless align-middle mb-3">
              <thead>
                <tr className="border-bottom border-secondary">
                  <th>Producto</th>
                  <th className="text-center">Cantidad</th>
                  <th className="text-end">Precio unit.</th>
                  <th className="text-end">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {compraConfirmada.items.map((item) => (
                  <tr key={item.id_producto}>
                    <td>{item.nombre}</td>
                    <td className="text-center">{item.cantidad}</td>
                    <td className="text-end">{formatearPrecio(item.precio)}</td>
                    <td className="text-end fw-semibold">
                      {formatearPrecio(item.subtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-top border-secondary">
                  <td colSpan={3} className="text-end fw-bold fs-5">
                    Total abonado
                  </td>
                  <td className="text-end fw-bold fs-5 text-madera">
                    {formatearPrecio(compraConfirmada.total)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <p className="small text-secondary mb-4">
            Nos pondremos en contacto por WhatsApp o correo electrónico para coordinar la entrega o el retiro por taller.
          </p>

          <Link to="/" className="btn-carpinteria-primario">
            <i className="bi bi-arrow-left" />
            Seguir viendo muebles
          </Link>
        </section>
      )}

      {!compraConfirmada && items.length === 0 && (
        <section className="panel-oscuro p-5 text-center mb-5 animar-entrada">
          <i className="bi bi-bag-x display-3 text-madera d-block mb-3" />
          <h2 className="h4 text-white mb-2">Tu carrito está vacío</h2>
          <p className="text-secondary mb-4">
            Agregá los muebles que te gusten y finalizá tu pedido en pocos pasos, sin necesidad de crear cuenta.
          </p>
          <Link to="/" className="btn-carpinteria-primario">
            <i className="bi bi-grid" /> Explorar catálogo
          </Link>
        </section>
      )}

      {items.length > 0 && (
        <div className="row g-4 mb-5">
          <div className="col-lg-7">
            <div className="panel-oscuro p-3 p-md-4">
              <div className="d-flex justify-content-between align-items-center pb-3 mb-3 border-bottom border-secondary">
                <h2 className="h5 text-white mb-0">
                  Productos ({cantidadTotal}{" "}
                  {cantidadTotal === 1 ? "unidad" : "unidades"})
                </h2>
                <Link to="/" className="small text-decoration-none link-madera">
                  + Seguir comprando
                </Link>
              </div>

              <div className="d-flex flex-column gap-3">
                {items.map((item) => (
                  <div
                    key={item.id_producto}
                    className="carrito-item d-flex flex-column flex-sm-row align-items-sm-center gap-3 pb-3 border-bottom border-secondary"
                  >
                    <Link
                      to={`/productos/${item.id_producto}`}
                      className="carrito-thumb-wrap flex-shrink-0"
                    >
                      <img
                        src={item.imagen}
                        alt={item.nombre}
                        className="carrito-thumb"
                      />
                    </Link>

                    <div className="flex-grow-1">
                      <Link
                        to={`/productos/${item.id_producto}`}
                        className="text-white fw-semibold text-decoration-none d-block mb-1"
                      >
                        {item.nombre}
                      </Link>
                      <div className="small text-secondary mb-2">
                        Precio unitario: {formatearPrecio(item.precio)} · Stock:{" "}
                        {item.stock}
                      </div>

                      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
                        <div className="selector-cantidad">
                          <button
                            type="button"
                            className="btn-cantidad"
                            onClick={() =>
                              actualizarCantidad(item.id_producto, item.cantidad - 1)
                            }
                            aria-label="Restar una unidad"
                          >
                            <i className="bi bi-dash" />
                          </button>
                          <span className="px-3 fw-semibold">{item.cantidad}</span>
                          <button
                            type="button"
                            className="btn-cantidad"
                            onClick={() =>
                              actualizarCantidad(item.id_producto, item.cantidad + 1)
                            }
                            disabled={item.cantidad >= item.stock}
                            aria-label="Sumar una unidad"
                          >
                            <i className="bi bi-plus" />
                          </button>
                        </div>

                        <div className="d-flex align-items-center gap-3">
                          <span className="fw-bold text-white fs-5">
                            {formatearPrecio(item.precio * item.cantidad)}
                          </span>
                          <button
                            type="button"
                            className="btn-icono-peligro"
                            onClick={() => quitarProducto(item.id_producto)}
                            title="Quitar producto"
                            aria-label="Quitar producto"
                          >
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="panel-oscuro p-4 sticky-panel">
              <h2 className="h5 text-white fw-bold mb-3">Resumen y datos de compra</h2>

              <div className="d-flex justify-content-between mb-2 text-secondary">
                <span>Subtotal ({cantidadTotal} u.)</span>
                <span>{formatearPrecio(subtotalTotal)}</span>
              </div>
              <div className="d-flex justify-content-between mb-2 text-secondary">
                <span>Envío / Retiro por taller</span>
                <span className="text-madera">A coordinar</span>
              </div>
              <div className="d-flex justify-content-between align-items-baseline pt-2 mt-2 mb-1 border-top border-secondary">
                <span className="fs-5 fw-bold text-white">Total</span>
                <span className="fs-4 fw-bold text-madera">
                  {formatearPrecio(subtotalTotal)}
                </span>
              </div>
              <p className="small text-secondary mb-4">
                Hasta 6 cuotas sin interés de {formatearPrecio(cuotaSinInteres)}
              </p>

              <form onSubmit={manejarCheckout} className="checkout-form">
                <h3 className="h6 text-white mb-3">
                  <i className="bi bi-person-vcard me-2 text-madera" />
                  Completá tus datos para registrar el pedido
                </h3>

                {errorCheckout && (
                  <div className="alert alert-danger py-2 small" role="alert">
                    {errorCheckout}
                  </div>
                )}

                <div className="row g-2 mb-2">
                  <div className="col-sm-6">
                    <label htmlFor="checkout-nombre" className="form-label small mb-1">
                      Nombre *
                    </label>
                    <input
                      id="checkout-nombre"
                      type="text"
                      className="form-control form-control-oscuro"
                      placeholder="Ej: Juan"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-sm-6">
                    <label htmlFor="checkout-apellido" className="form-label small mb-1">
                      Apellido *
                    </label>
                    <input
                      id="checkout-apellido"
                      type="text"
                      className="form-control form-control-oscuro"
                      placeholder="Ej: Pérez"
                      value={apellido}
                      onChange={(e) => setApellido(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="mb-2">
                  <label htmlFor="checkout-email" className="form-label small mb-1">
                    Correo electrónico *
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    className="form-control form-control-oscuro"
                    placeholder="ejemplo@correo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-sm-6">
                    <label htmlFor="checkout-dni" className="form-label small mb-1">
                      DNI *
                    </label>
                    <input
                      id="checkout-dni"
                      type="text"
                      inputMode="numeric"
                      className="form-control form-control-oscuro"
                      placeholder="Ej: 35123456"
                      value={dni}
                      onChange={(e) => setDni(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-sm-6">
                    <label htmlFor="checkout-celular" className="form-label small mb-1">
                      Celular *
                    </label>
                    <input
                      id="checkout-celular"
                      type="tel"
                      className="form-control form-control-oscuro"
                      placeholder="Ej: 11 5555-1234"
                      value={celular}
                      onChange={(e) => setCelular(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-carpinteria-primario btn-lg-carpinteria w-100"
                  disabled={enviando}
                >
                  <i className="bi bi-bag-check" />
                  {enviando ? "Procesando compra..." : "Finalizar compra"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Consulta de compras realizadas sin login */}
      <section className="panel-oscuro p-4">
        <h2 className="h5 text-white fw-bold mb-2">
          <i className="bi bi-receipt me-2 text-madera" />
          Consultar mis compras realizadas
        </h2>
        <p className="small text-secondary mb-3">
          Ingresá el correo electrónico o DNI con el que realizaste tu compra para ver el historial de pedidos registrados.
        </p>

        <form onSubmit={manejarConsulta} className="row g-2 align-items-center mb-3">
          <div className="col-sm-8 col-md-6">
            <input
              type="text"
              className="form-control form-control-oscuro"
              placeholder="Tu email o DNI (ej: juan@correo.com o 35123456)"
              value={busquedaConsulta}
              onChange={(e) => setBusquedaConsulta(e.target.value)}
            />
          </div>
          <div className="col-sm-4 col-md-auto">
            <button
              type="submit"
              className="btn-carpinteria-fantasma w-100"
              disabled={consultando}
            >
              <i className={`bi ${consultando ? "bi-hourglass-split" : "bi-search"}`} />
              {consultando ? "Buscando..." : "Buscar pedidos"}
            </button>
          </div>
        </form>

        {errorConsulta && (
          <div className="alert alert-danger py-2 small">{errorConsulta}</div>
        )}

        {comprasConsultadas && comprasConsultadas.length === 0 && (
          <div className="alert alert-secondary py-2 small mb-0 animar-entrada">
            No encontramos compras registradas con esos datos.
          </div>
        )}

        {comprasConsultadas && comprasConsultadas.length > 0 && (
          <div className="d-flex flex-column gap-3 mt-3 animar-entrada">
            {comprasConsultadas.map((compra) => (
              <div
                key={compra.id_compra}
                className="p-3 rounded border border-secondary bg-dark"
              >
                <div className="d-flex justify-content-between flex-wrap gap-2 mb-2">
                  <div>
                    <strong className="text-white">Pedido #{compra.id_compra}</strong>
                    <span className="text-secondary small ms-2">
                      {formatearFecha(compra.fecha)}
                    </span>
                  </div>
                  <span className="fw-bold text-madera">
                    Total: {formatearPrecio(compra.total)}
                  </span>
                </div>
                <div className="small text-secondary mb-2">
                  {compra.nombre} {compra.apellido} · DNI {compra.dni} · {compra.celular}
                </div>
                <ul className="list-unstyled mb-0 small">
                  {compra.items.map((it) => (
                    <li key={`${compra.id_compra}-${it.id_producto}`} className="py-1">
                      <span className="text-white">{it.cantidad}x</span>{" "}
                      <Link
                        to={`/productos/${it.id_producto}`}
                        className="link-madera text-decoration-none"
                      >
                        {it.nombre}
                      </Link>{" "}
                      <span className="text-secondary">
                        ({formatearPrecio(it.precio_unitario)} c/u)
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
