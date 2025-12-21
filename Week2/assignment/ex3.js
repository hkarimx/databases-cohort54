import { createClient } from "./db.js";

async function run() {
    const client = createClient();

    try {
        await client.connect();

        const q1 = `
            SELECT
                a.author_id,
                a.full_name AS author_name,
                m.full_name AS mentor_name
            FROM authors a
                     LEFT JOIN authors m
                        ON a.mentor = m.author_id
            ORDER BY a.author_id;
        `;
        const res1 = await client.query(q1);
        console.log("\nAuthors with their mentors");
        console.table(res1.rows);


        const q2 = `
            SELECT a.*, rp.paper_title
            FROM authors a
                     LEFT JOIN authors_papers ap
                        ON a.author_id = ap.author_id
                     LEFT JOIN research_papers rp
                        ON ap.paper_id = rp.paper_id
            ORDER BY a.author_id, rp.paper_title;
        `;

        const res2 = await client.query(q2);
        console.log("\nAuthors with their paper titles (if any)");
        console.table(res2.rows);
    } catch (err) {
        console.error("Error in ex3-joins:", err.message);
    } finally {
        await client.end();
        console.log("Connection closed");
    }
}

run();
