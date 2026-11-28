export interface ItemCarrito {
  idProducto: number;
  nombre: string;
  categoria: string;
  variante: string;
  precio: number;
  cantidad: number;
  stock: number;
  imagen: string;
  entrega: string;
}

export const CARRITO_DEMO: ItemCarrito[] = [
  {
    idProducto: 1,
    nombre: "Cajonera 3 Cajones",
    categoria: "Cajoneras",
    variante: "Blanco mate · Melamina 18 mm",
    precio: 45000,
    cantidad: 1,
    stock: 5,
    imagen: "/img/cajonera.webp",
    entrega: "Llega en 5 a 7 días hábiles",
  },
  {
    idProducto: 2,
    nombre: "Cómoda 4 Cajones",
    categoria: "Cajoneras",
    variante: "Blanco mate · Correderas telescópicas",
    precio: 62000,
    cantidad: 1,
    stock: 7,
    imagen: "/img/cajonera2.webp",
    entrega: "Llega en 5 a 7 días hábiles",
  },
  {
    idProducto: 7,
    nombre: 'Rack TV Nórdico 55"',
    categoria: "Racks y TV",
    variante: "Roble claro y blanco · Puertas corredizas",
    precio: 89000,
    cantidad: 1,
    stock: 6,
    imagen: "/img/rack-tv.webp",
    entrega: "Llega en 7 a 10 días hábiles",
  },
  {
    idProducto: 3,
    nombre: "Mueble Organizador",
    categoria: "Cajoneras",
    variante: "Blanco mate · 3 cajones y puerta lateral",
    precio: 78000,
    cantidad: 1,
    stock: 4,
    imagen: "/img/cajonera3.webp",
    entrega: "Llega en 5 a 7 días hábiles",
  },
];
