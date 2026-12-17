
from functools import wraps
import os
import jwt

from flask import request, jsonify, g
from dotenv import load_dotenv

load_dotenv()


def token_required(func):
    @wraps(func)
    def wrapper(*args, **kwargs):

        auth_header = request.headers.get("Authorization", "")

        # Check whether token is provided
        if not auth_header.startswith("Bearer "):
            return jsonify({
                "message": "Authentication token is missing!"
            }), 401

        token = auth_header.split(" ", 1)[1].strip()

        if not token:
            return jsonify({
                "message": "Authentication token is missing!"
            }), 401

        secret = os.getenv("JWT_SECRET")

        if not secret:
            return jsonify({
                "message": "Server authentication is not configured."
            }), 500

        try:
            payload = jwt.decode(
                token,
                secret,
                algorithms=["HS256"]
            )

            g.admin = payload

        except jwt.ExpiredSignatureError:
            return jsonify({
                "message": "Token has expired. Please login again."
            }), 401

        except jwt.InvalidTokenError:
            return jsonify({
                "message": "Invalid authentication token!"
            }), 401

        return func(*args, **kwargs)

    return wrapper
