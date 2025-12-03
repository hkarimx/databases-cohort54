const { Client } = require("pg");

function createClient() {
    return new Client({
        user: "hyfuser",
        password: "hyfpassword",
        host: "localhost",
        port: 5432,
        database: "world",
    });
}

module.exports = { createClient };
