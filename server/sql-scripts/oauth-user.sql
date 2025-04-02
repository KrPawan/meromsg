CREATE TABLE OAuthUser (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    tenantId VARCHAR(64),
    userId INT(11) NULL,
    name VARCHAR(500),
    email VARCHAR(100),
    phoneNumber VARCHAR(50),
    hashedPassword VARCHAR(500),
    userType SMALLINT NOT NULL,
    status SMALLINT NOT NULL
);