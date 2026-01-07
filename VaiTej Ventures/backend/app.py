# backend/app.py
from flask import Flask, request, jsonify
from flask_cors import CORS
from db import get_db, init_db, now_utc
from config import API_PORT, API_DEBUG

# -------------------------------------------------
# APP + CORS
# -------------------------------------------------
app = Flask(
    __name__,
    static_folder="../frontend",
    static_url_path=""
)

# Allow frontend from any origin to call /api/*
CORS(
    app,
    resources={r"/api/*": {"origins": "*"}},
    supports_credentials=False,
)

@app.route("/")
def home():
    return app.send_static_file("index.html")

# -------------------------------------------------
# HEALTH CHECK
# -------------------------------------------------
@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


# -------------------------------------------------
# WAITLIST ENDPOINT
# -------------------------------------------------
@app.route("/api/waitlist", methods=["POST", "OPTIONS"])
def join_waitlist():
    # Handle CORS preflight
    if request.method == "OPTIONS":
        return jsonify({"status": "ok"}), 200

    data = request.get_json() or {}
    email = (data.get("email") or "").strip()
    role = (data.get("role") or "founder").strip().lower()

    if not email:
        return jsonify({"ok": False, "error": "Email is required"}), 400

    # Normalize role
    if role not in ("founder", "investor", "partner"):
        role = "other"

    conn = get_db()
    cursor = conn.cursor()

    sql = """
        INSERT INTO waitlist (email, role, created_at)
        VALUES (%s, %s, %s)
    """
    cursor.execute(sql, (email, role, now_utc()))
    conn.commit()

    cursor.close()
    conn.close()

    return jsonify({"ok": True, "message": "Thanks! You’re on the waitlist."})


# -------------------------------------------------
# CONTACT ENDPOINT
# -------------------------------------------------
@app.route("/api/contact", methods=["POST", "OPTIONS"])
def contact():
    # Handle CORS preflight
    if request.method == "OPTIONS":
        return jsonify({"status": "ok"}), 200

    data = request.get_json() or {}

    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    user_type = (data.get("user_type") or "other").strip().lower()
    message = (data.get("message") or "").strip()

    if not (name and email and message):
        return jsonify({
            "ok": False,
            "error": "Name, email and message are required"
        }), 400

    if user_type not in ("founder", "investor", "partner"):
        user_type = "other"

    conn = get_db()
    cursor = conn.cursor()

    sql = """
        INSERT INTO contact_messages (name, email, user_type, message, created_at)
        VALUES (%s, %s, %s, %s, %s)
    """
    cursor.execute(sql, (name, email, user_type, message, now_utc()))
    conn.commit()

    cursor.close()
    conn.close()

    return jsonify({"ok": True, "message": "Message received – we’ll get back to you."})


# -------------------------------------------------
# MAIN
# -------------------------------------------------
if __name__ == "__main__":
    init_db()
    app.run(host="0.0.0.0", port=API_PORT, debug=API_DEBUG)
