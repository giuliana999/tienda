import { Link, NavLink, useLocation } from "react-router";
import { CATEGORIAS } from "~/data/categorias";
import { useCarrito } from "~/context/CarritoContext";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `nav-link${isActive ? " active" : ""}`;

export function Navbar() {
  const { pathname } = useLocation();
  const { cantidadTotal } = useCarrito();
  const enCategorias = pathname.startsWith("/categorias");
  const etiquetaCarrito =
    cantidadTotal > 0
      ? `Carrito, ${cantidadTotal} producto${cantidadTotal === 1 ? "" : "s"}`
      : "Carrito vacío";

  return (
    <header>
      <nav className="navbar navbar-expand-lg navbar-carpinteria sticky-top">
        <div className="container">
          <Link className="navbar-brand" to="/">
            Alto Mueble
          </Link>

          <button
            className="navbar-toggler border-0 shadow-none"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarContenido"
            aria-controls="navbarContenido"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="navbarContenido">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-4">
              <li className="nav-item">
                <NavLink to="/" className={navLinkClass} end>
                  Inicio
                </NavLink>
              </li>

              <li className="nav-item dropdown">
                <a
                  className={`nav-link dropdown-toggle${enCategorias ? " active" : ""}`}
                  href="#"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  Categorías
                </a>
                <ul className="dropdown-menu dropdown-menu-dark">
                  {CATEGORIAS.map((categoria) => (
                    <li key={categoria.slug}>
                      <Link
                        className="dropdown-item"
                        to={`/categorias/${categoria.slug}`}
                      >
                        {categoria.nombre}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>

              <li className="nav-item">
                <NavLink to="/nosotros" className={navLinkClass}>
                  Sobre nosotros
                </NavLink>
              </li>

              <li className="nav-item">
                <NavLink to="/ayuda" className={navLinkClass}>
                  Ayuda
                </NavLink>
              </li>
            </ul>

            <div className="d-flex align-items-center gap-2 mt-2 mt-lg-0">
              <button
                type="button"
                className="btn btn-outline-light btn-nav-auth"
                data-bs-toggle="modal"
                data-bs-target="#modal-login"
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                className="btn btn-agregar btn-nav-auth"
                data-bs-toggle="modal"
                data-bs-target="#modal-registro"
              >
                Registrarse
              </button>
              <NavLink
                to="/carrito"
                className={({ isActive }) =>
                  `btn-carrito${isActive ? " activo" : ""}`
                }
                aria-label={etiquetaCarrito}
              >
                <i className="bi bi-cart3" />
                <span className="badge-carrito" aria-hidden="true">
                  {cantidadTotal > 0 ? cantidadTotal : ""}
                </span>
              </NavLink>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
