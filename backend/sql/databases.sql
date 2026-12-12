-- runs once when the postgres container is first created
-- dev database comes from POSTGRES_DB; also make a separate test database
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE DATABASE test;
\connect test
CREATE EXTENSION IF NOT EXISTS pgcrypto;
