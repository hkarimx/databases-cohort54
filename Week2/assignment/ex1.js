import { createClient } from "./db.js";

async function run() {
    const client = createClient();

    try {
        await client.connect();

        await client.query("DROP TABLE IF EXISTS authors CASCADE;");
        await client.query(`
            CREATE TABLE authors (
                author_id     SERIAL PRIMARY KEY,
                full_name     VARCHAR(120) NOT NULL,
                university    VARCHAR(120),
                date_of_birth DATE NOT NULL,
                h_index       INTEGER,
                gender        CHAR(1) NOT NULL CHECK (gender IN ('M', 'F'))
            );
        `);

        await client.query(`
            ALTER TABLE authors
                ADD COLUMN mentor INTEGER;
        `);

        await client.query(`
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
        await client.end();
        console.log("Connection closed");
    }
}

run();
