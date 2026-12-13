
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import { NOTES } from "../src/data/noteLibrary.js";

dotenv.config();

async function importNotes() {
    let connection;

    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log("Connected to MySQL!");

        // Safety check: do not import into a non-empty table.
        const [rows] = await connection.query(
            "SELECT COUNT(*) AS total FROM notes"
        );

        if (rows[0].total > 0) {
            console.log("Import stopped: notes table is not empty.");
            console.log("No existing records were changed.");
            return;
        }

        await connection.beginTransaction();

        const sql = `
            INSERT INTO notes
            (id, title, subject, semester, type, tags,
             preview, related, content, updated, file_name, file_size)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        for (const note of NOTES) {
            const values = [
                note.id,
                note.title,
                note.subject,
                note.semester,
                note.type,
                JSON.stringify(note.tags || []),
                note.preview || "",
                JSON.stringify(note.related || []),
                note.content || "",
                note.updated || "Just now",
                null,
                null
            ];

            await connection.execute(sql, values);
            console.log(`Imported: ${note.title}`);
        }

        await connection.commit();

        console.log("\nSuccessfully imported all sample notes!");
        console.log(`Total imported: ${NOTES.length}`);

        await connection.query(
            "ALTER TABLE notes AUTO_INCREMENT = 15"
        );

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error("Import failed:", error.message);

    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

importNotes();
