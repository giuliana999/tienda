export interface DatosComprador {
  nombre: string;
  apellido: string;
  email: string;
  dni: string;
  celular: string;
}

export interface ItemCheckout {
  id_producto: number;
  cantidad: number;
}

export interface ItemCompraConfirmada {
  id_producto: number;
  nombre: string;
  precio: number;
  imagen: string;
  cantidad: number;
  subtotal: number;
}

export interface RespuestaCheckout {
  id_compra: number;
  fecha: string;
  total: number;
  cliente: DatosComprador & { id_usuario: number };
  items: ItemCompraConfirmada[];
}

export interface CompraConsultada {
  id_compra: number;
  fecha: string;
  total: number;
  nombre: string;
  apellido: string;
  email: string;
  dni: string;
  celular: string;
  items: {
    id_producto: number;
    cantidad: number;
    precio_unitario: number;
    nombre: string;
    imagen: string;
  }[];
}

export async function finalizarCompraApi(
  cliente: DatosComprador,
  items: ItemCheckout[]
): Promise<RespuestaCheckout> {
  const res = await fetch("/api/compras/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cliente, items }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error ?? "No se pudo confirmar la compra");
  }
  return data;
}

export async function consultarComprasApi(params: {
  email?: string;
  dni?: string;
}): Promise<CompraConsultada[]> {
  const query = new URLSearchParams();
  if (params.email?.trim()) query.set("email", params.email.trim());
  if (params.dni?.trim()) query.set("dni", params.dni.trim());

  const res = await fetch(`/api/compras/consultar?${query.toString()}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error ?? "No se pudieron consultar las compras");
  }
  return data;
}
