import { createClient } from "./db.js";

const authorRows = [
    ["Noah Clarke", "TU Delft", "1981-04-11", 14, "M"],
    ["Mila Verhoef", "TU Delft", "1986-09-02", 18, "F"],
    ["Jonas Peters", "TU Eindhoven", "1979-12-23", 22, "M"],
    ["Sara Koster", "TU Eindhoven", "1990-03-19", 11, "F"],
    ["Liam de Bruin", "VU Amsterdam", "1984-07-08", 16, "M"],
    ["Nadia Rossi", "VU Amsterdam", "1988-01-28", 19, "F"],
    ["Elif Kaya", "University of Amsterdam", "1989-06-15", 13, "F"],
    ["Lucas Stein", "Radboud University", "1982-11-30", 20, "M"],
    ["Yara Hussain", "Radboud University", "1991-02-05", 9, "F"],
    ["Tobias Meier", "ETH Zürich", "1980-08-12", 26, "M"],
    ["Rosa Almeida", "ETH Zürich", "1987-05-27", 17, "F"],
    ["Imran Malik", "KU Leuven", "1992-01-09", 7, "M"],
    ["Emma Jansen", "KU Leuven", "1993-09-14", 5, "F"],
    ["Felix Novak", "Charles University", "1985-12-03", 12, "M"],
    ["Omar Haddad", "University of Amsterdam", "1977-10-04", 24, "M"],
];

function pad2(n) {
    return String(n).padStart(2, "0");
}

async function seedAuthors(client) {
    await client.query("TRUNCATE TABLE authors RESTART IDENTITY CASCADE;");

    const insertSql = `
    INSERT INTO authors (full_name, university, date_of_birth, h_index, gender)
    VALUES ($1, $2, $3, $4, $5);
  `;

    for (const row of authorRows) {
        await client.query(insertSql, row);
    }

    const mentorPairs = [
        [1, 3],
        [2, 3],
        [4, 5],
        [5, 2],
        [6, 7],
        [8, 1],
        [9, 10],
        [10, 11],
        [11, 4],
        [12, 6],
    ];

    for (const [authorId, mentorId] of mentorPairs) {
        await client.query("UPDATE authors SET mentor = $1 WHERE author_id = $2;", [
            mentorId,
            authorId,
        ]);
    }
}

async function createPaperTables(client) {
    await client.query("DROP TABLE IF EXISTS authors_papers;");
    await client.query("DROP TABLE IF EXISTS research_papers;");

    await client.query(`
    CREATE TABLE research_papers (
      paper_id     SERIAL PRIMARY KEY,
      paper_title  VARCHAR(200) NOT NULL,
      conference   VARCHAR(100),
      publish_date DATE
    );
  `);

    await client.query(`
    CREATE TABLE authors_papers (
      author_id INTEGER NOT NULL REFERENCES authors(author_id) ON DELETE CASCADE,
      paper_id  INTEGER NOT NULL REFERENCES research_papers(paper_id) ON DELETE CASCADE,
      PRIMARY KEY (author_id, paper_id)
    );
  `);
}

async function seedPapersAndLinks(client) {

    for (let i = 1; i <= 30; i += 1) {
        const month = pad2(((i - 1) % 9) + 1);
        const year = 2020 + (i % 4);
        const date = `${year}-${month}-15`;

        await client.query(
            `
      INSERT INTO research_papers (paper_title, conference, publish_date)
      VALUES ($1, $2, $3);
      `,
            [`Study on Databases ${i}`, `DataConf ${((i - 1) % 5) + 1}`, date]
        );
    }


    const links = [
        [1, 1], [2, 1], [3, 1],
        [4, 2], [5, 2],
        [6, 3], [7, 3],
        [8, 4], [9, 4], [10, 4],
        [11, 5],
        [12, 6],
        [13, 7],
        [14, 8],
        [15, 9],
        [1, 10], [5, 10],
        [2, 11], [6, 11], [9, 11],
        [3, 12], [4, 13], [7, 14], [8, 15], [10, 16],
        [11, 17], [12, 18], [13, 19], [14, 20], [15, 21],
    ];

    for (const [authorId, paperId] of links) {
        await client.query(
            `
      INSERT INTO authors_papers (author_id, paper_id)
      VALUES ($1, $2);
      `,
            [authorId, paperId]
        );
    }
}

async function run() {
    const client = createClient();

    try {
        await client.connect();

        await createPaperTables(client);
        await seedAuthors(client);
        await seedPapersAndLinks(client);

        console.log("Exercise 2: papers + links seeded (includes multi-author papers)");
    } catch (err) {
        console.error("Error in ex2:", err.message);
    } finally {
        await client.end();
        console.log("Connection closed");
    }
}

run();
