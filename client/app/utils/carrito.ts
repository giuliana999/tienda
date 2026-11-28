import type { ItemCarrito } from "~/data/carrito";

export const ENVIO_GRATIS_DESDE = 250000;
export const COSTO_ENVIO = 8500;
export const CODIGO_CUPON = "MADERA10";
export const DESCUENTO_CUPON = 0.1;
export const CANTIDAD_MAXIMA = 10;

export interface ResumenCarrito {
  cantidad: number;
  subtotal: number;
  descuento: number;
  envio: number;
  total: number;
  cuota: number;
  porcentajeEnvio: number;
  faltaParaEnvioGratis: number;
}

export function limitarCantidad(cantidad: number, stock: number): number {
  const valor = Number.isFinite(cantidad) ? Math.trunc(cantidad) : 1;
  return Math.max(1, Math.min(valor, stock, CANTIDAD_MAXIMA));
}

export function calcularResumen(
  items: ItemCarrito[],
  cuponActivo: boolean
): ResumenCarrito {
  const cantidad = items.reduce((total, item) => total + item.cantidad, 0);
  const subtotal = items.reduce(
    (total, item) => total + item.precio * item.cantidad,
    0
  );
  const descuento = cuponActivo ? Math.round(subtotal * DESCUENTO_CUPON) : 0;
  const base = subtotal - descuento;
  const envio = base >= ENVIO_GRATIS_DESDE ? 0 : COSTO_ENVIO;
  const total = base + envio;

  return {
    cantidad,
    subtotal,
    descuento,
    envio,
    total,
    cuota: Math.round(total / 12),
    porcentajeEnvio: Math.min(100, (base / ENVIO_GRATIS_DESDE) * 100),
    faltaParaEnvioGratis: Math.max(0, ENVIO_GRATIS_DESDE - base),
  };
}
