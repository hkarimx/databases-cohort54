import pool from "./db.js";

const authorRows = [
    ["Noah Clarke", "TU Eindhoven", "1981-04-11", 14, "M"],
    ["Mila Verhoef", "Utrecht University", "1986-09-02", 18, "F"],
    ["Jonas Peters", "TU Delft", "1979-12-23", 22, "M"],
    ["Sara Koster", "University of Twente", "1990-03-19", 11, "F"],
    ["Liam de Bruin", "VU Amsterdam", "1984-07-08", 16, "M"],
    ["Nadia Rossi", "Leiden University", "1988-01-28", 19, "F"],
    ["Omar Haddad", "University of Amsterdam", "1977-10-04", 24, "M"],
    ["Elif Kaya", "Radboud University", "1989-06-15", 13, "F"],
    ["Lucas Stein", "Ruhr University Bochum", "1982-11-30", 20, "M"],
    ["Yara Hussain", "Ghent University", "1991-02-05", 9, "F"],
    ["Tobias Meier", "ETH Zürich", "1980-08-12", 26, "M"],
    ["Rosa Almeida", "University of Porto", "1987-05-27", 17, "F"],
    ["Imran Malik", "KU Leuven", "1992-01-09", 7, "M"],
    ["Emma Jansen", "Hanze University", "1993-09-14", 5, "F"],
    ["Felix Novak", "Charles University", "1985-12-03", 12, "M"],
];

async function seedAuthors() {

    await pool.query("TRUNCATE TABLE authors RESTART IDENTITY CASCADE;");

    const insertSql = `
    INSERT INTO authors (full_name, university, date_of_birth, h_index, gender)
    VALUES ($1, $2, $3, $4, $5);
  `;

    for (const row of authorRows) {
        await pool.query(insertSql, row);
    }

    await pool.query("UPDATE authors SET mentor = 3 WHERE author_id = 1;");
    await pool.query("UPDATE authors SET mentor = 3 WHERE author_id = 2;");
    await pool.query("UPDATE authors SET mentor = 5 WHERE author_id = 4;");
    await pool.query("UPDATE authors SET mentor = 2 WHERE author_id = 5;");
    await pool.query("UPDATE authors SET mentor = 7 WHERE author_id = 6;");
    await pool.query("UPDATE authors SET mentor = 1 WHERE author_id = 8;");
    await pool.query("UPDATE authors SET mentor = 10 WHERE author_id = 9;");
    await pool.query("UPDATE authors SET mentor = 11 WHERE author_id = 10;");
    await pool.query("UPDATE authors SET mentor = 4 WHERE author_id = 11;");
    await pool.query("UPDATE authors SET mentor = 6 WHERE author_id = 12;");

}

async function createPaperTables() {
    await pool.query("DROP TABLE IF EXISTS authors_papers;");
    await pool.query("DROP TABLE IF EXISTS research_papers;");

    await pool.query(`
    CREATE TABLE research_papers (
      paper_id     SERIAL PRIMARY KEY,
      paper_title  VARCHAR(200) NOT NULL,
      conference   VARCHAR(100),
      publish_date DATE
    );
  `);

    await pool.query(`
    CREATE TABLE authors_papers (
      author_id INTEGER REFERENCES authors(author_id) ON DELETE CASCADE,
      paper_id  INTEGER REFERENCES research_papers(paper_id) ON DELETE CASCADE,
      PRIMARY KEY (author_id, paper_id)
    );
  `);
}

async function seedPapersAndLinks() {

    for (let i = 1; i <= 30; i += 1) {
        await pool.query(
            `
      INSERT INTO research_papers (paper_title, conference, publish_date)
      VALUES ($1, $2, $3);
    `,
            [`Study on Databases ${i}`, `DataConf ${((i - 1) % 5) + 1}`, `202${i % 4}-0${((i - 1) % 9) + 1}-15`]
        );
    }


    const links = [
        [1, 1], [1, 2], [2, 3],
        [3, 4], [3, 5],
        [4, 6],
        [5, 7], [5, 8], [5, 9],
        [6, 10],
        [7, 11], [7, 12],
        [8, 13],
        [9, 14], [9, 15],
        [10, 16], [10, 17],
        [11, 18], [11, 19], [11, 20],
        [12, 21],
        [13, 22],
        [14, 23], [14, 24],
        [1, 25], [2, 26], [3, 27], [4, 28], [6, 29], [7, 30],
    ];

    for (const [authorId, paperId] of links) {
        await pool.query(
            `
      INSERT INTO authors_papers (author_id, paper_id)
      VALUES ($1, $2);
    `,
            [authorId, paperId]
        );
    }
}

async function run() {
    try {
        await createPaperTables();
        await seedAuthors();
        await seedPapersAndLinks();
        console.log("Exercise 2: tables created and data inserted");
    } catch (err) {
        console.error("Error in ex2-relationships:", err.message);
    } finally {
        await pool.end();
        console.log("Connection closed");
    }
}

run();
