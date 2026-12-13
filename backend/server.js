
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MySQL connection
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Connect to MySQL
db.connect((err) => {
    if (err) {
        console.error("MySQL connection failed:", err.message);
        return;
    }

    console.log("MySQL connected successfully!");
});

// Convert JSON strings from MySQL into JavaScript arrays
function parseJSON(value) {
    if (!value) return [];

    if (Array.isArray(value)) {
        return value;
    }

    try {
        return JSON.parse(value);
    } catch (error) {
        return [];
    }
}

// Convert database row into React note object
function formatNote(row) {
    return {
        id: row.id,
        title: row.title,
        subject: row.subject,
        semester: row.semester,
        type: row.type || "NOTE",
        tags: parseJSON(row.tags),
        preview: row.preview || "",
        related: parseJSON(row.related),
        content: row.content || "",
        updated: row.updated || "Just now",
        updatedAt: row.updated_at
            ? new Date(row.updated_at).getTime()
            : Date.now(),

        attachment: row.file_name
            ? {
                name: row.file_name,
                size: row.file_size || 0
            }
            : null
    };
}

// Test route
app.get("/", (req, res) => {
    res.send("Retain360 Backend is running!");
});

// GET all notes
app.get("/api/notes", (req, res) => {
    const sql = `
        SELECT *
        FROM notes
        ORDER BY updated_at DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error("Fetch notes error:", err);

            return res.status(500).json({
                message: "Failed to fetch notes"
            });
        }

        res.json(results.map(formatNote));
    });
});

// GET one note by ID
app.get("/api/notes/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid note ID"
        });
    }

    const sql = "SELECT * FROM notes WHERE id = ?";

    db.query(sql, [id], (err, results) => {
        if (err) {
            console.error("Fetch note error:", err);

            return res.status(500).json({
                message: "Failed to fetch note"
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        res.json(formatNote(results[0]));
    });
});

// POST - Create a new note
app.post("/api/notes", (req, res) => {

    const {
        title,
        subject,
        semester,
        type = "NOTE",
        tags = [],
        preview = "",
        related = [],
        content = "",
        attachment = null
    } = req.body;

    // Validate title
    if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
            message: "Title is required"
        });
    }

    // Validate arrays
    if (!Array.isArray(tags) || !Array.isArray(related)) {
        return res.status(400).json({
            message: "Tags and related must be arrays"
        });
    }

    const sql = `
        INSERT INTO notes (
            title,
            subject,
            semester,
            type,
            tags,
            preview,
            related,
            content,
            updated,
            file_name,
            file_size
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
        title.trim(),
        subject || null,
        semester || null,
        type,
        JSON.stringify(tags),
        preview,
        JSON.stringify(related),
        content,
        "Just now",
        attachment?.name || null,
        attachment?.size || null
    ];

    db.query(sql, values, (err, result) => {

        if (err) {
            console.error("Create note error:", err);

            return res.status(500).json({
                message: "Failed to create note"
            });
        }

        // Get newly created note
        db.query(
            "SELECT * FROM notes WHERE id = ?",
            [result.insertId],
            (fetchErr, rows) => {

                if (fetchErr) {
                    console.error("Fetch created note error:", fetchErr);

                    return res.status(500).json({
                        message: "Note created, but could not fetch it"
                    });
                }

                res.status(201).json({
                    message: "Note created successfully",
                    note: formatNote(rows[0])
                });
            }
        );
    });
});

// PUT - Update an existing note
app.put("/api/notes/:id", (req, res) => {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid note ID"
        });
    }

    const data = req.body;

    if (
        data.title !== undefined &&
        (typeof data.title !== "string" || !data.title.trim())
    ) {
        return res.status(400).json({
            message: "Title is required"
        });
    }

    // Build update query only using fields actually provided.
    // Missing fields are preserved instead of being overwritten.
    const fields = [];
    const values = [];

    const addField = (column, value) => {
        fields.push(`${column} = ?`);
        values.push(value);
    };

    if (data.title !== undefined) {
        addField("title", data.title.trim());
    }

    if (data.subject !== undefined) {
        addField("subject", data.subject || null);
    }

    if (data.semester !== undefined) {
        addField("semester", data.semester || null);
    }

    if (data.type !== undefined) {
        addField("type", data.type);
    }

    if (data.tags !== undefined) {
        if (!Array.isArray(data.tags)) {
            return res.status(400).json({
                message: "Tags must be an array"
            });
        }

        addField("tags", JSON.stringify(data.tags));
    }

    if (data.preview !== undefined) {
        addField("preview", data.preview);
    }

    if (data.related !== undefined) {
        if (!Array.isArray(data.related)) {
            return res.status(400).json({
                message: "Related must be an array"
            });
        }

        addField("related", JSON.stringify(data.related));
    }

    if (data.content !== undefined) {
        addField("content", data.content);
    }

    // Attachment is updated only if explicitly provided.
    // undefined = keep existing attachment.
    // null = remove existing attachment.
    if (data.attachment !== undefined) {
        addField("file_name", data.attachment?.name || null);
        addField("file_size", data.attachment?.size || null);
    }

    if (fields.length === 0) {
        return res.status(400).json({
            message: "No fields provided for update"
        });
    }

    addField("updated", "Just now");

    fields.push("updated_at = CURRENT_TIMESTAMP");

    values.push(id);

    const sql = `
        UPDATE notes
        SET ${fields.join(", ")}
        WHERE id = ?
    `;

    db.query(sql, values, (err, result) => {

        if (err) {
            console.error("Update note error:", err);

            return res.status(500).json({
                message: "Failed to update note"
            });
        }

        if (result.affectedRows === 0) {

            // Check whether the note exists.
            db.query(
                "SELECT * FROM notes WHERE id = ?",
                [id],
                (checkErr, rows) => {

                    if (checkErr) {
                        return res.status(500).json({
                            message: "Failed to verify note"
                        });
                    }

                    if (rows.length === 0) {
                        return res.status(404).json({
                            message: "Note not found"
                        });
                    }

                    res.json({
                        message: "Note updated successfully",
                        note: formatNote(rows[0])
                    });
                }
            );

            return;
        }

        // Fetch updated note
        db.query(
            "SELECT * FROM notes WHERE id = ?",
            [id],
            (fetchErr, rows) => {

                if (fetchErr) {
                    console.error("Fetch updated note error:", fetchErr);

                    return res.status(500).json({
                        message: "Failed to fetch updated note"
                    });
                }

                res.json({
                    message: "Note updated successfully",
                    note: formatNote(rows[0])
                });
            }
        );
    });
});

// DELETE - Delete a note
app.delete("/api/notes/:id", (req, res) => {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid note ID"
        });
    }

    const sql = "DELETE FROM notes WHERE id = ?";

    db.query(sql, [id], (err, result) => {

        if (err) {
            console.error("Delete note error:", err);

            return res.status(500).json({
                message: "Failed to delete note"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        res.json({
            message: "Note deleted successfully"
        });
    });
});

// Start backend server
const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Retain360 backend running on port ${PORT}`);
});
