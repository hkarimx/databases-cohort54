const { Client } = require("pg");

const DB_USER = "hyfuser";
const DB_PASSWORD = "hyfpassword";
const DB_HOST = "localhost";
const DB_PORT = 5432;

const client = new Client({
    user: DB_USER,
    password: DB_PASSWORD,
    host: DB_HOST,
    port: DB_PORT,
    database: "world",
});

async function runQuery(label, sql) {
    console.log(`\n=== ${label} ===`);

    const result = await client.query(sql);
    console.table(result.rows);
}

async function runWorldQueries() {

    try {
        await client.connect();
        console.log("Connected to world database");

        await runQuery(
            "1) Countries with population greater than 8 million",
            `
                SELECT name, population
                FROM country
                WHERE population > 8000000
                ORDER BY population DESC;
            `
        );

        await runQuery(
            '2) Countries that have "land" in their names',
            `
                SELECT name
                FROM country
                WHERE name ILIKE '%land%'
                ORDER BY name;
            `
        );

        await runQuery(
            "3) Cities with population between 500,000 and 1,000,000",
            `
                SELECT name, population
                FROM city
                WHERE population BETWEEN 500000 AND 1000000
                ORDER BY population;
            `
        );

        await runQuery(
            "4) Countries on the continent 'Europe'",
            `
                SELECT name
                FROM country
                WHERE continent = 'Europe'
                ORDER BY name;
            `
        );

        await runQuery(
            "5) Countries ordered by surface area (descending)",
            `
                SELECT name, surfacearea
                FROM country
                ORDER BY surfacearea DESC;
            `
        );

        await runQuery(
            "6) Cities in the Netherlands",
            `
                SELECT name
                FROM city
                WHERE countrycode = 'NLD'
                ORDER BY name;
            `
        );

        await runQuery(
            "7) Population of Rotterdam",
            `
                SELECT population
                FROM city
                WHERE name = 'Rotterdam';
            `
        );

        await runQuery(
            "8) Top 10 countries by surface area",
            `
                SELECT name, surfacearea
                FROM country
                ORDER BY surfacearea DESC
                    LIMIT 10;
            `
        );

        await runQuery(
            "9) Top 10 most populated cities",
            `
                SELECT name, population
                FROM city
                ORDER BY population DESC
                    LIMIT 10;
            `
        );

        await runQuery(
            "10) Total world population",
            `
                SELECT SUM(population) AS world_population
                FROM country;
            `
        );

        console.log("\nAll queries executed successfully.");
    } catch (err) {
        console.error("Error while running world queries:", err.message);
    } finally {
        await client.end();
        console.log("Connection closed.");
    }
}

runWorldQueries().catch((err) => console.error("Unexpected error:", err));
