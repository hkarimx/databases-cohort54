const { createClient } = require("./db-client");

async function main() {
    const client = createClient();

    const createTablesSql = `
    DROP TABLE IF EXISTS account_changes;
    DROP TABLE IF EXISTS account;

    CREATE TABLE account (
      account_number INTEGER PRIMARY KEY,
      balance NUMERIC(12, 2) NOT NULL
    );

    CREATE TABLE account_changes (
      change_number SERIAL PRIMARY KEY,
      account_number INTEGER NOT NULL REFERENCES account(account_number),
      amount NUMERIC(12, 2) NOT NULL,
      changed_date TIMESTAMP NOT NULL DEFAULT NOW(),
      remark TEXT
    );
  `;

    try {
        await client.connect();
        await client.query(createTablesSql);
        console.log("Tables 'account' and 'account_changes' created.");
    } catch (err) {
        console.error("Error creating tables:", err);
    } finally {
        await client.end();
    }
}

main();
