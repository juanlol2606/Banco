CREATE DATABASE bankDB;

USE bankDB;

CREATE TABLE cliente (
	id INT PRIMARY KEY IDENTITY(1,1),
	tipo_documento VARCHAR(10)NOT NULL,
	num_documento VARCHAR(20)NOT NULL ,
	nombre_cliente VARCHAR(100)NOT NULL,
	apellido VARCHAR(100)NOT NULL,
	email VARCHAR(150)NOT NULL ,
	telefono VARCHAR(20),
	ciudad VARCHAR(80),
	fecha_nacimiento DATE,
	fecha_registro DATETIME DEFAULT GETDATE(),
	activo BIT DEFAULT 1
);


CREATE TABLE empleado (
	id INT PRIMARY KEY IDENTITY(1,1),
	num_documento VARCHAR(20) NOT NULL ,
	nombre_empleado	VARCHAR(100) NOT NULL,
	apellido VARCHAR(100) NOT NULL,
	cargo VARCHAR(50) NOT NULL,
	email_corp VARCHAR(150) NOT NULL ,
	sucursal VARCHAR(100),
	fecha_ingreso DATE NOT NULL,
	estado VARCHAR(20) DEFAULT 'Activo'
);


CREATE TABLE cuenta (
	id INT PRIMARY KEY IDENTITY(1,1),
	num_cuenta VARCHAR(20)NOT NULL,
	tipo_cuenta VARCHAR(20)NOT NULL,
	saldo DECIMAL(18,2)	NOT NULL,
	moneda CHAR(3)NOT NULL DEFAULT 'COP',
	tasa_interes DECIMAL(5,3) ,
	fecha_apertura DATETIME DEFAULT GETDATE(),
	estado VARCHAR(20) NOT NULL DEFAULT 'Activa',
	cliente_id INT NOT NULL,
	FOREIGN KEY (cliente_id) REFERENCES cliente(id)
);


CREATE TABLE transaccion (
	id INT PRIMARY KEY IDENTITY(1,1),
	tipo VARCHAR(30)NOT NULL,
	monto DECIMAL(18,2)	NOT NULL,
	descripcion VARCHAR(250),
	fecha_transaccion DATETIME DEFAULT GETDATE(),
	estado VARCHAR(20) NOT NULL DEFAULT 'Completada',
	cuenta_origen_id INT NULL,
	cuenta_destino_id INT NULL,
	empleado_id	INT NULL,
	FOREIGN KEY (cuenta_origen_id) REFERENCES cuenta(id),
	FOREIGN KEY (cuenta_destino_id) REFERENCES cuenta(id),
	FOREIGN KEY (empleado_id) REFERENCES empleado(id)

);

ALTER TABLE transaccion
ADD CONSTRAINT chk_cuentas CHECK (
    cuenta_origen_id IS NOT NULL OR cuenta_destino_id IS NOT NULL
);

CREATE TABLE tarjeta (
	id INT PRIMARY KEY IDENTITY(1,1),
	num_tarjeta VARCHAR(16) NOT NULL,
	tipo_tarjeta VARCHAR(10) NOT NULL,
	marca VARCHAR(20) NOT NULL,
	fecha_expedicion DATE NOT NULL,
	fecha_vencimiento DATE NOT NULL,
	cupo_credito DECIMAL(18,2) ,
	cupo_disponible DECIMAL(18,2) ,
	estado VARCHAR(20) NOT NULL DEFAULT 'Activa',
	cuenta_id INT NOT NULL,
	FOREIGN KEY (cuenta_id) REFERENCES cuenta(id)
);


CREATE TABLE prestamo (
	id INT PRIMARY KEY IDENTITY(1,1),
	tipo_prestamo VARCHAR(30) NOT NULL,
	monto_original DECIMAL(18,2) NOT NULL,
	saldo_pendiente DECIMAL(18,2) NOT NULL,
	tasa_interes DECIMAL(5,4) NOT NULL,
	num_cuotas INT NOT NULL,
	cuota_mensual DECIMAL(18,2) NOT NULL,
	fecha_aprobacion DATE NOT NULL,
	fecha_primer_pago DATE NOT NULL,
	estado VARCHAR(20) NOT NULL DEFAULT 'Activo',
	cliente_id INT NOT NULL,
	empleado_id INT,
	FOREIGN KEY (cliente_id) REFERENCES cliente(id),
	FOREIGN KEY (empleado_id) REFERENCES empleado(id)
);


CREATE TABLE pago_prestamo (
	id INT PRIMARY KEY IDENTITY(1,1),
	num_cuota INT NOT NULL,
	monto_capital DECIMAL(18,2) NOT NULL,
	monto_interes DECIMAL(18,2)	NOT NULL,
	total_pagado DECIMAL(18,2) NOT NULL,
	fecha_pago DATETIME DEFAULT GETDATE(),
	en_mora BIT DEFAULT 0,
	prestamo_id INT NOT NULL,
	transaccion_id INT,
	FOREIGN KEY (prestamo_id) REFERENCES prestamo(id),
	FOREIGN KEY (transaccion_id) REFERENCES transaccion(id)
);


INSERT INTO cliente (tipo_documento, num_documento, nombre_cliente, apellido, email, telefono, ciudad, fecha_nacimiento) VALUES
('CC',		'1020304050', 'Valentina',	'Ríos Herrera',		'valentina.rios@email.com',	'3101234567', 'Medellín',		'1990-06-15'),
('CC',		'9876543210', 'Sebastián',	'Torres Mejía',		'sebas.torres@email.com',	'3209876543', 'Bogotá',			'1985-03-22'),
('NIT',		'8001234567', 'Palmas',		'S.A.S',			'contacto@email.com',		'6044441122', 'Medellín',		NULL),
('CE',		'4433221100', 'Miguel',		'Fernández Ruiz',	'migue.fr@email.com',		'3153332211', 'Cali',			'1993-11-08'),
('CC',		'1122334455', 'Laura',		'Gómez Salazar',	'laura.gomez@email.com',	'3001112233', 'Medellín',		'1998-07-30'),
('CC',		'5566778899', 'Andrés',		'Ríos Cardona',		'andres.rios@email.com',	'3117778899', 'Barranquilla',	'1987-01-12');


INSERT INTO empleado (num_documento, nombre_empleado, apellido, cargo, email_corp, sucursal, fecha_ingreso, estado) VALUES
('11223344', 'Carlos',	 'Muñoz sanchez',  'Cajero',  'c.sanchez@banco.com.co',   'El Poblado', '2019-02-10', 'Activo'),
('55667788', 'Daniela',  'Castro Osorio', 'Asesor',  'd.castro@banco.com.co',  'Centro',     '2020-08-01', 'Activo'),
('99001122', 'Ricardo',  'Vélez Parra',   'Gerente', 'r.velez@banco.com.co',   'El Poblado', '2015-05-20', 'Activo'),
('33445566', 'Patricia', 'Mora López',    'Cajero',  'p.mora@banco.com.co',    'Laureles',   '2022-03-15', 'Inactivo');


INSERT INTO cuenta (num_cuenta, tipo_cuenta, saldo, tasa_interes, estado, cliente_id) VALUES
('2000-0001', 'Ahorro',    15800000, 0.03, 'Activa',    1),
('2000-0002', 'Corriente',  3200000, 0.00, 'Activa',    1),
('2000-0003', 'Ahorro',    42000000, 0.03, 'Activa',    2),
('2000-0004', 'Corriente', 98500000, 0.00, 'Activa',    3),
('2000-0005', 'Ahorro',     1200000, 0.03, 'Activa',    4),
('2000-0006', 'Inversion', 25000000, 0.07, 'Activa',    5),
('2000-0007', 'Ahorro',     3500000, 0.03, 'Bloqueada', 6);


INSERT INTO transaccion (tipo, monto, descripcion, estado, cuenta_origen_id, cuenta_destino_id, empleado_id) VALUES
('Deposito',       5000000, 'Depósito inicial apertura cuenta',  'Completada', NULL, 1, 1),
('Deposito',      10000000, 'Consignación nómina enero',         'Completada', NULL, 3, 1),
('Retiro',           500000, 'Retiro cajero automático',         'Completada', 1,    NULL, NULL),
('Transferencia',  2000000, 'Transferencia entre cuentas',       'Completada', 1,    3,    NULL),
('Transferencia', 15000000, 'Pago anticipo obra constructora',   'Completada', 3,    4,    2),
('Deposito',      50000000, 'Ingreso por venta lote Bello',      'Completada', NULL, 4,    2),
('Pago_Servicio',    120000, 'Pago factura EPM',                 'Completada', 2,    NULL, NULL),
('Retiro',           200000, 'Retiro efectivo sucursal',         'Completada', 5,    NULL, 1),
('Transferencia',  1000000, 'Pago arriendo',                    'Pendiente',  6,    2,    NULL);


INSERT INTO tarjeta (num_tarjeta, tipo_tarjeta, marca, fecha_expedicion, fecha_vencimiento, cupo_credito, cupo_disponible, estado, cuenta_id) VALUES
('4111111', 'Debito',  'Visa',       '2022-01-10', '2027-01-10',         0,         0, 'Activa',    1),
('5500005', 'Credito', 'Mastercard', '2023-03-15', '2026-03-15',  8000000,  5500000, 'Activa',    2),
('4012888', 'Debito',  'Visa',       '2021-07-20', '2026-07-20',         0,         0, 'Vencida',   3),
('3714499',  'Credito', 'Amex',       '2023-11-01', '2027-11-01', 50000000, 38000000, 'Activa',    4),
('5105105', 'Debito',  'Mastercard', '2024-05-05', '2029-05-05',         0,         0, 'Activa',    6),
('4111222', 'Credito', 'Visa',       '2024-01-01', '2027-01-01',  5000000,  5000000, 'Bloqueada', 5);


INSERT INTO prestamo (tipo_prestamo, monto_original, saldo_pendiente, tasa_interes, num_cuotas, cuota_mensual, fecha_aprobacion, fecha_primer_pago, estado, cliente_id, empleado_id) VALUES
('Personal',		 20000000, 17500000, 0.018, 36,   6000000, '2025-01-10', '2025-02-10', 'Activo', 2, 2),
('Libre Inversion',	 10000000,  8800000, 0.016, 24,   500000, '2025-03-05', '2025-04-05', 'Activo', 1, 2),
('Hipotecario',		350000000,340000000, 0.012, 180, 2800000, '2025-06-15', '2025-07-15', 'Activo', 3, 3),
('Vehiculo',		 45000000, 45000000, 0.015, 60,   900000, '2025-01-20', '2025-02-20', 'Activo', 4, 2);


INSERT INTO pago_prestamo (num_cuota, monto_capital, monto_interes, total_pagado, en_mora, prestamo_id, transaccion_id) VALUES
(1, 306667,  360000,  67885, 0, 1, NULL),
(2, 312182,  354485,  62352, 0, 1, NULL),
(3, 317797,  348870,  463333, 0, 1, NULL),
(1, 340000,  160000,  500000, 0, 2, NULL),
(2, 345440,  154560,  500000, 0, 2, NULL),
(1,1600000, 1200000, 2800000, 0, 3, NULL),
(2,1619200, 1180800, 2800000, 1, 3, NULL);

SELECT * FROM transaccion;