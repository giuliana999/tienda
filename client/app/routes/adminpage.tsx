import { useEffect, useState } from "react";
import {
  obtenerProductos,
  type ProductoApi,
  type DetalleProducto,
} from "../api/productos";
import { CATEGORIAS } from "../data/categorias";

const API_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:3001/api";

interface AdminUsuario {
  id_usuario: number;
  nombre: string;
  apellido: string;
  email: string;
  rol: string;
}

interface AdminItem extends AdminUsuario {
  dni?: string;
  celular?: string;
}

interface ProductoForm {
  nombre: string;
  descripcion: string;
  precio: string;
  stock: string;
  categoria: string;
  imagen: string;
  detalles: DetalleProducto[];
}

interface AdminForm {
  nombre: string;
  apellido: string;
  email: string;
  contrasena: string;
  dni: string;
  celular: string;
}

const FORM_INICIAL: ProductoForm = {
  nombre: "",
  descripcion: "",
  precio: "",
  stock: "",
  categoria: "",
  imagen: "",
  detalles: [],
};

const ADMIN_FORM_INICIAL: AdminForm = {
  nombre: "",
  apellido: "",
  email: "",
  contrasena: "",
  dni: "",
  celular: "",
};

export default function AdminPage() {
  // Sesión de administrador
  const [token, setToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUsuario | null>(null);
  const [email, setEmail] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [errorLogin, setErrorLogin] = useState("");
  const [enviandoLogin, setEnviandoLogin] = useState(false);

  // Pestaña activa dentro del panel
  const [seccionActiva, setSeccionActiva] = useState<"productos" | "admins">(
    "productos"
  );

  // Estado del CRUD de productos
  const [productos, setProductos] = useState<ProductoApi[]>([]);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductoForm>(FORM_INICIAL);
  const [modoImagen, setModoImagen] = useState<"url" | "archivo">("url");
  const [archivoImagen, setArchivoImagen] = useState<File | null>(null);

  // Estado del CRUD de administradores
  const [admins, setAdmins] = useState<AdminItem[]>([]);
  const [cargandoAdmins, setCargandoAdmins] = useState(false);
  const [guardandoAdmin, setGuardandoAdmin] = useState(false);
  const [editandoAdminId, setEditandoAdminId] = useState<number | null>(null);
  const [adminForm, setAdminForm] = useState<AdminForm>(ADMIN_FORM_INICIAL);

  // Feedback general
  const [mensaje, setMensaje] = useState<{
    tipo: "success" | "danger";
    texto: string;
  } | null>(null);

  // Recuperar sesión guardada al cargar
  useEffect(() => {
    const savedToken = localStorage.getItem("admin_token");
    const savedUser = localStorage.getItem("admin_usuario");
    if (savedToken) setToken(savedToken);
    if (savedUser) {
      try {
        setAdminUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("admin_usuario");
      }
    }
  }, []);

  // Cargar productos cuando hay sesión activa
  useEffect(() => {
    if (!token) return;
    cargarProductos();
  }, [token]);

  // Cargar administradores cuando se abre la pestaña "admins"
  useEffect(() => {
    if (!token || seccionActiva !== "admins") return;
    cargarAdmins();
  }, [token, seccionActiva]);

  async function cargarProductos() {
    setCargando(true);
    try {
      const data = await obtenerProductos();
      setProductos(data);
    } catch {
      setMensaje({
        tipo: "danger",
        texto: "No se pudieron cargar los productos desde la API.",
      });
    } finally {
      setCargando(false);
    }
  }

  async function cargarAdmins() {
    if (!token) return;
    setCargandoAdmins(true);
    try {
      const res = await fetch(`${API_URL}/admins`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setMensaje({
          tipo: "danger",
          texto: data?.error ?? "No se pudieron cargar los administradores.",
        });
        return;
      }
      setAdmins(data);
    } catch {
      setMensaje({
        tipo: "danger",
        texto: "Error de conexión al cargar administradores.",
      });
    } finally {
      setCargandoAdmins(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setErrorLogin("");

    if (!email.trim() || !contrasena.trim()) {
      setErrorLogin("Completá email y contraseña.");
      return;
    }

    setEnviandoLogin(true);
    try {
      const res = await fetch(`${API_URL}/usuarios/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          contrasena,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorLogin(data.error ?? "No se pudo iniciar sesión.");
        return;
      }

      if (data.usuario?.rol !== "admin") {
        setErrorLogin("Este acceso es exclusivo para administradores.");
        return;
      }

      localStorage.setItem("admin_token", data.token);
      localStorage.setItem("admin_usuario", JSON.stringify(data.usuario));
      setToken(data.token);
      setAdminUser(data.usuario);
      setContrasena("");
    } catch {
      setErrorLogin("Error de conexión con el servidor.");
    } finally {
      setEnviandoLogin(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_usuario");
    setToken(null);
    setAdminUser(null);
    setSeccionActiva("productos");
    cancelarEdicion();
    cancelarEdicionAdmin();
  }

  // --- FUNCIONES DE PRODUCTOS ---
  function iniciarEdicion(producto: ProductoApi) {
    setEditandoId(producto.id_producto);
    setForm({
      nombre: producto.nombre,
      descripcion: producto.descripcion ?? "",
      precio: String(producto.precio),
      stock: String(producto.stock),
      categoria: producto.categoria,
      imagen: producto.imagen ?? "",
      detalles: Array.isArray(producto.detalles) ? [...producto.detalles] : [],
    });
    setModoImagen("url");
    setArchivoImagen(null);
    setMensaje(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelarEdicion() {
    setEditandoId(null);
    setForm(FORM_INICIAL);
    setModoImagen("url");
    setArchivoImagen(null);
  }

  function handleSeleccionarArchivo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMensaje({
        tipo: "danger",
        texto: "Seleccioná un archivo de imagen válido.",
      });
      return;
    }

    setArchivoImagen(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, imagen: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  }

  function agregarDetalle() {
    setForm((prev) => ({
      ...prev,
      detalles: [...prev.detalles, { etiqueta: "", texto: "" }],
    }));
  }

  function actualizarDetalle(
    index: number,
    campo: keyof DetalleProducto,
    valor: string
  ) {
    setForm((prev) => {
      const nuevos = [...prev.detalles];
      nuevos[index] = { ...nuevos[index], [campo]: valor };
      return { ...prev, detalles: nuevos };
    });
  }

  function eliminarDetalle(index: number) {
    setForm((prev) => ({
      ...prev,
      detalles: prev.detalles.filter((_, i) => i !== index),
    }));
  }

  async function handleGuardarProducto(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;

    const precioNum = Number(form.precio);
    const stockNum = Number(form.stock);

    if (Number.isNaN(precioNum) || precioNum < 0) {
      setMensaje({ tipo: "danger", texto: "Ingresá un precio válido." });
      return;
    }
    if (!Number.isInteger(stockNum) || stockNum < 0) {
      setMensaje({
        tipo: "danger",
        texto: "El stock debe ser un número entero mayor o igual a 0.",
      });
      return;
    }

    const detallesLimpios = form.detalles.filter(
      (d) => d.etiqueta.trim() !== "" || d.texto.trim() !== ""
    );

    const payload = {
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim() || null,
      precio: precioNum,
      stock: stockNum,
      categoria: form.categoria.trim(),
      imagen: form.imagen.trim(),
      detalles: detallesLimpios.length > 0 ? detallesLimpios : null,
    };

    setGuardando(true);
    try {
      const esEdicion = editandoId !== null;
      const url = esEdicion
        ? `${API_URL}/productos/${editandoId}`
        : `${API_URL}/productos`;
      const method = esEdicion ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = esEdicion && res.status === 204 ? null : await res.json();

      if (res.status === 401 || res.status === 403) {
        handleLogout();
        setErrorLogin(
          data?.error ?? "Tu sesión expiró o no tenés permisos de admin."
        );
        return;
      }

      if (!res.ok) {
        setMensaje({
          tipo: "danger",
          texto: data?.error ?? "No se pudo guardar el producto.",
        });
        return;
      }

      if (esEdicion) {
        setProductos((prev) =>
          prev.map((p) => (p.id_producto === editandoId ? data : p))
        );
        setMensaje({ tipo: "success", texto: "Producto actualizado." });
      } else {
        setProductos((prev) => [data, ...prev]);
        setMensaje({ tipo: "success", texto: "Producto creado." });
      }

      cancelarEdicion();
    } catch {
      setMensaje({
        tipo: "danger",
        texto: "Error de conexión al guardar el producto.",
      });
    } finally {
      setGuardando(false);
    }
  }

  async function handleEliminarProducto(producto: ProductoApi) {
    if (!token) return;

    const confirmar = window.confirm(
      `¿Seguro que querés eliminar "${producto.nombre}"?`
    );
    if (!confirmar) return;

    try {
      const res = await fetch(`${API_URL}/productos/${producto.id_producto}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401 || res.status === 403) {
        handleLogout();
        setErrorLogin("Tu sesión expiró o no tenés permisos de admin.");
        return;
      }

      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => null);
        setMensaje({
          tipo: "danger",
          texto: data?.error ?? "No se pudo eliminar el producto.",
        });
        return;
      }

      setProductos((prev) =>
        prev.filter((p) => p.id_producto !== producto.id_producto)
      );
      if (editandoId === producto.id_producto) {
        cancelarEdicion();
      }
      setMensaje({
        tipo: "success",
        texto: `"${producto.nombre}" eliminado.`,
      });
    } catch {
      setMensaje({
        tipo: "danger",
        texto: "Error de conexión al eliminar el producto.",
      });
    }
  }

  // --- FUNCIONES DE ADMINISTRADORES ---
  function iniciarEdicionAdmin(admin: AdminItem) {
    setEditandoAdminId(admin.id_usuario);
    setAdminForm({
      nombre: admin.nombre,
      apellido: admin.apellido,
      email: admin.email,
      contrasena: "",
      dni: admin.dni ?? "",
      celular: admin.celular ?? "",
    });
    setMensaje(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelarEdicionAdmin() {
    setEditandoAdminId(null);
    setAdminForm(ADMIN_FORM_INICIAL);
  }

  async function handleGuardarAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;

    const esEdicion = editandoAdminId !== null;
    if (!esEdicion && adminForm.contrasena.trim().length < 6) {
      setMensaje({
        tipo: "danger",
        texto: "La contraseña debe tener al menos 6 caracteres.",
      });
      return;
    }

    const payload: Record<string, string> = {
      nombre: adminForm.nombre.trim(),
      apellido: adminForm.apellido.trim(),
      email: adminForm.email.trim().toLowerCase(),
      dni: adminForm.dni.trim(),
      celular: adminForm.celular.trim(),
    };

    if (adminForm.contrasena.trim().length > 0) {
      payload.contrasena = adminForm.contrasena.trim();
    }

    setGuardandoAdmin(true);
    try {
      const url = esEdicion
        ? `${API_URL}/admins/${editandoAdminId}`
        : `${API_URL}/admins`;
      const method = esEdicion ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.status === 401 || res.status === 403) {
        handleLogout();
        setErrorLogin(
          data?.error ?? "Tu sesión expiró o no tenés permisos de admin."
        );
        return;
      }

      if (!res.ok) {
        setMensaje({
          tipo: "danger",
          texto: data?.error ?? "No se pudo guardar el administrador.",
        });
        return;
      }

      if (esEdicion) {
        setAdmins((prev) =>
          prev.map((a) => (a.id_usuario === editandoAdminId ? data : a))
        );
        if (adminUser?.id_usuario === editandoAdminId) {
          const updatedUser = {
            ...adminUser,
            nombre: data.nombre,
            apellido: data.apellido,
            email: data.email,
          };
          setAdminUser(updatedUser);
          localStorage.setItem("admin_usuario", JSON.stringify(updatedUser));
        }
        setMensaje({ tipo: "success", texto: "Administrador actualizado." });
      } else {
        setAdmins((prev) => [...prev, data]);
        setMensaje({ tipo: "success", texto: "Nuevo administrador agregado." });
      }

      cancelarEdicionAdmin();
    } catch {
      setMensaje({
        tipo: "danger",
        texto: "Error de conexión al guardar el administrador.",
      });
    } finally {
      setGuardandoAdmin(false);
    }
  }

  async function handleEliminarAdmin(admin: AdminItem) {
    if (!token) return;

    const confirmar = window.confirm(
      `¿Seguro que querés eliminar al administrador ${admin.nombre} ${admin.apellido} (${admin.email})?`
    );
    if (!confirmar) return;

    try {
      const res = await fetch(`${API_URL}/admins/${admin.id_usuario}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401 || res.status === 403) {
        handleLogout();
        setErrorLogin("Tu sesión expiró o no tenés permisos de admin.");
        return;
      }

      if (!res.ok && res.status !== 204) {
        const data = await res.json().catch(() => null);
        setMensaje({
          tipo: "danger",
          texto: data?.error ?? "No se pudo eliminar el administrador.",
        });
        return;
      }

      setAdmins((prev) => prev.filter((a) => a.id_usuario !== admin.id_usuario));
      if (editandoAdminId === admin.id_usuario) {
        cancelarEdicionAdmin();
      }
      setMensaje({
        tipo: "success",
        texto: `Administrador ${admin.email} eliminado.`,
      });
    } catch {
      setMensaje({
        tipo: "danger",
        texto: "Error de conexión al eliminar el administrador.",
      });
    }
  }

  const productosFiltrados = productos.filter(
    (p) =>
      p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.categoria.toLowerCase().includes(busqueda.toLowerCase())
  );

  // 1. VISTA DE LOGIN PARA ADMIN
  if (!token) {
    return (
      <section className="container py-5" style={{ maxWidth: "440px" }}>
        <div className="card bg-dark text-light border-secondary shadow">
          <div className="card-body p-4">
            <h1 className="h4 text-center mb-2">Acceso Administrador</h1>
            <p className="text-secondary text-center small mb-4">
              Ingresá con tu cuenta de administrador para gestionar el catálogo.
            </p>

            {errorLogin && (
              <div className="alert alert-danger py-2 small">{errorLogin}</div>
            )}

            <form onSubmit={handleLogin}>
              <div className="mb-3">
                <label className="form-label">Correo electrónico</label>
                <input
                  type="email"
                  className="form-control bg-dark text-light border-secondary"
                  placeholder="mateodeka94@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label">Contraseña</label>
                <input
                  type="password"
                  className="form-control bg-dark text-light border-secondary"
                  placeholder="••••••••"
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-agregar w-100"
                disabled={enviandoLogin}
              >
                <i className="bi bi-shield-lock me-2" />
                {enviandoLogin ? "Ingresando..." : "Iniciar sesión"}
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

  // 2. PANEL DE ADMINISTRACIÓN (PRODUCTOS + ADMINISTRADORES)
  return (
    <section className="container py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="h3 mb-1">Panel de Administración</h1>
          <p className="text-secondary mb-0">
            {adminUser
              ? `Sesión activa: ${adminUser.nombre} ${adminUser.apellido} (${adminUser.rol})`
              : "Gestioná los productos y administradores de la tienda."}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-light btn-sm"
          onClick={handleLogout}
        >
          <i className="bi bi-box-arrow-right me-1" />
          Cerrar sesión
        </button>
      </div>

      {/* Selector de sección */}
      <div className="btn-group mb-4" role="group">
        <button
          type="button"
          className={`btn ${
            seccionActiva === "productos" ? "btn-agregar" : "btn-outline-light"
          }`}
          onClick={() => {
            setSeccionActiva("productos");
            setMensaje(null);
          }}
        >
          <i className="bi bi-box-seam me-2" />
          Productos
        </button>
        <button
          type="button"
          className={`btn ${
            seccionActiva === "admins" ? "btn-agregar" : "btn-outline-light"
          }`}
          onClick={() => {
            setSeccionActiva("admins");
            setMensaje(null);
          }}
        >
          <i className="bi bi-people-fill me-2" />
          Administradores
        </button>
      </div>

      {mensaje && (
        <div
          className={`alert alert-${mensaje.tipo} alert-dismissible fade show`}
        >
          {mensaje.texto}
          <button
            type="button"
            className="btn-close"
            onClick={() => setMensaje(null)}
          />
        </div>
      )}

      {/* SECCIÓN PRODUCTOS */}
      {seccionActiva === "productos" && (
        <>
          <div className="card bg-dark text-light border-secondary mb-5">
            <div className="card-header border-secondary d-flex justify-content-between align-items-center">
              <span className="fw-semibold">
                {editandoId !== null
                  ? `Editando producto #${editandoId}`
                  : "Nuevo producto"}
              </span>
              {editandoId !== null && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={cancelarEdicion}
                >
                  Cancelar edición
                </button>
              )}
            </div>

            <div className="card-body">
              <form onSubmit={handleGuardarProducto}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Nombre *</label>
                    <input
                      type="text"
                      className="form-control bg-dark text-light border-secondary"
                      value={form.nombre}
                      onChange={(e) =>
                        setForm({ ...form, nombre: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Categoría *</label>
                    <select
                      className="form-select bg-dark text-light border-secondary"
                      value={form.categoria}
                      onChange={(e) =>
                        setForm({ ...form, categoria: e.target.value })
                      }
                      required
                    >
                      <option value="">Seleccioná una categoría...</option>
                      {CATEGORIAS.map((cat) => {
                        const valor =
                          typeof cat === "string"
                            ? cat
                            : cat.slug ?? cat.nombre;
                        const etiqueta =
                          typeof cat === "string"
                            ? cat
                            : cat.nombre ?? cat.slug;
                        return (
                          <option key={valor} value={valor}>
                            {etiqueta}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="col-md-4">
                    <label className="form-label">Precio ($) *</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="form-control bg-dark text-light border-secondary"
                      value={form.precio}
                      onChange={(e) =>
                        setForm({ ...form, precio: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label">Stock *</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      className="form-control bg-dark text-light border-secondary"
                      value={form.stock}
                      onChange={(e) =>
                        setForm({ ...form, stock: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="col-md-4">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <label className="form-label mb-0">Imagen *</label>
                      <div className="btn-group btn-group-sm" role="group">
                        <button
                          type="button"
                          className={`btn ${
                            modoImagen === "url"
                              ? "btn-light"
                              : "btn-outline-light"
                          }`}
                          onClick={() => {
                            setModoImagen("url");
                            setArchivoImagen(null);
                          }}
                        >
                          URL / Ruta
                        </button>
                        <button
                          type="button"
                          className={`btn ${
                            modoImagen === "archivo"
                              ? "btn-light"
                              : "btn-outline-light"
                          }`}
                          onClick={() => setModoImagen("archivo")}
                        >
                          Desde PC
                        </button>
                      </div>
                    </div>

                    {modoImagen === "url" ? (
                      <input
                        type="text"
                        className="form-control bg-dark text-light border-secondary"
                        placeholder="https://... o /img/..."
                        value={form.imagen}
                        onChange={(e) =>
                          setForm({ ...form, imagen: e.target.value })
                        }
                        required={!form.imagen}
                      />
                    ) : (
                      <input
                        type="file"
                        accept="image/*"
                        className="form-control bg-dark text-light border-secondary"
                        onChange={handleSeleccionarArchivo}
                        required={!form.imagen}
                      />
                    )}

                    {form.imagen && (
                      <div className="mt-2 d-flex align-items-center gap-2">
                        <img
                          src={form.imagen}
                          alt="Vista previa"
                          className="rounded border border-secondary"
                          style={{
                            width: "52px",
                            height: "52px",
                            objectFit: "cover",
                          }}
                        />
                        <small className="text-secondary text-truncate">
                          {archivoImagen
                            ? archivoImagen.name
                            : "Vista previa cargada"}
                        </small>
                      </div>
                    )}
                  </div>

                  <div className="col-12">
                    <label className="form-label">Descripción</label>
                    <textarea
                      rows={2}
                      className="form-control bg-dark text-light border-secondary"
                      value={form.descripcion}
                      onChange={(e) =>
                        setForm({ ...form, descripcion: e.target.value })
                      }
                    />
                  </div>

                  {/* Detalles técnicos opcionales */}
                  <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <label className="form-label mb-0">
                        Especificaciones / Detalles
                      </label>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-light"
                        onClick={agregarDetalle}
                      >
                        <i className="bi bi-plus-lg me-1" />
                        Agregar detalle
                      </button>
                    </div>

                    {form.detalles.map((det, idx) => (
                      <div className="row g-2 mb-2" key={idx}>
                        <div className="col-5">
                          <input
                            type="text"
                            className="form-control form-control-sm bg-dark text-light border-secondary"
                            placeholder="Etiqueta (ej: Madera)"
                            value={det.etiqueta}
                            onChange={(e) =>
                              actualizarDetalle(idx, "etiqueta", e.target.value)
                            }
                          />
                        </div>
                        <div className="col-6">
                          <input
                            type="text"
                            className="form-control form-control-sm bg-dark text-light border-secondary"
                            placeholder="Valor (ej: Roble macizo)"
                            value={det.texto}
                            onChange={(e) =>
                              actualizarDetalle(idx, "texto", e.target.value)
                            }
                          />
                        </div>
                        <div className="col-1 d-grid">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => eliminarDetalle(idx)}
                            aria-label="Quitar detalle"
                          >
                            <i className="bi bi-x-lg" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 d-flex gap-2">
                  <button
                    type="submit"
                    className="btn btn-agregar"
                    disabled={guardando}
                  >
                    <i
                      className={`bi ${
                        editandoId !== null ? "bi-check-lg" : "bi-plus-circle"
                      } me-1`}
                    />
                    {guardando
                      ? "Guardando..."
                      : editandoId !== null
                      ? "Guardar cambios"
                      : "Crear producto"}
                  </button>
                  {editandoId !== null && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={cancelarEdicion}
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          {/* LISTADO DE PRODUCTOS */}
          <div className="card bg-dark text-light border-secondary">
            <div className="card-header border-secondary d-flex flex-wrap justify-content-between align-items-center gap-2">
              <span className="fw-semibold">
                Productos en catálogo ({productosFiltrados.length})
              </span>
              <input
                type="search"
                className="form-control form-control-sm bg-dark text-light border-secondary"
                style={{ maxWidth: "260px" }}
                placeholder="Buscar por nombre o categoría..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>

            <div className="table-responsive">
              <table className="table table-dark table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Imagen</th>
                    <th>Nombre</th>
                    <th>Categoría</th>
                    <th>Precio</th>
                    <th>Stock</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {cargando ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="text-center py-4 text-secondary"
                      >
                        Cargando productos...
                      </td>
                    </tr>
                  ) : productosFiltrados.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="text-center py-4 text-secondary"
                      >
                        No hay productos para mostrar.
                      </td>
                    </tr>
                  ) : (
                    productosFiltrados.map((prod) => (
                      <tr key={prod.id_producto}>
                        <td style={{ width: "70px" }}>
                          <img
                            src={prod.imagen}
                            alt={prod.nombre}
                            className="rounded"
                            style={{
                              width: "48px",
                              height: "48px",
                              objectFit: "cover",
                            }}
                          />
                        </td>
                        <td>
                          <div className="fw-semibold">{prod.nombre}</div>
                          {prod.descripcion && (
                            <small
                              className="text-secondary d-block text-truncate"
                              style={{ maxWidth: "280px" }}
                            >
                              {prod.descripcion}
                            </small>
                          )}
                        </td>
                        <td>
                          <span className="badge bg-secondary">
                            {prod.categoria}
                          </span>
                        </td>
                        <td>${prod.precio.toLocaleString("es-AR")}</td>
                        <td>
                          <span
                            className={
                              prod.stock > 0 ? "text-success" : "text-danger"
                            }
                          >
                            {prod.stock} u.
                          </span>
                        </td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            <button
                              type="button"
                              className="btn btn-outline-warning"
                              onClick={() => iniciarEdicion(prod)}
                            >
                              <i className="bi bi-pencil me-1" />
                              Editar
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-danger"
                              onClick={() => handleEliminarProducto(prod)}
                            >
                              <i className="bi bi-trash me-1" />
                              Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* SECCIÓN ADMINISTRADORES */}
      {seccionActiva === "admins" && (
        <>
          <div className="card bg-dark text-light border-secondary mb-5">
            <div className="card-header border-secondary d-flex justify-content-between align-items-center">
              <span className="fw-semibold">
                {editandoAdminId !== null
                  ? `Editando administrador #${editandoAdminId}`
                  : "Nuevo administrador"}
              </span>
              {editandoAdminId !== null && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={cancelarEdicionAdmin}
                >
                  Cancelar edición
                </button>
              )}
            </div>

            <div className="card-body">
              <form onSubmit={handleGuardarAdmin}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Nombre *</label>
                    <input
                      type="text"
                      className="form-control bg-dark text-light border-secondary"
                      value={adminForm.nombre}
                      onChange={(e) =>
                        setAdminForm({ ...adminForm, nombre: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Apellido *</label>
                    <input
                      type="text"
                      className="form-control bg-dark text-light border-secondary"
                      value={adminForm.apellido}
                      onChange={(e) =>
                        setAdminForm({ ...adminForm, apellido: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Correo electrónico *</label>
                    <input
                      type="email"
                      className="form-control bg-dark text-light border-secondary"
                      value={adminForm.email}
                      onChange={(e) =>
                        setAdminForm({ ...adminForm, email: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      Contraseña{" "}
                      {editandoAdminId !== null
                        ? "(dejar en blanco para no cambiar)"
                        : "*"}
                    </label>
                    <input
                      type="password"
                      className="form-control bg-dark text-light border-secondary"
                      placeholder="Mínimo 6 caracteres"
                      value={adminForm.contrasena}
                      onChange={(e) =>
                        setAdminForm({
                          ...adminForm,
                          contrasena: e.target.value,
                        })
                      }
                      required={editandoAdminId === null}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">DNI</label>
                    <input
                      type="text"
                      className="form-control bg-dark text-light border-secondary"
                      value={adminForm.dni}
                      onChange={(e) =>
                        setAdminForm({ ...adminForm, dni: e.target.value })
                      }
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">Celular</label>
                    <input
                      type="text"
                      className="form-control bg-dark text-light border-secondary"
                      value={adminForm.celular}
                      onChange={(e) =>
                        setAdminForm({ ...adminForm, celular: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="mt-4 d-flex gap-2">
                  <button
                    type="submit"
                    className="btn btn-agregar"
                    disabled={guardandoAdmin}
                  >
                    <i
                      className={`bi ${
                        editandoAdminId !== null
                          ? "bi-check-lg"
                          : "bi-person-plus"
                      } me-1`}
                    />
                    {guardandoAdmin
                      ? "Guardando..."
                      : editandoAdminId !== null
                      ? "Guardar cambios"
                      : "Agregar administrador"}
                  </button>
                  {editandoAdminId !== null && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={cancelarEdicionAdmin}
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          {/* LISTADO DE ADMINISTRADORES */}
          <div className="card bg-dark text-light border-secondary">
            <div className="card-header border-secondary">
              <span className="fw-semibold">
                Administradores registrados ({admins.length})
              </span>
            </div>

            <div className="table-responsive">
              <table className="table table-dark table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nombre y Apellido</th>
                    <th>Email</th>
                    <th>DNI / Celular</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {cargandoAdmins ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-4 text-secondary"
                      >
                        Cargando administradores...
                      </td>
                    </tr>
                  ) : admins.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-4 text-secondary"
                      >
                        No hay administradores registrados.
                      </td>
                    </tr>
                  ) : (
                    admins.map((adm) => {
                      const esUsuarioActual =
                        adminUser?.id_usuario === adm.id_usuario;
                      return (
                        <tr key={adm.id_usuario}>
                          <td>#{adm.id_usuario}</td>
                          <td>
                            <span className="fw-semibold">
                              {adm.nombre} {adm.apellido}
                            </span>
                            {esUsuarioActual && (
                              <span className="badge bg-info text-dark ms-2">
                                Vos
                              </span>
                            )}
                          </td>
                          <td>{adm.email}</td>
                          <td>
                            <small className="text-secondary d-block">
                              DNI: {adm.dni || "—"}
                            </small>
                            <small className="text-secondary d-block">
                              Tel: {adm.celular || "—"}
                            </small>
                          </td>
                          <td className="text-end">
                            <div className="btn-group btn-group-sm">
                              <button
                                type="button"
                                className="btn btn-outline-warning"
                                onClick={() => iniciarEdicionAdmin(adm)}
                              >
                                <i className="bi bi-pencil me-1" />
                                Editar
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline-danger"
                                disabled={esUsuarioActual || admins.length <= 1}
                                onClick={() => handleEliminarAdmin(adm)}
                              >
                                <i className="bi bi-trash me-1" />
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}