import pg from "pg";

const { Client } = pg;

export function createClient() {
    return new Client({
        host: process.env.DB_HOST ?? "localhost",
        user: process.env.DB_USER ?? "hyfuser",
        password: process.env.DB_PASSWORD ?? "hyfpassword",
        database: process.env.DB_NAME ?? "research_w2",
        port: Number(process.env.DB_PORT ?? 5432),
    });
}
