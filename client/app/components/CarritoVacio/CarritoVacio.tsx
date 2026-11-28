import { Link } from "react-router";

const CATEGORIAS_DESTACADAS = [
  {
    slug: "sillas",
    nombre: "Sillas y asientos",
    detalle: "12 productos",
    imagen: "/img/sillas-categoria.jpg",
  },
  {
    slug: "racks",
    nombre: "Racks y TV",
    detalle: "8 productos",
    imagen: "/img/rack-tv.webp",
  },
  {
    slug: "puertas",
    nombre: "Puertas y aberturas",
    detalle: "6 productos",
    imagen: "/img/puertas-categoria.jpg",
  },
];

export function CarritoVacio() {
  return (
    <main className="carrito-page">
      <div className="container py-4 py-lg-5">
        <section className="vacio-hero">
          <div className="vacio-icono" aria-hidden="true">
            <i className="bi bi-cart-x" />
          </div>
          <p className="eyebrow mb-2">Tu carrito</p>
          <h1>Tu carrito está vacío</h1>
          <p>
            Todavía no elegiste muebles. Recorré el catálogo y armá tu selección:
            guardamos el carrito por 30 días.
          </p>
          <div className="d-flex flex-column flex-sm-row justify-content-center gap-2">
            <Link to="/" className="btn btn-am">
              <i className="bi bi-grid me-1" /> Ver todos los muebles
            </Link>
            <Link to="/" className="btn btn-borde">
              Ver más buscados <i className="bi bi-arrow-right ms-1" />
            </Link>
          </div>
          <p className="mt-4 mb-0 small text-secondary">
            <i className="bi bi-shield-check text-success me-1" /> Compra
            protegida y envío cuidado en todos los pedidos.
          </p>
        </section>

        <section className="mt-4 mt-lg-5">
          <div className="text-center mb-4">
            <p className="eyebrow mb-1">Categorías</p>
            <h2 className="section-title">Empezá por acá</h2>
            <p className="section-sub">Nuestras líneas de muebles más elegidas.</p>
          </div>

          <div className="row g-3 g-lg-4">
            {CATEGORIAS_DESTACADAS.map((categoria) => (
              <div className="col-md-4" key={categoria.slug}>
                <Link className="cat-card" to={`/categorias/${categoria.slug}`}>
                  <img src={categoria.imagen} alt={categoria.nombre} />
                  <div className="cat-card-body">
                    <small>{categoria.detalle}</small>
                    <h2>{categoria.nombre}</h2>
                    <span>
                      Explorar categoría <i className="bi bi-arrow-right" />
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </section>

        <div className="card ayuda-strip">
          <div className="icono" aria-hidden="true">
            <i className="bi bi-whatsapp" />
          </div>
          <div>
            <h2>¿Necesitás una mano para elegir?</h2>
            <p>Escribinos y te asesoramos con medidas, materiales y entregas.</p>
          </div>
          <Link to="/ayuda" className="btn btn-am ms-auto">
            Escribinos
          </Link>
        </div>
      </div>
    </main>
  );
}
