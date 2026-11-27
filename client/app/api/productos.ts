export interface DetalleProducto {
  etiqueta: string;
  texto: string;
}

export interface ProductoApi {
  id_producto: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  stock: number;
  categoria: string;
  imagen: string;
  detalles: DetalleProducto[] | null;
}

export async function obtenerProductos(categoria?: string): Promise<ProductoApi[]> {
  const url = categoria
    ? `/api/productos?categoria=${encodeURIComponent(categoria)}`
    : "/api/productos";

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("No se pudieron cargar los productos");
  }
  return res.json();
}
