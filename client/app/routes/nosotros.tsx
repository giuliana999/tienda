import type { Route } from "./+types/nosotros";
import { Link } from "react-router";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Sobre nosotros - Alto Mueble" },
    { name: "description", content: "Carpintería artesanal & muebles a medida." },
  ];
}

export default function Nosotros() {
  return (
    <main className="container text-center my-5">
      <section className="py-5">
        <i className="bi bi-cone-striped display-1 text-success" />
        <h1 className="mt-4 fw-bold">Sobre nosotros</h1>
        <p className="lead text-body-secondary">
          Estamos trabajando en esta sección. ¡Muy pronto vas a poder conocer
          nuestra historia!
        </p>
        <Link to="/" className="btn btn-agregar mt-3">
          <i className="bi bi-arrow-left" /> Volver al inicio
        </Link>
      </section>
    </main>
  );
}
