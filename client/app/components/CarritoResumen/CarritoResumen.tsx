import { useState } from "react";
import { CODIGO_CUPON } from "~/utils/carrito";
import { formatearPrecio } from "~/utils/formato";
import type { CarritoResumenProps } from "./props";

export function CarritoResumen({
  resumen,
  cuponActivo,
  onAplicarCupon,
  onQuitarCupon,
  onFinalizar,
}: CarritoResumenProps) {
  const [codigo, setCodigo] = useState("");
  const [error, setError] = useState(false);

  function aplicarCupon(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!codigo.trim() || !onAplicarCupon(codigo)) {
      setError(true);
      return;
    }

    setCodigo("");
    setError(false);
  }

  function quitarCupon() {
    setCodigo("");
    setError(false);
    onQuitarCupon();
  }

  return (
    <div className="card resumen">
      <div className="resumen-head">
        <h2>Resumen de compra</h2>
        <span>
          {resumen.cantidad} producto{resumen.cantidad === 1 ? "" : "s"}
        </span>
      </div>

      <div className="resumen-body">
        <dl className="resumen-lineas">
          <div>
            <dt>Productos ({resumen.cantidad})</dt>
            <dd>{formatearPrecio(resumen.subtotal)}</dd>
          </div>
          <div>
            <dt>Envío</dt>
            <dd className={resumen.envio === 0 ? "text-success" : undefined}>
              {resumen.envio === 0 ? "Gratis" : formatearPrecio(resumen.envio)}
            </dd>
          </div>
          {cuponActivo && (
            <div>
              <dt>Cupón {CODIGO_CUPON}</dt>
              <dd className="text-success">
                - {formatearPrecio(resumen.descuento)}
              </dd>
            </div>
          )}
        </dl>

        <div className="cupon">
          {cuponActivo ? (
            <div className="cupon-aplicado">
              <i className="bi bi-check-circle-fill" />
              <span>{CODIGO_CUPON} aplicado · 10% off</span>
              <button
                type="button"
                className="btn-quitar-cupon"
                onClick={quitarCupon}
              >
                Quitar
              </button>
            </div>
          ) : (
            <form onSubmit={aplicarCupon} noValidate>
              <label htmlFor="cupon" className="form-label">
                ¿Tenés un cupón?
              </label>
              <div className="input-group">
                <input
                  type="text"
                  className={`form-control${error ? " is-invalid" : ""}`}
                  id="cupon"
                  name="cupon"
                  placeholder="Código"
                  autoComplete="off"
                  value={codigo}
                  onChange={(event) => {
                    setCodigo(event.target.value);
                    setError(false);
                  }}
                  aria-invalid={error}
                  aria-describedby={error ? "cupon-error" : undefined}
                />
                <button className="btn btn-borde" type="submit">
                  Aplicar
                </button>
              </div>
              {error && (
                <p className="cupon-nota text-danger mb-0" id="cupon-error">
                  Código inválido. Probá con {CODIGO_CUPON}.
                </p>
              )}
            </form>
          )}
        </div>

        <div className="resumen-total">
          <span>Total</span>
          <strong aria-live="polite">{formatearPrecio(resumen.total)}</strong>
        </div>
        <p className="resumen-cuotas">
          o 12 cuotas sin interés de <strong>{formatearPrecio(resumen.cuota)}</strong>
        </p>

        <button type="button" className="btn btn-am w-100" onClick={onFinalizar}>
          Iniciar compra
        </button>

        <div className="pagos" aria-label="Medios de pago aceptados">
          <span className="pago-logo" title="Visa">
            <img src="/img/pagos/visa.svg" alt="Visa" />
          </span>
          <span className="pago-logo" title="Mastercard">
            <img src="/img/pagos/mastercard.svg" alt="Mastercard" />
          </span>
          <span className="pago-logo" title="American Express">
            <img src="/img/pagos/amex.svg" alt="American Express" />
          </span>
          <span
            className="pago-logo pago-transferencia"
            title="Transferencia bancaria"
            role="img"
            aria-label="Transferencia bancaria"
          >
            <i className="bi bi-bank" />
          </span>
        </div>

        <div className="compra-protegida">
          <i className="bi bi-shield-check" />
          <span>
            Compra protegida. Si algo no sale como esperabas, nos ocupamos.
          </span>
        </div>
      </div>
    </div>
  );
}
