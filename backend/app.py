
from flask import Flask, jsonify
from flask_cors import CORS

from db import get_db_connection
from routes.student_routes import student_bp
from routes.auth_routes import auth_bp

app = Flask(__name__)

CORS(app)

# Register student routes
app.register_blueprint(student_bp)
app.register_blueprint(auth_bp)

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Student Management API is running!"
    })


@app.route("/test-db", methods=["GET"])
def test_db():
    try:
        connection = get_db_connection()
        connection.close()

        return jsonify({
            "message": "MySQL Connected Successfully!"
        })

    except Exception as e:
        return jsonify({
            "error": str(e)
        }), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
