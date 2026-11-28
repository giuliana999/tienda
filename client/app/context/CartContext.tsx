import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ProductoApi } from "~/api/productos";
import {
  finalizarCompraApi,
  type DatosComprador,
  type RespuestaCheckout,
} from "~/api/carrito";

const STORAGE_CARRITO = "altomueble_carrito";

export interface ItemCarrito {
  id_producto: number;
  nombre: string;
  precio: number;
  imagen: string;
  stock: number;
  categoria: string;
  cantidad: number;
}

interface Notificacion {
  tipo: "exito" | "error" | "info";
  titulo: string;
  mensaje: string;
}

interface CartContextValue {
  items: ItemCarrito[];
  cantidadTotal: number;
  subtotalTotal: number;
  notificacion: Notificacion | null;
  mostrarNotificacion: (notificacion: Notificacion) => void;
  agregarAlCarrito: (producto: ProductoApi, cantidad?: number) => boolean;
  actualizarCantidad: (id_producto: number, cantidad: number) => void;
  quitarProducto: (id_producto: number) => void;
  vaciarCarrito: () => void;
  finalizarCompra: (cliente: DatosComprador) => Promise<RespuestaCheckout>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ItemCarrito[]>([]);
  const [hidratado, setHidratado] = useState(false);
  const [notificacion, setNotificacion] = useState<Notificacion | null>(null);
  const [notificacionVisible, setNotificacionVisible] = useState(false);

  useEffect(() => {
    try {
      const guardado = localStorage.getItem(STORAGE_CARRITO);
      if (guardado) {
        const parsed = JSON.parse(guardado);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_CARRITO);
    } finally {
      setHidratado(true);
    }
  }, []);

  useEffect(() => {
    if (!hidratado) return;
    localStorage.setItem(STORAGE_CARRITO, JSON.stringify(items));
  }, [items, hidratado]);

  const mostrarNotificacion = useCallback((n: Notificacion) => {
    setNotificacion(n);
    setNotificacionVisible(false);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setNotificacionVisible(true));
    });
  }, []);

  useEffect(() => {
    if (!notificacion) return;
    const timerSalida = setTimeout(() => setNotificacionVisible(false), 3200);
    const timerLimpiar = setTimeout(() => setNotificacion(null), 3650);
    return () => {
      clearTimeout(timerSalida);
      clearTimeout(timerLimpiar);
    };
  }, [notificacion]);

  function agregarAlCarrito(producto: ProductoApi, cantidad = 1): boolean {
    if (producto.stock <= 0) {
      mostrarNotificacion({
        tipo: "error",
        titulo: "Sin stock disponible",
        mensaje: `"${producto.nombre}" no tiene unidades disponibles por el momento.`,
      });
      return false;
    }

    const existente = items.find((i) => i.id_producto === producto.id_producto);
    const nuevaCantidad = (existente?.cantidad ?? 0) + cantidad;

    if (nuevaCantidad > producto.stock) {
      mostrarNotificacion({
        tipo: "error",
        titulo: "Stock insuficiente",
        mensaje: `Solo quedan ${producto.stock} unidades disponibles de "${producto.nombre}".`,
      });
      return false;
    }

    setItems((prev) => {
      const yaExiste = prev.find((i) => i.id_producto === producto.id_producto);
      if (yaExiste) {
        return prev.map((i) =>
          i.id_producto === producto.id_producto
            ? { ...i, cantidad: i.cantidad + cantidad, stock: producto.stock, precio: producto.precio }
            : i
        );
      }
      return [
        ...prev,
        {
          id_producto: producto.id_producto,
          nombre: producto.nombre,
          precio: producto.precio,
          imagen: producto.imagen,
          stock: producto.stock,
          categoria: producto.categoria,
          cantidad,
        },
      ];
    });

    mostrarNotificacion({
      tipo: "exito",
      titulo: "Agregado al carrito",
      mensaje:
        cantidad > 1
          ? `Se agregaron ${cantidad} unidades de "${producto.nombre}".`
          : `"${producto.nombre}" se agregó a tu carrito.`,
    });
    return true;
  }

  function actualizarCantidad(id_producto: number, cantidad: number) {
    if (cantidad <= 0) {
      quitarProducto(id_producto);
      return;
    }

    setItems((prev) =>
      prev.map((item) => {
        if (item.id_producto !== id_producto) return item;
        if (cantidad > item.stock) {
          mostrarNotificacion({
            tipo: "error",
            titulo: "Límite de stock",
            mensaje: `Máximo disponible: ${item.stock} unidades.`,
          });
          return item;
        }
        return { ...item, cantidad };
      })
    );
  }

  function quitarProducto(id_producto: number) {
    setItems((prev) => prev.filter((item) => item.id_producto !== id_producto));
    mostrarNotificacion({
      tipo: "info",
      titulo: "Producto quitado",
      mensaje: "Se eliminó el producto de tu carrito.",
    });
  }

  function vaciarCarrito() {
    setItems([]);
  }

  async function finalizarCompra(cliente: DatosComprador): Promise<RespuestaCheckout> {
    const payloadItems = items.map((item) => ({
      id_producto: item.id_producto,
      cantidad: item.cantidad,
    }));

    const resultado = await finalizarCompraApi(cliente, payloadItems);
    setItems([]);
    mostrarNotificacion({
      tipo: "exito",
      titulo: "¡Compra confirmada!",
      mensaje: `Pedido #${resultado.id_compra} registrado con éxito.`,
    });
    return resultado;
  }

  const cantidadTotal = items.reduce((acc, item) => acc + item.cantidad, 0);
  const subtotalTotal = items.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        cantidadTotal,
        subtotalTotal,
        notificacion,
        mostrarNotificacion,
        agregarAlCarrito,
        actualizarCantidad,
        quitarProducto,
        vaciarCarrito,
        finalizarCompra,
      }}
    >
      {children}
      {notificacion && (
        <div
          className={`notificacion-exito${notificacionVisible ? " mostrar" : ""} notificacion-${notificacion.tipo}`}
          role="status"
          aria-live="polite"
        >
          <i
            className={`bi ${
              notificacion.tipo === "exito"
                ? "bi-check-circle-fill"
                : notificacion.tipo === "error"
                  ? "bi-exclamation-triangle-fill"
                  : "bi-info-circle-fill"
            }`}
          />
          <div>
            <strong>{notificacion.titulo}</strong>
            <p>{notificacion.mensaje}</p>
          </div>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart debe usarse dentro de CartProvider");
  }
  return ctx;
}
