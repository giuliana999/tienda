--
-- Archivo generado con Letos v4.0.4 el Wed Nov 25 21:39:05 2026
--
-- Codificación de texto usada: UTF-8
--
PRAGMA foreign_keys = off;
BEGIN TRANSACTION;

-- Tabla: CARRITO
CREATE TABLE IF NOT EXISTS CARRITO (
    id_carrito INTEGER PRIMARY KEY AUTOINCREMENT,
    id_usuario INTEGER NOT NULL,
    fecha      TEXT    NOT NULL,
    estado     TEXT    NOT NULL
                       DEFAULT 'pendiente'
                       CHECK (estado IN ('pendiente', 'confirmado', 'abandonado') ),
    FOREIGN KEY (
        id_usuario
    )
    REFERENCES USUARIO (id_usuario) 
);


-- Tabla: COMPRA
CREATE TABLE IF NOT EXISTS COMPRA (
    id_compra  INTEGER PRIMARY KEY AUTOINCREMENT,
    id_carrito INTEGER NOT NULL
                       UNIQUE,
    fecha      TEXT    NOT NULL,
    total      REAL    NOT NULL
                       CHECK (total >= 0),
    FOREIGN KEY (
        id_carrito
    )
    REFERENCES CARRITO (id_carrito) 
);


-- Tabla: DETALLE_CARRITO
CREATE TABLE IF NOT EXISTS DETALLE_CARRITO (
    id_detalle  INTEGER PRIMARY KEY AUTOINCREMENT,
    id_carrito  INTEGER NOT NULL,
    id_producto INTEGER NOT NULL,
    cantidad    INTEGER NOT NULL
                        CHECK (cantidad > 0),
    FOREIGN KEY (
        id_carrito
    )
    REFERENCES CARRITO (id_carrito),
    FOREIGN KEY (
        id_producto
    )
    REFERENCES PRODUCTO (id_producto),
    UNIQUE (
        id_carrito,
        id_producto
    )
);


-- Tabla: DETALLE_COMPRA
CREATE TABLE IF NOT EXISTS DETALLE_COMPRA (
    id_detalle_compra INTEGER PRIMARY KEY AUTOINCREMENT,
    id_compra         INTEGER NOT NULL,
    id_producto       INTEGER NOT NULL,
    cantidad          INTEGER NOT NULL
                              CHECK (cantidad > 0),
    precio_unitario   REAL    NOT NULL
                              CHECK (precio_unitario >= 0),
    FOREIGN KEY (
        id_compra
    )
    REFERENCES COMPRA (id_compra),
    FOREIGN KEY (
        id_producto
    )
    REFERENCES PRODUCTO (id_producto) 
);


-- Tabla: PRODUCTO
CREATE TABLE IF NOT EXISTS PRODUCTO (
    id_producto INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre      TEXT    NOT NULL,
    descripcion TEXT,
    precio      REAL    NOT NULL
                        CHECK (precio >= 0),
    stock       INTEGER NOT NULL
                        CHECK (stock >= 0),
    categoria   TEXT    NOT NULL
                        DEFAULT 'general',
    imagen      TEXT    NOT NULL
                        DEFAULT '',
    detalles    TEXT
);


-- Tabla: USUARIO
CREATE TABLE IF NOT EXISTS USUARIO (
    id_usuario      INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre          TEXT    NOT NULL,
    apellido        TEXT    NOT NULL,
    email           TEXT    NOT NULL
                            UNIQUE,
    dni             TEXT    NOT NULL
                            DEFAULT '',
    celular         TEXT    NOT NULL
                            DEFAULT '',
    contrasena_hash TEXT    NOT NULL
                            DEFAULT ''
);


COMMIT TRANSACTION;
PRAGMA foreign_keys = on;
