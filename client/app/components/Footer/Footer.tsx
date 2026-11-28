import { Link } from "react-router";
import { CATEGORIAS } from "~/data/categorias";

export function Footer() {
  return (
    <footer className="footer text-center">
      <div className="container">
        <div className="row align-items-center gy-3">
          <div className="col-12 col-md-4 text-md-start">
            <div className="footer-brand">Alto Mueble</div>
            <p className="small text-secondary mb-0">
              Carpintería artesanal &amp; muebles a medida.
            </p>
          </div>

          <div className="col-12 col-md-4">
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
            <p className="small mb-0">
              <Link to="/">Inicio</Link> ·{" "}
              {CATEGORIAS.map((categoria, index) => (
                <span key={categoria.slug}>
                  <Link to={`/categorias/${categoria.slug}`}>
                    {categoria.nombre === "Racks y TV" ? "Racks" : categoria.nombre}
                  </Link>
                  {index < CATEGORIAS.length - 1 && " · "}
                </span>
              ))}
            </p>
          </div>

          <div className="col-12 col-md-4 text-md-end">
            <p className="small text-secondary mb-0">
              &copy; {new Date().getFullYear()} Alto Mueble. Todos los derechos
              reservados.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
