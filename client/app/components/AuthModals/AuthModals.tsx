export function AuthModals() {
  return (
    <>
      <div
        className="modal fade"
        id="modal-login"
        tabIndex={-1}
        aria-labelledby="modal-login-titulo"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="modal-login-titulo">
                Iniciar Sesión
              </h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              />
            </div>
            <div className="modal-body">
              <form>
                <div className="mb-3">
                  <label htmlFor="login-email" className="col-form-label">
                    Usuario o Email:
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="login-email"
                    placeholder="usuario@correo.com"
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="login-contrasena" className="col-form-label">
                    Contraseña:
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    id="login-contrasena"
                    placeholder="••••••••"
                  />
                </div>
              </form>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                data-bs-dismiss="modal"
              >
                Cancelar
              </button>
              <button type="button" className="btn btn-agregar">
                Ingresar
              </button>
            </div>
          </div>
        </div>
      </div>

      <div
        className="modal fade"
        id="modal-registro"
        tabIndex={-1}
        aria-labelledby="modal-registro-titulo"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="modal-registro-titulo">
                Crear Cuenta
              </h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              />
            </div>
            <div className="modal-body">
              <form>
                <div className="mb-3">
                  <label className="col-form-label">Usuario:</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Nombre de usuario"
                  />
                </div>
                <div className="mb-3">
                  <label className="col-form-label">Correo electrónico:</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="ejemplo@correo.com"
                  />
                </div>
                <div className="mb-3">
                  <label className="col-form-label">Contraseña:</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="••••••••"
                  />
                </div>
                <div className="mb-3">
                  <label className="col-form-label">Confirmar Contraseña:</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="••••••••"
                  />
                </div>
              </form>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                data-bs-dismiss="modal"
              >
                Cancelar
              </button>
              <button type="button" className="btn btn-agregar">
                Registrarse
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
