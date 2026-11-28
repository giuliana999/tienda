import type { ItemCarrito } from "~/data/carrito";

export interface CarritoItemProps {
  item: ItemCarrito;
  onCambiarCantidad: (idProducto: number, cantidad: number) => void;
  onQuitar: (idProducto: number) => void;
}
