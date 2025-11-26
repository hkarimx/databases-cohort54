import pool from "./db.js";

async function run() {
    try {

        const q1 = `
      SELECT
        rp.paper_id,
        rp.paper_title,
        COUNT(ap.author_id) AS author_count
      FROM research_papers rp
      LEFT JOIN authors_papers ap
        ON rp.paper_id = ap.paper_id
      GROUP BY rp.paper_id, rp.paper_title
      ORDER BY rp.paper_id;
    `;
        const res1 = await pool.query(q1);
        console.log("\n1) Papers and number of authors");
        console.table(res1.rows);

        const q2 = `
      SELECT
        COUNT(DISTINCT ap.paper_id) AS total_papers_by_female_authors
      FROM authors a
      JOIN authors_papers ap
        ON a.author_id = ap.author_id
      WHERE a.gender = 'F';
    `;

        const res2 = await pool.query(q2);
        console.log("\n2) Total papers by female authors");
        console.table(res2.rows);

        const q3 = `
      SELECT
        university,
        AVG(h_index) AS average_h_index
      FROM authors
      GROUP BY university
      ORDER BY university;
    `;

        const res3 = await pool.query(q3);
        console.log("\n3) Average h-index per university");
        console.table(res3.rows);


        const q4 = `
      SELECT
        a.university,
        COUNT(DISTINCT ap.paper_id) AS total_papers
      FROM authors a
      LEFT JOIN authors_papers ap
        ON a.author_id = ap.author_id
      GROUP BY a.university
      ORDER BY a.university;
    `;
        const res4 = await pool.query(q4);
        console.log("\n4) Total papers per university");
        console.table(res4.rows);

        const q5 = `
      SELECT
        university,
        MIN(h_index) AS min_h_index,
        MAX(h_index) AS max_h_index
      FROM authors
      GROUP BY university
      ORDER BY university;
    `;

        const res5 = await pool.query(q5);
        console.log("\n5) Min/Max h-index per university");
        console.table(res5.rows);
    } catch (err) {
        console.error("Error in ex4-aggregate-functions:", err.message);
    } finally {
        await pool.end();
        console.log("Connection closed");
    }
}

run();
