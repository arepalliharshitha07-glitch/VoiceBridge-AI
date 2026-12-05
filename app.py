
from flask import (
    Flask, render_template, request,
    jsonify, redirect, url_for, session
)
from dotenv import load_dotenv
from google import genai
from werkzeug.security import generate_password_hash, check_password_hash
import os
import sqlite3

load_dotenv()

app = Flask(__name__)
app.secret_key = os.getenv("FLASK_SECRET_KEY")

if not app.secret_key:
    raise ValueError("FLASK_SECRET_KEY not found in .env file")

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("Gemini API key not found in .env file")

client = genai.Client(api_key=api_key)

DATABASE = "voicebridge.db"


# DATABASE SETUP
def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_db():
    with get_db() as db:
        db.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL
            )
        """)

        db.execute("""
            CREATE TABLE IF NOT EXISTS chats (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                title TEXT DEFAULT 'New Chat',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        """)

        db.execute("""
            CREATE TABLE IF NOT EXISTS messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                chat_id INTEGER NOT NULL,
                role TEXT NOT NULL,
                content TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(chat_id) REFERENCES chats(id) ON DELETE CASCADE
            )
        """)


init_db()


# LOGIN PROTECTION
def login_required():
    return "user_id" in session


# HOME
@app.route("/")
def home():
    if not login_required():
        return redirect(url_for("login"))

    return render_template("index.html")


# SIGNUP
@app.route("/signup", methods=["GET", "POST"])
def signup():

    if request.method == "POST":

        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")

        if not username or not password:
            return render_template(
                "signup.html",
                error="Fill all fields"
            )

        if len(password) < 8:
            return render_template(
                "signup.html",
                error="Password must be at least 8 characters"
            )

        hashed_password = generate_password_hash(password)

        try:
            with get_db() as db:
                db.execute(
                    "INSERT INTO users (username, password) VALUES (?, ?)",
                    (username, hashed_password)
                )

            return redirect(url_for("login"))

        except sqlite3.IntegrityError:
            return render_template(
                "signup.html",
                error="Username already exists"
            )

    return render_template("signup.html")


# LOGIN
@app.route("/login", methods=["GET", "POST"])
def login():

    if request.method == "POST":

        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")

        print("LOGIN ATTEMPT:", username)

        with get_db() as db:
            user = db.execute(
                "SELECT * FROM users WHERE username = ?",
                (username,)
            ).fetchone()

        if user and check_password_hash(user["password"], password):

            session.clear()
            session["user_id"] = user["id"]
            session["username"] = user["username"]

            print("LOGIN SUCCESS:", user["username"])
            print("SESSION CREATED:", dict(session))

            return redirect(url_for("home"))

        print("LOGIN FAILED")

        return render_template(
            "login.html",
            error="Invalid username or password"
        )

    return render_template("login.html")


# LOGOUT
@app.route("/logout")
def logout():

    session.clear()

    return redirect(url_for("login"))


# UPLOAD AUDIO
@app.route("/upload-audio", methods=["POST"])
def upload_audio():

    if not login_required():
        return jsonify({"error": "Please login"}), 401

    if "audio" not in request.files:
        return jsonify({"message": "No audio received"}), 400

    os.makedirs("uploads", exist_ok=True)

    audio = request.files["audio"]
    audio.save(os.path.join("uploads", "recording.webm"))

    return jsonify({
        "message": "Audio uploaded successfully!"
    })


# ASK AI
@app.route("/ask-ai", methods=["POST"])
def ask_ai():

    if not login_required():
        return jsonify({"error": "Please login"}), 401

    data = request.get_json(silent=True) or {}

    message = data.get("message", "").strip()
    language = data.get("language", "English")

    if not message:
        return jsonify({"error": "Message is empty"}), 400

    user_id = session["user_id"]
    chat_id = data.get("chat_id")

    try:
        with get_db() as db:

            if chat_id:

                chat = db.execute(
                    "SELECT id FROM chats WHERE id = ? AND user_id = ?",
                    (chat_id, user_id)
                ).fetchone()

                if not chat:
                    return jsonify({"error": "Chat not found"}), 404

            else:

                cursor = db.execute(
                    "INSERT INTO chats (user_id, title) VALUES (?, ?)",
                    (user_id, message[:40])
                )

                chat_id = cursor.lastrowid

            db.execute(
                "INSERT INTO messages (chat_id, role, content) VALUES (?, ?, ?)",
                (chat_id, "user", message)
            )

            response = client.models.generate_content(
                model="gemini-3.5-flash-lite",
                contents=f"Reply in {language}. User says: {message}"
            )

            reply = response.text or "Sorry, I couldn't generate a reply."

            db.execute(
                "INSERT INTO messages (chat_id, role, content) VALUES (?, ?, ?)",
                (chat_id, "assistant", reply)
            )

        return jsonify({
            "reply": reply,
            "chat_id": chat_id
        })

    except Exception:
        app.logger.exception("AI request failed")

        return jsonify({
            "error": "AI request failed. Please try again."
        }), 500


# PREVIOUS CHATS
@app.route("/chat-history")
def chat_history():

    if not login_required():
        return jsonify({"error": "Please login"}), 401

    with get_db() as db:

        chats = db.execute(
            "SELECT id, title, created_at FROM chats "
            "WHERE user_id = ? ORDER BY id DESC",
            (session["user_id"],)
        ).fetchall()

    return jsonify([dict(chat) for chat in chats])


# OPEN PREVIOUS CHAT
@app.route("/chat/<int:chat_id>")
def open_chat(chat_id):

    if not login_required():
        return redirect(url_for("login"))

    with get_db() as db:

        chat = db.execute(
            "SELECT id, title FROM chats WHERE id = ? AND user_id = ?",
            (chat_id, session["user_id"])
        ).fetchone()

        if not chat:
            return jsonify({"error": "Chat not found"}), 404

        messages = db.execute(
            "SELECT role, content, created_at FROM messages "
            "WHERE chat_id = ? ORDER BY id",
            (chat_id,)
        ).fetchall()

    return jsonify({
        "chat": dict(chat),
        "messages": [dict(message) for message in messages]
    })


# NEW CHAT
@app.route("/new-chat", methods=["POST"])
def new_chat():

    if not login_required():
        return jsonify({"error": "Please login"}), 401

    with get_db() as db:

        cursor = db.execute(
            "INSERT INTO chats (user_id, title) VALUES (?, ?)",
            (session["user_id"], "New Chat")
        )

    return jsonify({
        "chat_id": cursor.lastrowid
    })


# DELETE CHAT
@app.route("/delete-chat/<int:chat_id>", methods=["DELETE"])
def delete_chat(chat_id):

    if not login_required():
        return jsonify({"error": "Please login"}), 401

    with get_db() as db:

        cursor = db.execute(
            "DELETE FROM chats WHERE id = ? AND user_id = ?",
            (chat_id, session["user_id"])
        )

    if cursor.rowcount == 0:
        return jsonify({"error": "Chat not found"}), 404

    return jsonify({
        "message": "Chat deleted successfully"
    })


if __name__ == "__main__":
    app.run(debug=True)
