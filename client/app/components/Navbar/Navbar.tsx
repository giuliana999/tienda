import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { CATEGORIAS } from "~/data/categorias";
import { useCart } from "~/context/CartContext";

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `nav-link${isActive ? " active" : ""}`;

export function Navbar() {
  const { pathname } = useLocation();
  const { cantidadTotal } = useCart();
  const [animarBadge, setAnimarBadge] = useState(false);
  const enCategorias = pathname.startsWith("/categorias");

  useEffect(() => {
    if (cantidadTotal === 0) return;
    setAnimarBadge(true);
    const t = setTimeout(() => setAnimarBadge(false), 450);
    return () => clearTimeout(t);
  }, [cantidadTotal]);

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
            aria-label="Abrir menú de navegación"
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
              <Link to="/carrito" className="btn-carrito-nav">
                <i className="bi bi-bag text-madera" />
                <span>Carrito</span>
                {cantidadTotal > 0 && (
                  <span
                    className={`carrito-badge-contador${animarBadge ? " pop" : ""}`}
                  >
                    {cantidadTotal}
                  </span>
                )}
              </Link>
            </div>

            <div className="d-flex align-items-center gap-2 mt-2 mt-lg-0 p-2">
            <Link to="/adminpage" className="btn-carrito-nav" title="Panel de administración">
              <i className="bi bi-shield-lock text-madera" />
              <span>Admin</span>
            </Link>

          </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
