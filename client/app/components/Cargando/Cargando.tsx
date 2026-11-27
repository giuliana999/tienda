import type { CargandoProps } from "./props";

export function Cargando({ texto = "Cargando…" }: CargandoProps) {
  return (
    <div className="text-center py-5">
      <div className="spinner-border text-secondary" role="status" />
      <p className="mt-3 text-body-secondary">{texto}</p>
    </div>
  );
}
