const { createClient } = require("./db-client");

async function main() {
    const client = createClient();

    const fromAcc = 101;
    const toAcc = 102;
    const amount = 1000.0;

    try {
        await client.connect();
        await client.query("BEGIN");

        await client.query(
            "UPDATE account SET balance = balance - $1 WHERE account_number = $2",
            [amount, fromAcc]
        );

        await client.query(
            `INSERT INTO account_changes (account_number, amount, remark)
       VALUES ($1, $2, $3)`,
            [fromAcc, -amount, "Transfer to 102"]
        );

        await client.query(
            "UPDATE account SET balance = balance + $1 WHERE account_number = $2",
            [amount, toAcc]
        );

        await client.query(
            `INSERT INTO account_changes (account_number, amount, remark)
       VALUES ($1, $2, $3)`,
            [toAcc, amount, "Transfer from 101"]
        );


        await client.query("COMMIT");
        console.log("Transferred 1000 from 101 to 102 in a single transaction.");
    } catch (err) {
        console.error("Error, rolling back:", err);
        await client.query("ROLLBACK");
    } finally {
        await client.end();
    }
}

main();
