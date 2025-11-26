import pool from "./db.js";

async function run() {
    try {

        await pool.query("DROP TABLE IF EXISTS authors CASCADE;");
        await pool.query(`
      CREATE TABLE authors (
        author_id     SERIAL PRIMARY KEY,
        full_name     VARCHAR(120) NOT NULL,
        university    VARCHAR(120),
        date_of_birth DATE,
        h_index       INTEGER,
        gender        VARCHAR(10)
      );
    `);


        await pool.query(`
      ALTER TABLE authors
      ADD COLUMN mentor INTEGER;
    `);


        await pool.query(`
      ALTER TABLE authors
      ADD CONSTRAINT fk_authors_mentor
      FOREIGN KEY (mentor)
      REFERENCES authors (author_id)
      ON DELETE SET NULL;
    `);

        console.log("Exercise 1: authors table + mentor FK created");
    } catch (err) {
        console.error("Error in ex1-keys:", err.message);
    } finally {
        await pool.end();
        console.log("Connection closed");
    }
}

run();
