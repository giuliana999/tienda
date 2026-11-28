export interface Categoria {
  slug: string;
  nombre: string;
  titulo: string;
}

export const CATEGORIAS: Categoria[] = [
  { slug: "cajoneras", nombre: "Cajoneras", titulo: "Categoría: Cajoneras y Cómodas" },
  { slug: "roperos", nombre: "Roperos", titulo: "Categoría: Roperos y Placares" },
  { slug: "sillas", nombre: "Sillas", titulo: "Categoría: Sillas y Asientos" },
  { slug: "racks", nombre: "Racks y TV", titulo: "Categoría: Racks y Muebles de TV" },
  { slug: "puertas", nombre: "Puertas", titulo: "Categoría: Puertas y Aberturas" },
];

export function obtenerCategoria(slug: string | undefined): Categoria | undefined {
  return CATEGORIAS.find((categoria) => categoria.slug === slug);
}
