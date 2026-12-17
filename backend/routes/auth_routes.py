
from flask import Blueprint, request, jsonify
from db import get_db_connection
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta, timezone
import jwt
import os
from dotenv import load_dotenv

load_dotenv()

auth_bp = Blueprint("auth", __name__)


# REGISTER ADMIN
@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return jsonify({"message": "All fields are required!"}), 400

    if len(password) < 8:
        return jsonify({"message": "Password must be at least 8 characters!"}), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        hashed_password = generate_password_hash(password)

        cursor.execute(
            "INSERT INTO admins (name, email, password) VALUES (%s, %s, %s)",
            (name, email, hashed_password)
        )

        conn.commit()

        return jsonify({
            "message": "Registration successful!"
        }), 201

    except Exception:
        conn.rollback()
        return jsonify({
            "message": "Email already registered or registration failed!"
        }), 409

    finally:
        cursor.close()
        conn.close()


# LOGIN ADMIN
@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"message": "Email and password are required!"}), 400

    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute(
            "SELECT * FROM admins WHERE email = %s",
            (email,)
        )

        admin = cursor.fetchone()

        if not admin or not check_password_hash(admin["password"], password):
            return jsonify({
                "message": "Invalid email or password!"
            }), 401

        secret = os.getenv("JWT_SECRET")

        if not secret:
            return jsonify({
                "message": "JWT_SECRET is missing in backend .env file!"
            }), 500

        payload = {
            "admin_id": admin["id"],
            "email": admin["email"],
            "exp": datetime.now(timezone.utc) + timedelta(hours=2)
        }

        token = jwt.encode(
            payload,
            secret,
            algorithm="HS256"
        )

        return jsonify({
            "message": "Login successful!",
            "token": token,
            "admin": {
                "id": admin["id"],
                "name": admin["name"],
                "email": admin["email"]
            }
        }), 200

    finally:
        cursor.close()
        conn.close()
