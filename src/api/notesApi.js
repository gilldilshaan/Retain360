
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5001"
).replace(/\/$/, "");

// Common API request function
async function request(endpoint, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers
      }
    });
  } catch (error) {
    console.error("Backend connection error:", error);

    throw new Error(
      "Cannot connect to Retain360 backend. Make sure the backend server is running on port 5001."
    );
  }

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Invalid response received from backend.");
  }

  if (!response.ok) {
    throw new Error(
      data.message || `Request failed with status ${response.status}`
    );
  }

  return data;
}

// Fetch all notes
export async function fetchNotes() {
  const result = await request("/api/notes");
  return result;
}

// Fetch one note
export async function fetchNoteById(id) {
  return request(`/api/notes/${id}`);
}

// Create a note
export async function createNote(data) {
  const result = await request("/api/notes", {
    method: "POST",
    body: JSON.stringify(data)
  });

  return result.note;
}

// Update a note
export async function updateNoteApi(id, data) {
  const result = await request(`/api/notes/${id}`, {
    method: "PUT",
    body: JSON.stringify(data)
  });

  return result.note;
}

// Delete a note
export async function deleteNoteApi(id) {
  return request(`/api/notes/${id}`, {
    method: "DELETE"
  });
}
