import re

from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash

from database.db import execute_query, fetch_one


auth_bp = Blueprint("auth", __name__)


# Email validation
def validate_email(email):
    pattern = r"^[\w\.-]+@[\w\.-]+\.\w+$"
    return re.match(pattern, email) is not None


# --------------------------------------------------
# USER SIGNUP API
# --------------------------------------------------

@auth_bp.route("/signup", methods=["POST"])
def signup():

    try:
        data = request.get_json(silent=True) or {}

        name = data.get("name", "").strip()
        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not name or not email or not password:
            return jsonify({
                "success": False,
                "message": "All fields are required."
            }), 400

        if not validate_email(email):
            return jsonify({
                "success": False,
                "message": "Invalid email address."
            }), 400

        if len(password) < 8:
            return jsonify({
                "success": False,
                "message": "Password must contain at least 8 characters."
            }), 400

        existing_user = fetch_one(
            "SELECT id FROM users WHERE email = ?",
            (email,)
        )

        if existing_user:
            return jsonify({
                "success": False,
                "message": "Email already registered."
            }), 409

        hashed_password = generate_password_hash(password)

        user_id = execute_query(
            """
            INSERT INTO users (name, email, password)
            VALUES (?, ?, ?)
            """,
            (name, email, hashed_password)
        )

        return jsonify({
            "success": True,
            "message": "Account created successfully.",
            "user": {
                "id": user_id,
                "name": name,
                "email": email
            }
        }), 201

    except Exception as e:
        print("Signup Error:", str(e))

        return jsonify({
            "success": False,
            "message": "Signup failed."
        }), 500


# --------------------------------------------------
# USER LOGIN API
# --------------------------------------------------

@auth_bp.route("/login", methods=["POST"])
def login():

    try:
        data = request.get_json(silent=True) or {}

        email = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not email or not password:
            return jsonify({
                "success": False,
                "message": "Email and password are required."
            }), 400

        user = fetch_one(
            """
            SELECT id, name, email, password
            FROM users
            WHERE email = ?
            """,
            (email,)
        )

        if not user or not check_password_hash(user["password"], password):
            return jsonify({
                "success": False,
                "message": "Invalid email or password."
            }), 401

        return jsonify({
            "success": True,
            "message": "Login successful.",
            "user": {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"]
            }
        }), 200

    except Exception as e:
        print("Login Error:", str(e))

        return jsonify({
            "success": False,
            "message": "Login failed."
        }), 500


# --------------------------------------------------
# GET USER PROFILE API
# --------------------------------------------------

@auth_bp.route("/profile/<int:user_id>", methods=["GET"])
def get_profile(user_id):

    try:
        user = fetch_one(
            """
            SELECT id, name, email, created_at
            FROM users
            WHERE id = ?
            """,
            (user_id,)
        )

        if not user:
            return jsonify({
                "success": False,
                "message": "User not found."
            }), 404

        return jsonify({
            "success": True,
            "user": dict(user)
        }), 200

    except Exception as e:
        print("Profile Error:", str(e))

        return jsonify({
            "success": False,
            "message": "Unable to retrieve profile."
        }), 500


# --------------------------------------------------
# UPDATE USER PROFILE API
# --------------------------------------------------

@auth_bp.route("/profile/<int:user_id>", methods=["PUT"])
def update_profile(user_id):

    try:
        data = request.get_json(silent=True) or {}

        name = data.get("name", "").strip()
        email = data.get("email", "").strip().lower()

        if not name or not email:
            return jsonify({
                "success": False,
                "message": "Name and email are required."
            }), 400

        if not validate_email(email):
            return jsonify({
                "success": False,
                "message": "Invalid email address."
            }), 400

        user = fetch_one(
            "SELECT id FROM users WHERE id = ?",
            (user_id,)
        )

        if not user:
            return jsonify({
                "success": False,
                "message": "User not found."
            }), 404

        existing_email = fetch_one(
            """
            SELECT id FROM users
            WHERE email = ? AND id != ?
            """,
            (email, user_id)
        )

        if existing_email:
            return jsonify({
                "success": False,
                "message": "This email is already used by another account."
            }), 409

        execute_query(
            """
            UPDATE users
            SET name = ?, email = ?
            WHERE id = ?
            """,
            (name, email, user_id)
        )

        updated_user = fetch_one(
            """
            SELECT id, name, email, created_at
            FROM users
            WHERE id = ?
            """,
            (user_id,)
        )

        return jsonify({
            "success": True,
            "message": "Profile updated successfully.",
            "user": dict(updated_user)
        }), 200

    except Exception as e:
        print("Update Profile Error:", str(e))

        return jsonify({
            "success": False,
            "message": "Unable to update profile."
        }), 500


# --------------------------------------------------
# CHANGE PASSWORD API
# --------------------------------------------------

@auth_bp.route("/change-password/<int:user_id>", methods=["POST"])
def change_password(user_id):

    try:
        data = request.get_json(silent=True) or {}

        current_password = data.get("current_password", "")
        new_password = data.get("new_password", "")
        confirm_password = data.get("confirm_password", "")

        if not current_password or not new_password or not confirm_password:
            return jsonify({
                "success": False,
                "message": "All password fields are required."
            }), 400

        if len(new_password) < 8:
            return jsonify({
                "success": False,
                "message": "New password must contain at least 8 characters."
            }), 400

        if new_password != confirm_password:
            return jsonify({
                "success": False,
                "message": "New password and confirmation do not match."
            }), 400

        user = fetch_one(
            """
            SELECT id, password
            FROM users
            WHERE id = ?
            """,
            (user_id,)
        )

        if not user:
            return jsonify({
                "success": False,
                "message": "User not found."
            }), 404

        if not check_password_hash(user["password"], current_password):
            return jsonify({
                "success": False,
                "message": "Current password is incorrect."
            }), 400

        hashed_password = generate_password_hash(new_password)

        execute_query(
            """
            UPDATE users
            SET password = ?
            WHERE id = ?
            """,
            (hashed_password, user_id)
        )

        return jsonify({
            "success": True,
            "message": "Password changed successfully."
        }), 200

    except Exception as e:
        print("Change Password Error:", str(e))

        return jsonify({
            "success": False,
            "message": "Unable to change password."
        }), 500