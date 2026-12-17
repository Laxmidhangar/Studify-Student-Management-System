
from flask import Blueprint, request, jsonify
from db import get_db_connection
from auth_middleware import token_required

student_bp = Blueprint("students", __name__)


# 1. Get all students
@student_bp.route("/students", methods=["GET"])
@token_required
def get_students():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("SELECT * FROM students")
        students = cursor.fetchall()
        return jsonify(students)

    finally:
        cursor.close()
        conn.close()


# 2. Add a student
@student_bp.route("/students", methods=["POST"])
@token_required
def add_student():
    data = request.get_json()

    if not data or not data.get("name") or not data.get("email"):
        return jsonify({
            "message": "Name and email are required!"
        }), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        sql = """
            INSERT INTO students (name, email, age, course, city)
            VALUES (%s, %s, %s, %s, %s)
        """

        values = (
            data["name"],
            data["email"],
            data.get("age"),
            data.get("course"),
            data.get("city")
        )

        cursor.execute(sql, values)
        conn.commit()

        return jsonify({
            "message": "Student added successfully!",
            "id": cursor.lastrowid
        }), 201

    finally:
        cursor.close()
        conn.close()


# 3. Update student
@student_bp.route("/students/<int:id>", methods=["PUT"])
@token_required
def update_student(id):
    data = request.get_json()

    if not data or not data.get("name") or not data.get("email"):
        return jsonify({
            "message": "Name and email are required!"
        }), 400

    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        sql = """
            UPDATE students
            SET name=%s, email=%s, age=%s, course=%s, city=%s
            WHERE id=%s
        """

        values = (
            data["name"],
            data["email"],
            data.get("age"),
            data.get("course"),
            data.get("city"),
            id
        )

        cursor.execute(sql, values)
        conn.commit()

        if cursor.rowcount == 0:
            return jsonify({
                "message": "Student not found or no changes made."
            }), 404

        return jsonify({
            "message": "Student updated successfully!"
        })

    finally:
        cursor.close()
        conn.close()


# 4. Delete student
@student_bp.route("/students/<int:id>", methods=["DELETE"])
@token_required
def delete_student(id):
    conn = get_db_connection()
    cursor = conn.cursor()

    try:
        cursor.execute(
            "DELETE FROM students WHERE id=%s",
            (id,)
        )

        conn.commit()

        if cursor.rowcount == 0:
            return jsonify({
                "message": "Student not found!"
            }), 404

        return jsonify({
            "message": "Student deleted successfully!"
        })

    finally:
        cursor.close()
        conn.close()
