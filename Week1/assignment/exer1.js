const { Client } = require("pg");

const DB_USER = "hyfuser";
const DB_PASSWORD = "hyfpassword";
const DB_HOST = "localhost";
const DB_PORT = 5432;

const baseConfig = {
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
};

async function withClient(database, handler) {
    const client = new Client({ ...baseConfig, database });
    await client.connect();

    try {
        return await handler(client);
    } finally {
        await client.end();
    }
}

async function setupMeetup() {
    try {

        await withClient("postgres", async (client) => {
            console.log("Recreating database meetup...");

            await client.query("DROP DATABASE IF EXISTS meetup;");
            await client.query("CREATE DATABASE meetup;");
        });


        await withClient("meetup", async (db) => {
            console.log("Creating tables...");

            await db.query(`DROP TABLE IF EXISTS Meeting;`);
            await db.query(`DROP TABLE IF EXISTS Room;`);
            await db.query(`DROP TABLE IF EXISTS Invitee;`);

            await db.query(`
        CREATE TABLE Invitee (
          invitee_no   SERIAL PRIMARY KEY,
          invitee_name VARCHAR(80) NOT NULL,
          invited_by   INTEGER NULL,
          CONSTRAINT fk_invited_by
            FOREIGN KEY (invited_by)
            REFERENCES Invitee(invitee_no)
        );
      `);

            await db.query(`
        CREATE TABLE Room (
          room_no      SERIAL PRIMARY KEY,
          room_name    VARCHAR(80) NOT NULL,
          floor_number INTEGER     NOT NULL
        );
      `);

            await db.query(`
        CREATE TABLE Meeting (
          meeting_no    SERIAL PRIMARY KEY,
          meeting_title VARCHAR(120) NOT NULL,
          starting_time TIMESTAMP    NOT NULL,
          ending_time   TIMESTAMP    NOT NULL,
          room_no       INTEGER      NOT NULL,
          CONSTRAINT fk_meeting_room
            FOREIGN KEY (room_no)
            REFERENCES Room(room_no)
        );
      `);

            console.log("Inserting sample data into Invitee...");


            const { rows: majdRows } = await db.query(
                `INSERT INTO Invitee (invitee_name, invited_by)
         VALUES ($1, NULL)
         RETURNING invitee_no;`,
                ["Majd"]
            );
            const majdId = majdRows[0].invitee_no;

            const { rows: karimRows } = await db.query(
                `INSERT INTO Invitee (invitee_name, invited_by)
         VALUES ($1, $2)
         RETURNING invitee_no;`,
                ["Karim", majdId]
            );
            const karimId = karimRows[0].invitee_no;

            const { rows: ivanRows } = await db.query(
                `INSERT INTO Invitee (invitee_name, invited_by)
         VALUES ($1, $2)
         RETURNING invitee_no;`,
                ["Ivan", majdId]
            );
            const ivanId = ivanRows[0].invitee_no;

            await db.query(
                `INSERT INTO Invitee (invitee_name, invited_by)
         VALUES ($1, $2), ($3, $4), ($5, $6);`,
                ["Rim", karimId, "Alaa", karimId, "Dima", ivanId]
            );

            console.log("Inserting sample data into Room...");
            await db.query(`
        INSERT INTO Room (room_name, floor_number) VALUES
          ('Alfa Room',   1),
          ('Atlas Room',  1),
          ('Nova Room',   2),
          ('Fox Room',    2),
          ('Sky Room',    3);
      `);

            console.log("Inserting sample data into Meeting...");
            await db.query(`
        INSERT INTO Meeting (meeting_title, starting_time, ending_time, room_no) VALUES
          ('Intro to Databases',   '2025-11-20 09:00', '2025-11-20 10:00', 1),
          ('SQL Practice',         '2025-11-20 10:30', '2025-11-20 11:30', 2),
          ('Node & Postgres',      '2025-11-21 09:00', '2025-11-21 10:30', 3),
          ('Security Session',     '2025-11-21 11:00', '2025-11-21 12:00', 4),
          ('Retrospective Meetup', '2025-11-22 15:00', '2025-11-22 16:00', 5);
      `);
        });

        console.log("Meetup database created and filled with data.");
    } catch (err) {
        console.error("Error while setting up meetup database:", err.message);
    }
}

setupMeetup().catch((err) => console.error("Unexpected error:", err));
