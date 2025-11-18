-- Active: 1759710675110@@127.0.0.1@3306@mysql
CREATE USER IF NOT EXISTS 'cc5002'@'localhost' IDENTIFIED BY 'programacionweb';
GRANT ALL PRIVILEGES ON tarea2.* TO 'cc5002'@'localhost';
FLUSH PRIVILEGES;
DROP USER 'dbadmin'@'localhost';

