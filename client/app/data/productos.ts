export interface DetalleProducto {
  etiqueta: string;
  texto: string;
}

export interface Producto {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen: string;
  imagenAlt: string;
  categoria: string;
  destacado?: boolean;
  detalles: DetalleProducto[];
}

export const PRODUCTOS: Producto[] = [
  {
    id: "cajonera-3-cajones",
    nombre: "Cajonera 3 Cajones",
    descripcion:
      "Cajonera de 3 cajones en melamina blanca con tiradores negros y estante superior. Práctica y compacta para dormitorio u oficina.",
    precio: 45000,
    imagen: "/img/cajonera.webp",
    imagenAlt: "Cajonera de 3 cajones blanca",
    categoria: "cajoneras",
    destacado: true,
    detalles: [
      { etiqueta: "Material", texto: "Melamina de primera calidad 18mm con filos de PVC." },
      { etiqueta: "Medidas", texto: "60 cm (ancho) x 75 cm (alto) x 40 cm (profundidad)." },
      {
        etiqueta: "Detalles",
        texto:
          "Correderas metálicas reforzadas, tiradores negros de aluminio y nicho superior ideal para libros o decoración.",
      },
    ],
  },
  {
    id: "comoda-4-cajones",
    nombre: "Cómoda 4 Cajones",
    descripcion:
      "Cómoda cajonera de 4 cajones amplios con guías metálicas. Gran capacidad de guardado para organizar ropa y accesorios.",
    precio: 62000,
    imagen: "/img/cajonera2.webp",
    imagenAlt: "Cómoda cajonera de 4 cajones blanca",
    categoria: "cajoneras",
    destacado: true,
    detalles: [
      { etiqueta: "Material", texto: "Melamina blanca de alta resistencia." },
      { etiqueta: "Medidas", texto: "80 cm (ancho) x 95 cm (alto) x 45 cm (profundidad)." },
      {
        etiqueta: "Detalles",
        texto: "4 cajones ultra amplios con correderas telescópicas para apertura suave y total.",
      },
    ],
  },
  {
    id: "mueble-organizador",
    nombre: "Mueble Organizador",
    descripcion:
      "Mueble organizador multifunción con 3 cajones, puerta lateral y nicho abierto. Diseño moderno para living o dormitorio.",
    precio: 78000,
    imagen: "/img/cajonera3.webp",
    imagenAlt: "Mueble cajonera organizador con puerta",
    categoria: "cajoneras",
    destacado: true,
    detalles: [
      { etiqueta: "Material", texto: "Melamina combinada con base estructural reforzada." },
      { etiqueta: "Medidas", texto: "90 cm (ancho) x 85 cm (alto) x 40 cm (profundidad)." },
      {
        etiqueta: "Detalles",
        texto:
          "3 cajones organizadores, 1 puerta batiente con estante interno regulable y nicho abierto.",
      },
    ],
  },
  {
    id: "silla-roble-clasica",
    nombre: "Silla de Roble Clásica",
    descripcion:
      "Estructura firme en roble macizo con acabado satinado. Diseñada para comedor o sala de estar con respaldo ergonómico.",
    precio: 32000,
    imagen: "/img/sillas.jpg",
    imagenAlt: "Silla de Roble Clásica",
    categoria: "sillas",
    detalles: [
      { etiqueta: "Material", texto: "Roble macizo seleccionado, tratado con laca poliuretánica." },
      { etiqueta: "Medidas", texto: "45 cm (ancho) x 90 cm (alto total) x 48 cm (profundidad)." },
      {
        etiqueta: "Resistencia",
        texto: "Soporta hasta 140 kg. Asiento anatómico para máximo confort.",
      },
    ],
  },
  {
    id: "sillas-nordicas-pack",
    nombre: "Sillas Nórdicas (Pack x2)",
    descripcion:
      "Diseño escandinavo contemporáneo. Patas de madera natural con asiento reforzado. Ideal para espacios modernos.",
    precio: 58000,
    imagen: "/img/sillas.jpg",
    imagenAlt: "Juego de Sillas Nórdicas",
    categoria: "sillas",
    detalles: [
      { etiqueta: "Material", texto: "Madera de paraíso y polipropileno de alta densidad." },
      { etiqueta: "Medidas", texto: "47 cm x 82 cm x 53 cm." },
      {
        etiqueta: "Incluye",
        texto: "2 sillas listas para ensamblar con tornillos Allen y llave incluida.",
      },
    ],
  },
  {
    id: "banqueta-alta-pino",
    nombre: "Banqueta Alta de Pino",
    descripcion:
      "Banqueta artesanal para barra o desayunador. Estructura robusta con apoyapiés en las 4 caras y encastre tradicional.",
    precio: 24500,
    imagen: "/img/sillas.jpg",
    imagenAlt: "Banqueta Alta de Pino",
    categoria: "sillas",
    detalles: [
      {
        etiqueta: "Material",
        texto: "Pino elliotis secado en horno, lijado fino listo para pintar o barnizar.",
      },
      { etiqueta: "Medidas", texto: "Asiento 30x30 cm, altura 75 cm." },
      { etiqueta: "Uso", texto: "Perfecta para barras desayunadoras o quinchos." },
    ],
  },
  {
    id: "rack-tv-nordico-55",
    nombre: 'Rack TV Nórdico 55"',
    descripcion:
      "Mueble para TV hasta 55 pulgadas con puertas corredizas y nicho central pasacables para consolas y decodificadores.",
    precio: 89000,
    imagen: "/img/rack-tv.webp",
    imagenAlt: "Rack TV Nórdico",
    categoria: "racks",
    detalles: [
      {
        etiqueta: "Material",
        texto: "MDP de alta densidad con acabado texturado simil madera y blanco mate.",
      },
      { etiqueta: "Medidas", texto: "140 cm (largo) x 55 cm (alto) x 38 cm (profundidad)." },
      {
        etiqueta: "Capacidad",
        texto: "Apto televisores de hasta 55 pulgadas. Soporta hasta 45 kg distribuidos.",
      },
    ],
  },
  {
    id: "rack-tv-industrial-65",
    nombre: 'Rack TV Industrial 65"',
    descripcion:
      "Estructura moderna en roble claro y blanco. Gran capacidad de apoyo y compartimentos laterales para guardado.",
    precio: 115000,
    imagen: "/img/rack-tv.webp",
    imagenAlt: "Rack TV Industrial",
    categoria: "racks",
    detalles: [
      {
        etiqueta: "Material",
        texto:
          "Estructura mixta reforzada de melamina 18mm y regatones plásticos para no rayar el piso.",
      },
      { etiqueta: "Medidas", texto: "160 cm (largo) x 60 cm (alto) x 40 cm (profundidad)." },
      {
        etiqueta: "Detalles",
        texto: "2 puertas batientes con bisagras metálicas y doble nicho pasacables.",
      },
    ],
  },
  {
    id: "mesa-tv-compacta-43",
    nombre: 'Mesa TV Compacta 43"',
    descripcion:
      "Diseño minimalista para departamentos o dormitorios. Fácil armado y limpieza, con espacio para audio y video.",
    precio: 64000,
    imagen: "/img/rack-tv.webp",
    imagenAlt: "Mesa de TV Compacta",
    categoria: "racks",
    detalles: [
      { etiqueta: "Material", texto: "Melamina blanca resistente a rayones y humedad suave." },
      { etiqueta: "Medidas", texto: "110 cm (largo) x 50 cm (alto) x 35 cm (profundidad)." },
      { etiqueta: "Uso", texto: "Apto living pequeño o habitación matrimonial." },
    ],
  },
  {
    id: "puerta-principal-maciza",
    nombre: "Puerta Principal Maciza",
    descripcion:
      "Puerta exterior construida en madera maciza dura de primera calidad. Tratamiento para intemperie y cerradura de seguridad.",
    precio: 140000,
    imagen: "/img/puertas.jpg",
    imagenAlt: "Puerta Principal Maciza",
    categoria: "puertas",
    detalles: [
      { etiqueta: "Material", texto: "Cedro o Guayubira maciza de 2 pulgadas, secada en horno." },
      { etiqueta: "Medidas estándar", texto: "80 cm / 90 cm x 205 cm de alto." },
      { etiqueta: "Incluye", texto: "Marco de madera dura y cerradura de seguridad doble perno." },
    ],
  },
  {
    id: "puerta-placa-interior",
    nombre: "Puerta Placa Interior",
    descripcion:
      "Puerta para paso interior con marco de chapa o madera. Acabado para pintar o lustrar, ideal para habitaciones y baños.",
    precio: 48000,
    imagen: "/img/puertas.jpg",
    imagenAlt: "Puerta Placa Interior",
    categoria: "puertas",
    detalles: [
      { etiqueta: "Material", texto: "Enchapada en cedrillo o MDF listo para pintar." },
      { etiqueta: "Medidas", texto: "70 cm x 200 cm (medida de hoja estándar)." },
      { etiqueta: "Terminación", texto: "Bisagras pomela reforzadas y cerradura común con llave." },
    ],
  },
  {
    id: "puerta-granero-corrediza",
    nombre: "Puerta Granero Corrediza",
    descripcion:
      "Estilo rústico e industrial moderno. Incluye kit completo de riel de hierro forjado negro y tirador embutido.",
    precio: 98000,
    imagen: "/img/puertas.jpg",
    imagenAlt: "Puerta Granero Corrediza",
    categoria: "puertas",
    detalles: [
      {
        etiqueta: "Material",
        texto: "Tablas macizas seleccionadas ensambladas tipo Z con vetas a la vista.",
      },
      { etiqueta: "Medidas", texto: "90 cm x 210 cm." },
      {
        etiqueta: "Incluye",
        texto:
          "Riel superior de 2 metros de acero carbono negro, rodamientos silenciosos y guía de piso.",
      },
    ],
  },
];

export function productosDestacados(): Producto[] {
  return PRODUCTOS.filter((producto) => producto.destacado);
}

export function productosPorCategoria(slug: string): Producto[] {
  return PRODUCTOS.filter((producto) => producto.categoria === slug);
}
