const { createClient } = require("./db-client");

async function main() {
    const client = createClient();

    const insertSql = `
    INSERT INTO account (account_number, balance)
    VALUES
      (101, 5000.00),
      (102, 2000.00)
    ON CONFLICT (account_number) DO NOTHING;

    INSERT INTO account_changes (account_number, amount, remark)
    VALUES
      (101, 5000.00, 'Initial deposit'),
      (102, 2000.00, 'Initial deposit');
  `;

    try {
        await client.connect();
        await client.query(insertSql);
        console.log("Sample data inserted into 'account' and 'account_changes'.");
    } catch (err) {
        console.error("Error inserting data:", err);
    } finally {
        await client.end();
    }
}

main();
