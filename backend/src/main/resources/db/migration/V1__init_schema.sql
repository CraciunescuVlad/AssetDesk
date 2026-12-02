CREATE TABLE department (
    id   BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    CONSTRAINT uk_department_name UNIQUE (name)
);

CREATE TABLE users (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name     VARCHAR(100) NOT NULL,
    email         VARCHAR(150) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    role          VARCHAR(20)  NOT NULL,
    department_id BIGINT       NOT NULL,
    created_at    DATETIME     NOT NULL,
    CONSTRAINT uk_users_email UNIQUE (email),
    CONSTRAINT fk_users_department FOREIGN KEY (department_id) REFERENCES department (id)
);

CREATE TABLE equipment (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    type              VARCHAR(20)  NOT NULL,
    brand             VARCHAR(50)  NOT NULL,
    model             VARCHAR(100) NOT NULL,
    serial_number     VARCHAR(100) NOT NULL,
    purchase_date     DATE         NOT NULL,
    warranty_end_date DATE,
    status            VARCHAR(20)  NOT NULL DEFAULT 'AVAILABLE',
    notes             VARCHAR(500),
    created_at        DATETIME     NOT NULL,
    updated_at        DATETIME     NOT NULL,
    CONSTRAINT uk_equipment_serial_number UNIQUE (serial_number)
);

CREATE TABLE assignment (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    equipment_id     BIGINT      NOT NULL,
    employee_id      BIGINT      NOT NULL,
    assigned_by_id   BIGINT      NOT NULL,
    status           VARCHAR(20) NOT NULL,
    assigned_at      DATETIME    NOT NULL,
    confirmed_at     DATETIME,
    returned_at      DATETIME,
    return_condition VARCHAR(20),
    refusal_reason   VARCHAR(500),
    notes            VARCHAR(500),
    CONSTRAINT fk_assignment_equipment FOREIGN KEY (equipment_id) REFERENCES equipment (id),
    CONSTRAINT fk_assignment_employee FOREIGN KEY (employee_id) REFERENCES users (id),
    CONSTRAINT fk_assignment_assigned_by FOREIGN KEY (assigned_by_id) REFERENCES users (id)
);

CREATE TABLE audit_log (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    equipment_id BIGINT      NOT NULL,
    user_id      BIGINT      NOT NULL,
    action       VARCHAR(30) NOT NULL,
    old_status   VARCHAR(20),
    new_status   VARCHAR(20),
    details      VARCHAR(500),
    created_at   DATETIME    NOT NULL,
    CONSTRAINT fk_audit_log_equipment FOREIGN KEY (equipment_id) REFERENCES equipment (id),
    CONSTRAINT fk_audit_log_user FOREIGN KEY (user_id) REFERENCES users (id)
);
