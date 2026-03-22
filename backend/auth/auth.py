from flask import request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
import jwt
import datetime
from database.database import get_db

SECRET_KEY = "firewall_security_analytics_dashboard_super_secret_2026"


def signup():
    data = request.get_json()
    username = data["username"]
    password = data["password"]
    role = data.get("role", "user")

    db = get_db()
    try:
        db.execute(
            "INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)",
            (username, generate_password_hash(password), role)
        )
        db.commit()
        db.close()

        return jsonify({"message": "User Created"}), 201
    except Exception:
        return jsonify({"error": "User Exists"}), 409


def login():
    data = request.get_json()
    username = data["username"]
    password = data["password"]

    db = get_db()  
    user = db.execute(
        "SELECT * FROM users WHERE username = ?",
        (username,)
    ).fetchone()
    db.close()

    if not user or not check_password_hash(user["password_hash"], password):
        return jsonify({"error": "Invalid credentials"}), 401

    token = jwt.encode(
        {
            "user_id": user["id"],
            "role": user["role"],
            "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        },
        SECRET_KEY,
        algorithm="HS256"
    )

    return jsonify({"token": token})
