import type { ResumenCarrito } from "~/utils/carrito";

export interface CarritoResumenProps {
  resumen: ResumenCarrito;
  cuponActivo: boolean;
  onAplicarCupon: (codigo: string) => boolean;
  onQuitarCupon: () => void;
  onFinalizar: () => void;
}
