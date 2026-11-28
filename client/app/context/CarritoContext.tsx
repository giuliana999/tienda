import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { CARRITO_DEMO, type ItemCarrito } from "~/data/carrito";
import { limitarCantidad } from "~/utils/carrito";

interface CarritoContextValue {
  items: ItemCarrito[];
  cantidadTotal: number;
  cambiarCantidad: (idProducto: number, cantidad: number) => void;
  quitar: (idProducto: number) => void;
}

const CarritoContext = createContext<CarritoContextValue | null>(null);

export function CarritoProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ItemCarrito[]>(() =>
    CARRITO_DEMO.map((item) => ({ ...item }))
  );

  const cambiarCantidad = useCallback((idProducto: number, cantidad: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.idProducto === idProducto
          ? { ...item, cantidad: limitarCantidad(cantidad, item.stock) }
          : item
      )
    );
  }, []);

  const quitar = useCallback((idProducto: number) => {
    setItems((prev) => prev.filter((item) => item.idProducto !== idProducto));
  }, []);

  const cantidadTotal = useMemo(
    () => items.reduce((total, item) => total + item.cantidad, 0),
    [items]
  );

  const value = useMemo(
    () => ({ items, cantidadTotal, cambiarCantidad, quitar }),
    [items, cantidadTotal, cambiarCantidad, quitar]
  );

  return (
    <CarritoContext.Provider value={value}>{children}</CarritoContext.Provider>
  );
}

export function useCarrito(): CarritoContextValue {
  const contexto = useContext(CarritoContext);
  if (!contexto) {
    throw new Error("useCarrito debe usarse dentro de CarritoProvider");
  }
  return contexto;
}
