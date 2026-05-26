DROP TABLE IF EXISTS detalle_venta CASCADE;
DROP TABLE IF EXISTS venta CASCADE;
DROP TABLE IF EXISTS detalle_compra CASCADE;
DROP TABLE IF EXISTS compra CASCADE;
DROP TABLE IF EXISTS producto CASCADE;
DROP TABLE IF EXISTS cliente CASCADE;
DROP TABLE IF EXISTS empleado CASCADE;
DROP TABLE IF EXISTS proveedor CASCADE;
DROP TABLE IF EXISTS categoria CASCADE;
DROP TABLE IF EXISTS usuario CASCADE;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'admin') THEN
        CREATE ROLE admin;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'vendedor') THEN
        CREATE ROLE vendedor;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'bodeguero') THEN
        CREATE ROLE bodeguero;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'auditor') THEN
        CREATE ROLE auditor;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'gerente') THEN
        CREATE ROLE gerente;
    END IF;
END $$;

GRANT admin, vendedor, bodeguero, auditor, gerente TO proy3;

CREATE TABLE categoria (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL
);

CREATE TABLE proveedor (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL
);

CREATE TABLE producto (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    precio_venta DECIMAL(10,2) NOT NULL,
    precio_compra DECIMAL(10,2) NOT NULL,
    stock INTEGER NOT NULL,
    id_categoria INTEGER NOT NULL,
    id_proveedor INTEGER NOT NULL,
    FOREIGN KEY (id_categoria) REFERENCES categoria(id),
    FOREIGN KEY (id_proveedor) REFERENCES proveedor(id)
);

CREATE TABLE cliente (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    nit VARCHAR(20) NOT NULL
);

CREATE TABLE empleado (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL
);

CREATE TABLE usuario (
    id SERIAL PRIMARY KEY,
    correo VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    rol VARCHAR(20) NOT NULL,
    id_empleado INTEGER NOT NULL,
    FOREIGN KEY (id_empleado) REFERENCES empleado(id)
);

CREATE TABLE venta (
    id SERIAL PRIMARY KEY,
    id_cliente INTEGER NOT NULL,
    id_empleado INTEGER NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (id_cliente) REFERENCES cliente(id),
    FOREIGN KEY (id_empleado) REFERENCES empleado(id)
);

CREATE TABLE detalle_venta (
    id SERIAL PRIMARY KEY,
    id_venta INTEGER NOT NULL,
    id_producto INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario_venta DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (id_venta) REFERENCES venta(id),
    FOREIGN KEY (id_producto) REFERENCES producto(id)
);

CREATE TABLE compra (
    id SERIAL PRIMARY KEY,
    id_proveedor INTEGER NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (id_proveedor) REFERENCES proveedor(id)
);

CREATE TABLE detalle_compra (
    id SERIAL PRIMARY KEY,
    id_compra INTEGER NOT NULL,
    id_producto INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario_compra DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (id_compra) REFERENCES compra(id),
    FOREIGN KEY (id_producto) REFERENCES producto(id)
);

CREATE INDEX idx_producto_nombre ON producto(nombre);
CREATE INDEX idx_producto_stock ON producto(stock);
CREATE INDEX idx_venta_fecha ON venta(fecha);
CREATE INDEX idx_compra_fecha ON compra(fecha);

CREATE VIEW vista_inventario AS
SELECT
    p.id,
    p.nombre AS producto,
    p.precio_venta,
    p.precio_compra,
    p.stock,
    c.nombre AS categoria,
    pr.nombre AS proveedor
FROM producto p
JOIN categoria c ON p.id_categoria = c.id
JOIN proveedor pr ON p.id_proveedor = pr.id;

CREATE OR REPLACE PROCEDURE sp_buscar_o_crear_cliente_nit(
    IN p_nit TEXT,
    INOUT p_id_cliente INTEGER,
    INOUT p_nombre VARCHAR
)
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_nit IS NULL OR BTRIM(p_nit) = '' OR UPPER(BTRIM(p_nit)) = 'CF' THEN
        SELECT id, nombre INTO p_id_cliente, p_nombre
        FROM cliente
        WHERE nit = 'CF'
        LIMIT 1;
        RETURN;
    END IF;

    IF LENGTH(BTRIM(p_nit)) < 6 THEN
        RAISE EXCEPTION 'El NIT debe tener al menos 6 caracteres';
    END IF;

    SELECT id, nombre INTO p_id_cliente, p_nombre
    FROM cliente
    WHERE nit = BTRIM(p_nit)
    LIMIT 1;

    IF p_id_cliente IS NULL THEN
        INSERT INTO cliente (nombre, nit)
        VALUES ('Cliente NIT ' || BTRIM(p_nit), BTRIM(p_nit))
        RETURNING id, nombre INTO p_id_cliente, p_nombre;
    END IF;
END;
$$;

CREATE OR REPLACE PROCEDURE sp_crear_venta(
    IN p_nit TEXT,
    IN p_id_empleado INTEGER,
    IN p_productos JSONB,
    INOUT p_id_venta INTEGER,
    INOUT p_fecha TIMESTAMP,
    INOUT p_total NUMERIC
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_item JSONB;
    v_producto RECORD;
    v_id_cliente INTEGER;
    v_cliente_nombre VARCHAR;
    v_cantidad INTEGER;
    v_subtotal NUMERIC;
BEGIN
    IF p_productos IS NULL OR jsonb_array_length(p_productos) = 0 THEN
        RAISE EXCEPTION 'Datos incompletos para crear la venta';
    END IF;

    CALL sp_buscar_o_crear_cliente_nit(p_nit, v_id_cliente, v_cliente_nombre);
    p_total := 0;

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_productos)
    LOOP
        v_cantidad := (v_item->>'cantidad')::INTEGER;

        IF v_cantidad <= 0 THEN
            RAISE EXCEPTION 'La cantidad debe ser mayor a 0';
        END IF;

        SELECT id, nombre, precio_venta, stock INTO v_producto
        FROM producto
        WHERE id = (v_item->>'id_producto')::INTEGER
        FOR UPDATE;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'El producto con id % no existe', (v_item->>'id_producto');
        END IF;

        IF v_producto.stock < v_cantidad THEN
            RAISE EXCEPTION 'Stock insuficiente para %', v_producto.nombre;
        END IF;

        p_total := p_total + (v_producto.precio_venta * v_cantidad);
    END LOOP;

    INSERT INTO venta (id_cliente, id_empleado, total)
    VALUES (v_id_cliente, p_id_empleado, p_total)
    RETURNING id, fecha, total INTO p_id_venta, p_fecha, p_total;

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_productos)
    LOOP
        v_cantidad := (v_item->>'cantidad')::INTEGER;

        SELECT precio_venta INTO v_producto
        FROM producto
        WHERE id = (v_item->>'id_producto')::INTEGER;

        v_subtotal := v_producto.precio_venta * v_cantidad;

        INSERT INTO detalle_venta
            (id_venta, id_producto, cantidad, precio_unitario_venta, subtotal)
        VALUES
            (p_id_venta, (v_item->>'id_producto')::INTEGER, v_cantidad, v_producto.precio_venta, v_subtotal);

        UPDATE producto
        SET stock = stock - v_cantidad
        WHERE id = (v_item->>'id_producto')::INTEGER;
    END LOOP;
EXCEPTION
    WHEN OTHERS THEN
        RAISE;
END;
$$;

CREATE OR REPLACE PROCEDURE sp_crear_compra(
    IN p_id_proveedor INTEGER,
    IN p_productos JSONB,
    INOUT p_id_compra INTEGER,
    INOUT p_fecha TIMESTAMP,
    INOUT p_total NUMERIC
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_item JSONB;
    v_producto RECORD;
    v_cantidad INTEGER;
    v_subtotal NUMERIC;
BEGIN
    IF p_id_proveedor IS NULL OR p_productos IS NULL OR jsonb_array_length(p_productos) = 0 THEN
        RAISE EXCEPTION 'Datos incompletos para crear la compra';
    END IF;

    p_total := 0;

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_productos)
    LOOP
        v_cantidad := (v_item->>'cantidad')::INTEGER;

        IF v_cantidad <= 0 THEN
            RAISE EXCEPTION 'La cantidad debe ser mayor a 0';
        END IF;

        SELECT id, nombre, precio_compra, id_proveedor INTO v_producto
        FROM producto
        WHERE id = (v_item->>'id_producto')::INTEGER
        FOR UPDATE;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'El producto con id % no existe', (v_item->>'id_producto');
        END IF;

        IF v_producto.id_proveedor <> p_id_proveedor THEN
            RAISE EXCEPTION 'El producto % no pertenece al proveedor seleccionado', v_producto.nombre;
        END IF;

        p_total := p_total + (v_producto.precio_compra * v_cantidad);
    END LOOP;

    INSERT INTO compra (id_proveedor, total)
    VALUES (p_id_proveedor, p_total)
    RETURNING id, fecha, total INTO p_id_compra, p_fecha, p_total;

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_productos)
    LOOP
        v_cantidad := (v_item->>'cantidad')::INTEGER;

        SELECT precio_compra INTO v_producto
        FROM producto
        WHERE id = (v_item->>'id_producto')::INTEGER;

        v_subtotal := v_producto.precio_compra * v_cantidad;

        INSERT INTO detalle_compra
            (id_compra, id_producto, cantidad, precio_unitario_compra, subtotal)
        VALUES
            (p_id_compra, (v_item->>'id_producto')::INTEGER, v_cantidad, v_producto.precio_compra, v_subtotal);

        UPDATE producto
        SET stock = stock + v_cantidad
        WHERE id = (v_item->>'id_producto')::INTEGER;
    END LOOP;
EXCEPTION
    WHEN OTHERS THEN
        RAISE;
END;
$$;

CREATE OR REPLACE PROCEDURE sp_obtener_top_productos(
    IN p_limite INTEGER,
    INOUT p_cursor REFCURSOR
)
LANGUAGE plpgsql
AS $$
BEGIN
    OPEN p_cursor FOR
        SELECT
            p.id,
            p.nombre,
            SUM(dv.cantidad) AS unidades_vendidas,
            SUM(dv.subtotal) AS total_generado
        FROM detalle_venta dv
        JOIN producto p ON dv.id_producto = p.id
        GROUP BY p.id, p.nombre
        ORDER BY unidades_vendidas DESC
        LIMIT p_limite;
END;
$$;

CREATE OR REPLACE PROCEDURE sp_productos_stock_bajo(
    IN p_limite INTEGER,
    INOUT p_cursor REFCURSOR
)
LANGUAGE plpgsql
AS $$
BEGIN
    OPEN p_cursor FOR
        SELECT
            id,
            producto,
            categoria,
            proveedor,
            stock,
            precio_venta
        FROM vista_inventario
        WHERE stock < p_limite
        ORDER BY stock ASC;
END;
$$;

REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO admin, vendedor, bodeguero, auditor, gerente;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO admin;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO admin;

GRANT SELECT ON producto, categoria, proveedor, cliente, empleado TO vendedor;
GRANT INSERT, UPDATE ON cliente TO vendedor;
GRANT SELECT, INSERT ON venta, detalle_venta TO vendedor;
GRANT UPDATE (stock) ON producto TO vendedor;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO vendedor;

GRANT SELECT, INSERT, UPDATE ON producto, proveedor, compra, detalle_compra TO bodeguero;
GRANT SELECT ON categoria TO bodeguero;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO bodeguero;

GRANT SELECT ON venta, compra, detalle_venta, producto, vista_inventario TO auditor;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO gerente;

GRANT EXECUTE ON PROCEDURE sp_buscar_o_crear_cliente_nit(TEXT, INTEGER, VARCHAR) TO admin, vendedor;
GRANT EXECUTE ON PROCEDURE sp_crear_venta(TEXT, INTEGER, JSONB, INTEGER, TIMESTAMP, NUMERIC) TO admin, vendedor;
GRANT EXECUTE ON PROCEDURE sp_crear_compra(INTEGER, JSONB, INTEGER, TIMESTAMP, NUMERIC) TO admin, bodeguero;
GRANT EXECUTE ON PROCEDURE sp_obtener_top_productos(INTEGER, REFCURSOR) TO admin, auditor, gerente;
GRANT EXECUTE ON PROCEDURE sp_productos_stock_bajo(INTEGER, REFCURSOR) TO admin, auditor, gerente;
