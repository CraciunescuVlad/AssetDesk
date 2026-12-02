INSERT INTO department (name) VALUES
    ('IT'),
    ('Vânzări'),
    ('Financiar'),
    ('Resurse umane'),
    ('Marketing');

INSERT INTO users (full_name, email, password_hash, role, department_id, created_at) VALUES
    ('Andrei Popescu',   'it@assetdesk.ro',        '$2a$10$HuWvg24SQH4Ndrdpro055efBedtQFSEtYh9LGqm1CDOewfs4w69Aa', 'IT_STAFF', 1, NOW()),
    ('Elena Ionescu',    'manager@assetdesk.ro',   '$2a$10$HuWvg24SQH4Ndrdpro055efBedtQFSEtYh9LGqm1CDOewfs4w69Aa', 'MANAGER',  3, NOW()),
    ('Mihai Georgescu',  'angajat@assetdesk.ro',   '$2a$10$HuWvg24SQH4Ndrdpro055efBedtQFSEtYh9LGqm1CDOewfs4w69Aa', 'EMPLOYEE', 2, NOW()),
    ('Ioana Dumitrescu', 'angajat2@assetdesk.ro',  '$2a$10$HuWvg24SQH4Ndrdpro055efBedtQFSEtYh9LGqm1CDOewfs4w69Aa', 'EMPLOYEE', 5, NOW()),
    ('Radu Stan',        'angajat3@assetdesk.ro',  '$2a$10$HuWvg24SQH4Ndrdpro055efBedtQFSEtYh9LGqm1CDOewfs4w69Aa', 'EMPLOYEE', 4, NOW());

INSERT INTO equipment (type, brand, model, serial_number, purchase_date, warranty_end_date, status, notes, created_at, updated_at) VALUES
    ('LAPTOP',  'Dell',    'Latitude 5440',      'DL5440-0001',  '2024-03-10', '2027-03-10',                          'IN_USE',     NULL,                         NOW(), NOW()),
    ('LAPTOP',  'Lenovo',  'ThinkPad T14 Gen 4', 'LNT14-0002',   '2023-12-20', CURDATE() + INTERVAL 12 DAY,           'AVAILABLE',  NULL,                         NOW(), NOW()),
    ('LAPTOP',  'HP',      'EliteBook 840 G10',  'HP840-0003',   '2024-06-01', '2027-06-01',                          'AVAILABLE',  NULL,                         NOW(), NOW()),
    ('DESKTOP', 'Dell',    'OptiPlex 7010',      'DLOPT-0004',   '2022-01-15', CURDATE() + INTERVAL 25 DAY,           'AVAILABLE',  'Birou recepție',             NOW(), NOW()),
    ('MONITOR', 'LG',      '27UL500',            'LG27-0005',    '2023-05-05', '2026-05-05',                          'AVAILABLE',  'Garanție expirată',          NOW(), NOW()),
    ('MONITOR', 'Samsung', 'S24R350',            'SM24-0006',    '2024-02-11', '2027-02-11',                          'IN_USE',     NULL,                         NOW(), NOW()),
    ('PHONE',   'Apple',   'iPhone 14',          'IP14-0007',    '2024-09-30', CURDATE() + INTERVAL 5 DAY,            'AVAILABLE',  NULL,                         NOW(), NOW()),
    ('PHONE',   'Samsung', 'Galaxy A54',         'SGA54-0008',   '2023-08-18', '2025-08-18',                          'IN_SERVICE', 'Ecran spart, trimis la service', NOW(), NOW()),
    ('PRINTER', 'Brother', 'HL-L2350DW',         'BRHL-0009',    '2021-04-02', '2023-04-02',                          'RETIRED',    'Casat: defect irecuperabil', NOW(), NOW()),
    ('OTHER',   'Logitech','MX Keys',            'LGMX-0010',    '2025-01-20', '2027-01-20',                          'AVAILABLE',  'Tastatură wireless',         NOW(), NOW());

INSERT INTO assignment (equipment_id, employee_id, assigned_by_id, status, assigned_at, confirmed_at, notes) VALUES
    (1, 3, 1, 'CONFIRMED', NOW() - INTERVAL 30 DAY, NOW() - INTERVAL 29 DAY, 'Laptop de lucru'),
    (6, 3, 1, 'CONFIRMED', NOW() - INTERVAL 30 DAY, NOW() - INTERVAL 29 DAY, NULL),
    (3, 4, 1, 'PENDING',   NOW() - INTERVAL 1 DAY,  NULL,                    'Laptop nou pentru marketing');

INSERT INTO audit_log (equipment_id, user_id, action, old_status, new_status, details, created_at)
SELECT id, 1, 'CREATED', NULL, status, 'Încărcat din datele inițiale', NOW()
FROM equipment;
