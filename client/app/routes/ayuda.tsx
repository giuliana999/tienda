import { useEffect, useState } from "react";
import type { Route } from "./+types/ayuda";

type CampoForm =
  | "nombre"
  | "apellido"
  | "email"
  | "provincia"
  | "ciudad"
  | "consulta"
  | "terminos";

interface ValoresForm {
  nombre: string;
  apellido: string;
  email: string;
  provincia: string;
  ciudad: string;
  consulta: string;
  terminos: boolean;
}

type Validacion = Partial<Record<CampoForm, boolean>>;

const CIUDADES = [
  "San Miguel de Tucumán",
  "Yerba Buena",
  "Tafí Viejo",
  "Concepción",
  "Monteros",
  "Otra",
];

const VALORES_INICIALES: ValoresForm = {
  nombre: "",
  apellido: "",
  email: "",
  provincia: "",
  ciudad: "",
  consulta: "",
  terminos: false,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validar(valores: ValoresForm): Validacion {
  return {
    nombre: valores.nombre.trim().length >= 3,
    apellido: valores.apellido.trim().length >= 3,
    email: EMAIL_REGEX.test(valores.email.trim()),
    provincia: valores.provincia.trim().length >= 3,
    ciudad: valores.ciudad !== "",
    consulta: valores.consulta.trim().length >= 10,
    terminos: valores.terminos,
  };
}

function claseCampo(
  campo: CampoForm,
  validacion: Validacion | null,
  base = "form-control"
) {
  if (!validacion || !(campo in validacion)) return base;
  return `${base} ${validacion[campo] ? "is-valid" : "is-invalid"}`;
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Ayuda - Alto Mueble" },
    { name: "description", content: "Contactate con Alto Mueble." },
  ];
}

export default function Ayuda() {
  const [valores, setValores] = useState<ValoresForm>(VALORES_INICIALES);
  const [validacion, setValidacion] = useState<Validacion | null>(null);
  const [exito, setExito] = useState(false);

  useEffect(() => {
    if (!exito) return;
    const timer = setTimeout(() => setExito(false), 5000);
    return () => clearTimeout(timer);
  }, [exito]);

  function actualizar<K extends keyof ValoresForm>(campo: K, valor: ValoresForm[K]) {
    setValores((prev) => ({ ...prev, [campo]: valor }) as ValoresForm);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const resultado = validar(valores);
    const esValido = Object.values(resultado).every(Boolean);

    setValidacion(resultado);

    if (esValido) {
      setExito(true);
      setValores(VALORES_INICIALES);
      setValidacion(null);
    }
  }

  return (
    <main>
      <div className="contenedor-ayuda">
        <p className="descripcion-ayuda">
          Necesitas ayuda o tuviste algun problema? Completa el formulario y nos
          pondremos en contacto contigo lo antes posible.
        </p>

        <form className="formulario-ayuda" noValidate onSubmit={handleSubmit}>
          <div className="fila-doble">
            <div className="campo">
              <label htmlFor="nombre">Nombre</label>
              <input
                type="text"
                className={claseCampo("nombre", validacion)}
                id="nombre"
                required
                minLength={3}
                value={valores.nombre}
                onChange={(e) => actualizar("nombre", e.target.value)}
              />
              <div className="invalid-feedback">
                El nombre debe tener al menos 3 caracteres.
              </div>
            </div>

            <div className="campo">
              <label htmlFor="apellido">Apellido</label>
              <input
                type="text"
                className={claseCampo("apellido", validacion)}
                id="apellido"
                required
                minLength={3}
                value={valores.apellido}
                onChange={(e) => actualizar("apellido", e.target.value)}
              />
              <div className="invalid-feedback">
                El apellido debe tener al menos 3 caracteres.
              </div>
            </div>
          </div>

          <div className="campo campo-completo">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              className={claseCampo("email", validacion)}
              id="email"
              required
              value={valores.email}
              onChange={(e) => actualizar("email", e.target.value)}
            />
            <div className="invalid-feedback">
              Ingresá un email válido. Ejemplo: nombre@gmail.com
            </div>
          </div>

          <div className="fila-doble">
            <div className="campo">
              <label htmlFor="provincia">Provincia</label>
              <input
                type="text"
                className={claseCampo("provincia", validacion)}
                id="provincia"
                required
                minLength={3}
                value={valores.provincia}
                onChange={(e) => actualizar("provincia", e.target.value)}
              />
              <div className="invalid-feedback">
                La provincia debe tener al menos 3 caracteres.
              </div>
            </div>

            <div className="campo">
              <label htmlFor="ciudad">Ciudad</label>
              <select
                className={claseCampo("ciudad", validacion, "form-select")}
                id="ciudad"
                required
                value={valores.ciudad}
                onChange={(e) => actualizar("ciudad", e.target.value)}
              >
                <option value="" disabled>
                  Seleccionar ciudad...
                </option>
                {CIUDADES.map((ciudad) => (
                  <option key={ciudad}>{ciudad}</option>
                ))}
              </select>
              <div className="invalid-feedback">Debés seleccionar una ciudad.</div>
            </div>
          </div>

          <div className="campo campo-completo">
            <label htmlFor="consulta">Contanos tu duda o problema</label>
            <textarea
              className={claseCampo("consulta", validacion)}
              id="consulta"
              rows={4}
              minLength={10}
              required
              value={valores.consulta}
              onChange={(e) => actualizar("consulta", e.target.value)}
            />
            <div className="invalid-feedback">
              La consulta debe tener al menos 10 caracteres.
            </div>
          </div>

          <div className="terminos">
            <input
              className={`form-check-input${validacion?.terminos === false ? " is-invalid" : ""}`}
              type="checkbox"
              id="terminos"
              required
              checked={valores.terminos}
              onChange={(e) => actualizar("terminos", e.target.checked)}
            />
            <label htmlFor="terminos">Aceptar términos y condiciones</label>
            <div className="invalid-feedback">
              Debés aceptar los términos y condiciones.
            </div>
          </div>

          <div className="boton-enviar">
            <button className="btn btn-primary" type="submit">
              enviar
            </button>
          </div>
        </form>
      </div>

      <div className={`notificacion-exito${exito ? " mostrar" : ""}`} role="status">
        <i className="bi bi-check-circle-fill" />
        <div>
          <strong>¡Enviado correctamente!</strong>
          <p>Tus datos fueron enviados correctamente.</p>
        </div>
      </div>
    </main>
  );
}
