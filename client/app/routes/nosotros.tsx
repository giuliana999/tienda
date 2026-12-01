import type { Route } from "./+types/nosotros";
import { Link } from "react-router";
import sucursales from "../img/Sucursales.jpg"; 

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
        <h1 className="text-center mb-4">Sobre nosotros</h1>
        <p className="text-center mb-4">
          Somos una carpintería artesanal especializada en la creación de muebles a medida. Nos apasiona transformar ideas en piezas únicas que reflejen la personalidad y estilo de nuestros clientes.
        </p>
        <p className="text-center mb-4">
          Cada proyecto es una oportunidad para combinar diseño, funcionalidad y calidad, asegurando que cada mueble no solo sea estéticamente atractivo, sino también duradero y práctico.
        </p>
        <p className="text-center mb-4">
          Nuestro compromiso con la excelencia y la atención al detalle nos permite ofrecer soluciones personalizadas que superan las expectativas de quienes confían en nosotros.
        </p>
        <h2 className="text-center mb-4">Nuestro equipo</h2>
        <p className="text-center mb-4">
          Contamos con un equipo de artesanos y diseñadores apasionados por su trabajo, que se dedican a cada proyecto con dedicación y profesionalismo.
        </p>

        <h2 className="text-center mb-4">Nuestras sucursales</h2>
        <p className="text-center mb-4">
          Estamos presentes en varias ubicaciones para servirte mejor. Visita una de nuestras sucursales y descubre nuestra amplia gama de muebles a medida.
        </p>
        <div className="d-flex justify-content-center my-3">
  <img
    className="img-fluid rounded"
    src={sucursales}
    alt="Nuestras sucursales"
    style={{ maxWidth: "600px", width: "100%" }}
  />
</div>

<h2>Envíos</h2>
<p>
  Ofrecemos envíos a todo el país, asegurando que tus muebles lleguen en perfectas condiciones y a tiempo. Nuestro equipo se encarga de cada detalle del proceso de envío para garantizar tu satisfacción.
</p>

<h2>Contacto</h2>
<p>
  ¿Tienes alguna pregunta o necesitas más información? No dudes en contactarnos. Estamos aquí para ayudarte.
</p>

    <div className="social-icons mb-2">
              <a href="#" aria-label="Instagram">
                <i className="bi bi-instagram" />
              </a>
              <a href="#" aria-label="Facebook">
                <i className="bi bi-facebook" />
              </a>
              <a href="#" aria-label="WhatsApp">
                <i className="bi bi-whatsapp" />
              </a>
            </div>



        <Link to="/" className="btn btn-agregar mt-3">
          <i className="bi bi-arrow-left" /> Volver al inicio
        </Link>
      </section>
    </main>
  );
}
