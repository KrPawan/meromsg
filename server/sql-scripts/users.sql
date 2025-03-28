CREATE TABLE users (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    tenantid VARCHAR(64),
    name VARCHAR(500),
    email VARCHAR(100),
    phone VARCHAR(50),
    password VARCHAR(500)
);