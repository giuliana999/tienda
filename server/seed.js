// Uso: npm run seed (solo inserta si las tablas están vacías).
import bcrypt from "bcryptjs";
import { db } from "./db.js";

function detalles(lista) {
  return JSON.stringify(
    lista.map(([etiqueta, texto]) => ({ etiqueta, texto }))
  );
}

const PRODUCTOS = [
  {
    nombre: "Cajonera 3 Cajones",
    descripcion:
      "Cajonera de 3 cajones en melamina blanca con tiradores negros y estante superior. Práctica y compacta para dormitorio u oficina.",
    precio: 45000,
    stock: 5,
    categoria: "cajoneras",
    imagen: "/img/cajonera.webp",
    detalles: detalles([
      ["Material", "Melamina de primera calidad 18mm con filos de PVC."],
      ["Medidas", "60 cm (ancho) x 75 cm (alto) x 40 cm (profundidad)."],
      [
        "Detalles",
        "Correderas metálicas reforzadas, tiradores negros de aluminio y nicho superior ideal para libros o decoración.",
      ],
    ]),
  },
  {
    nombre: "Cómoda 4 Cajones",
    descripcion:
      "Cómoda cajonera de 4 cajones amplios con guías metálicas. Gran capacidad de guardado para organizar ropa y accesorios.",
    precio: 62000,
    stock: 7,
    categoria: "cajoneras",
    imagen: "/img/cajonera2.webp",
    detalles: detalles([
      ["Material", "Melamina blanca de alta resistencia."],
      ["Medidas", "80 cm (ancho) x 95 cm (alto) x 45 cm (profundidad)."],
      [
        "Detalles",
        "4 cajones ultra amplios con correderas telescópicas para apertura suave y total.",
      ],
    ]),
  },
  {
    nombre: "Mueble Organizador",
    descripcion:
      "Mueble organizador multifunción con 3 cajones, puerta lateral y nicho abierto. Diseño moderno para living o dormitorio.",
    precio: 78000,
    stock: 4,
    categoria: "cajoneras",
    imagen: "/img/cajonera3.webp",
    detalles: detalles([
      ["Material", "Melamina combinada con base estructural reforzada."],
      ["Medidas", "90 cm (ancho) x 85 cm (alto) x 40 cm (profundidad)."],
      [
        "Detalles",
        "3 cajones organizadores, 1 puerta batiente con estante interno regulable y nicho abierto.",
      ],
    ]),
  },
  {
    nombre: "Silla de Roble Clásica",
    descripcion:
      "Estructura firme en roble macizo con acabado satinado. Diseñada para comedor o sala de estar con respaldo ergonómico.",
    precio: 32000,
    stock: 10,
    categoria: "sillas",
    imagen: "/img/sillas.jpg",
    detalles: detalles([
      ["Material", "Roble macizo seleccionado, tratado con laca poliuretánica."],
      ["Medidas", "45 cm (ancho) x 90 cm (alto total) x 48 cm (profundidad)."],
      [
        "Resistencia",
        "Soporta hasta 140 kg. Asiento anatómico para máximo confort.",
      ],
    ]),
  },
  {
    nombre: "Sillas Nórdicas (Pack x2)",
    descripcion:
      "Diseño escandinavo contemporáneo. Patas de madera natural con asiento reforzado. Ideal para espacios modernos.",
    precio: 58000,
    stock: 8,
    categoria: "sillas",
    imagen: "/img/sillas-nordicas-x2.jpg",
    detalles: detalles([
      ["Material", "Madera de paraíso y polipropileno de alta densidad."],
      ["Medidas", "47 cm x 82 cm x 53 cm."],
      [
        "Incluye",
        "2 sillas listas para ensamblar con tornillos Allen y llave incluida.",
      ],
    ]),
  },
  {
    nombre: "Banqueta Alta de Pino",
    descripcion:
      "Banqueta artesanal para barra o desayunador. Estructura robusta con apoyapiés en las 4 caras y encastre tradicional.",
    precio: 24500,
    stock: 15,
    categoria: "sillas",
    imagen: "/img/banqueta-alta-pino.jpg",
    detalles: detalles([
      [
        "Material",
        "Pino elliotis secado en horno, lijado fino listo para pintar o barnizar.",
      ],
      ["Medidas", "Asiento 30x30 cm, altura 75 cm."],
      ["Uso", "Perfecta para barras desayunadoras o quinchos."],
    ]),
  },
  {
    nombre: 'Rack TV Nórdico 55"',
    descripcion:
      "Mueble para TV hasta 55 pulgadas con puertas corredizas y nicho central pasacables para consolas y decodificadores.",
    precio: 89000,
    stock: 6,
    categoria: "racks",
    imagen: "/img/rack-tv.webp",
    detalles: detalles([
      [
        "Material",
        "MDP de alta densidad con acabado texturado simil madera y blanco mate.",
      ],
      ["Medidas", "140 cm (largo) x 55 cm (alto) x 38 cm (profundidad)."],
      [
        "Capacidad",
        "Apto televisores de hasta 55 pulgadas. Soporta hasta 45 kg distribuidos.",
      ],
    ]),
  },
  {
    nombre: 'Rack TV Industrial 65"',
    descripcion:
      "Estructura moderna en roble claro y blanco. Gran capacidad de apoyo y compartimentos laterales para guardado.",
    precio: 115000,
    stock: 4,
    categoria: "racks",
    imagen: "/img/rack-tv-industrial-65.jpg",
    detalles: detalles([
      [
        "Material",
        "Estructura mixta reforzada de melamina 18mm y regatones plásticos para no rayar el piso.",
      ],
      ["Medidas", "160 cm (largo) x 60 cm (alto) x 40 cm (profundidad)."],
      [
        "Detalles",
        "2 puertas batientes con bisagras metálicas y doble nicho pasacables.",
      ],
    ]),
  },
  {
    nombre: 'Mesa TV Compacta 43"',
    descripcion:
      "Diseño minimalista para departamentos o dormitorios. Fácil armado y limpieza, con espacio para audio y video.",
    precio: 64000,
    stock: 5,
    categoria: "racks",
    imagen: "/img/mesa-tv-compacta-43.jpg",
    detalles: detalles([
      ["Material", "Melamina blanca resistente a rayones y humedad suave."],
      ["Medidas", "110 cm (largo) x 50 cm (alto) x 35 cm (profundidad)."],
      ["Uso", "Apto living pequeño o habitación matrimonial."],
    ]),
  },
  {
    nombre: "Puerta Principal Maciza",
    descripcion:
      "Puerta exterior construida en madera maciza dura de primera calidad. Tratamiento para intemperie y cerradura de seguridad.",
    precio: 140000,
    stock: 3,
    categoria: "puertas",
    imagen: "/img/puertas.jpg",
    detalles: detalles([
      ["Material", "Cedro o Guayubira maciza de 2 pulgadas, secada en horno."],
      ["Medidas estándar", "80 cm / 90 cm x 205 cm de alto."],
      ["Incluye", "Marco de madera dura y cerradura de seguridad doble perno."],
    ]),
  },
  {
    nombre: "Puerta Placa Interior",
    descripcion:
      "Puerta para paso interior con marco de chapa o madera. Acabado para pintar o lustrar, ideal para habitaciones y baños.",
    precio: 48000,
    stock: 5,
    categoria: "puertas",
    imagen: "/img/puerta-placa-interior.jpg",
    detalles: detalles([
      ["Material", "Enchapada en cedrillo o MDF listo para pintar."],
      ["Medidas", "70 cm x 200 cm (medida de hoja estándar)."],
      ["Terminación", "Bisagras pomela reforzadas y cerradura común con llave."],
    ]),
  },
  {
    nombre: "Puerta Granero Corrediza",
    descripcion:
      "Estilo rústico e industrial moderno. Incluye kit completo de riel de hierro forjado negro y tirador embutido.",
    precio: 98000,
    stock: 4,
    categoria: "puertas",
    imagen: "/img/puerta-granero-corrediza.jpg",
    detalles: detalles([
      [
        "Material",
        "Tablas macizas seleccionadas ensambladas tipo Z con vetas a la vista.",
      ],
      ["Medidas", "90 cm x 210 cm."],
      [
        "Incluye",
        "Riel superior de 2 metros de acero carbono negro, rodamientos silenciosos y guía de piso.",
      ],
    ]),
  },
  {
    nombre: "Ropero 2 Puertas Corredizas",
    descripcion:
      "Ropero amplio de líneas modernas con puertas corredizas sobre riel de aluminio, barral para perchas y estantes internos.",
    precio: 185000,
    stock: 4,
    categoria: "roperos",
    imagen: "/img/ropero.webp",
    detalles: detalles([
      ["Material", "Melamina 18mm con tapacantos de PVC reforzado."],
      ["Medidas", "150 cm (ancho) x 200 cm (alto) x 58 cm (profundidad)."],
      [
        "Distribución",
        "Barral metálico reforzado, baulera superior y 4 estantes regulables.",
      ],
    ]),
  },
  {
    nombre: "Placard 4 Puertas con Cajones",
    descripcion:
      "Placard familiar de gran capacidad con 4 puertas batientes y 3 cajones inferiores con correderas metálicas.",
    precio: 220000,
    stock: 3,
    categoria: "roperos",
    imagen: "/img/placard-4-puertas.jpg",
    detalles: detalles([
      ["Material", "Melamina de alta densidad con acabado simil madera y blanco."],
      ["Medidas", "180 cm (ancho) x 210 cm (alto) x 55 cm (profundidad)."],
      [
        "Detalles",
        "Bisagras metálicas cazoleta, 3 cajones amplios y doble espacio de colgado.",
      ],
    ]),
  },
  {
    nombre: "Ropero Juvenil Compacto",
    descripcion:
      "Diseño funcional ideal para dormitorios juveniles o espacios reducidos. Combina colgado, estantes y zapatero inferior.",
    precio: 135000,
    stock: 6,
    categoria: "roperos",
    imagen: "/img/ropero-juvenil-compacto.jpg",
    detalles: detalles([
      ["Material", "MDP 15mm revestido en melamina blanca lavable."],
      ["Medidas", "100 cm (ancho) x 190 cm (alto) x 50 cm (profundidad)."],
      [
        "Detalles",
        "2 puertas batientes con tiradores ergonómicos y 2 cajones inferiores.",
      ],
    ]),
  },
  {
    nombre: "Chifonier 5 Cajones Alto",
    descripcion:
      "Chifonier angosto y vertical pensado para aprovechar al máximo el espacio en dormitorios o vestidores.",
    precio: 74000,
    stock: 6,
    categoria: "cajoneras",
    imagen: "/img/chifonier-5-cajones.jpg",
    detalles: detalles([
      ["Material", "Melamina 18mm con terminación mate antihuella."],
      ["Medidas", "55 cm (ancho) x 115 cm (alto) x 42 cm (profundidad)."],
      [
        "Detalles",
        "5 cajones profundos con guías telescópicas y patas niveladoras.",
      ],
    ]),
  },
  {
    nombre: "Mesa de Luz 2 Cajones",
    descripcion:
      "Mesa de luz moderna de estilo minimalista con 2 cajones y bandeja superior ideal para lámpara y objetos personales.",
    precio: 36000,
    stock: 12,
    categoria: "cajoneras",
    imagen: "/img/mesa-luz-2-cajones.jpg",
    detalles: detalles([
      ["Material", "Melamina blanca combinada con detalles en madera natural."],
      ["Medidas", "45 cm (ancho) x 58 cm (alto) x 38 cm (profundidad)."],
      [
        "Detalles",
        "Correderas metálicas silenciosas y base elevada para fácil limpieza.",
      ],
    ]),
  },
  {
    nombre: "Cómoda Doble 6 Cajones",
    descripcion:
      "Cómoda amplia de doble columna con 6 cajones espaciosos. Perfecta como mueble principal de guardado en el dormitorio.",
    precio: 94000,
    stock: 5,
    categoria: "cajoneras",
    imagen: "/img/comoda-doble-6-cajones.jpg",
    detalles: detalles([
      ["Material", "Melamina 18mm con tapa superior reforzada de 25mm."],
      ["Medidas", "120 cm (ancho) x 82 cm (alto) x 45 cm (profundidad)."],
      [
        "Detalles",
        "6 cajones simétricos con correderas reforzadas y fondo encastrado.",
      ],
    ]),
  },
];

const existeProducto = db.prepare("SELECT 1 FROM PRODUCTO WHERE nombre = ?");
const insertar = db.prepare(
  "INSERT INTO PRODUCTO (nombre, descripcion, precio, stock, categoria, imagen, detalles) VALUES (?, ?, ?, ?, ?, ?, ?)"
);

let insertados = 0;
for (const p of PRODUCTOS) {
  if (!existeProducto.get(p.nombre)) {
    insertar.run(p.nombre, p.descripcion, p.precio, p.stock, p.categoria, p.imagen, p.detalles);
    insertados++;
  }
}

if (insertados > 0) {
  console.log(`Se insertaron ${insertados} productos nuevos.`);
} else {
  console.log("Todos los productos del catálogo ya están cargados.");
}

const DEMO_EMAIL = "demo@carpinteria.com";
const usuarioExiste = db.prepare("SELECT 1 FROM USUARIO WHERE email = ?").get(DEMO_EMAIL);
if (!usuarioExiste) {
  const hash = bcrypt.hashSync("demo1234", 10);
  db.prepare(
    "INSERT INTO USUARIO (nombre, apellido, email, contrasena_hash) VALUES (?, ?, ?, ?)"
  ).run("Usuario", "Demo", DEMO_EMAIL, hash);
  console.log(`Usuario demo creado: ${DEMO_EMAIL} / demo1234`);
} else {
  console.log("El usuario demo ya existe.");
}
