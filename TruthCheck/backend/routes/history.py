
from flask import Blueprint, request, jsonify

from database.db import fetch_all, fetch_one, execute_query


history_bp = Blueprint("history", __name__)


# --------------------------------------------------
# GET ALL USER PREDICTION HISTORY
# --------------------------------------------------

@history_bp.route("/", methods=["GET"])
def get_history():

    try:

        user_id = request.args.get("user_id")

        if not user_id:
            return jsonify({
                "success": False,
                "message": "User ID is required."
            }), 400

        try:
            user_id = int(user_id)
        except ValueError:
            return jsonify({
                "success": False,
                "message": "Invalid user ID."
            }), 400

        history = fetch_all(
            """
            SELECT
                id,
                user_id,
                input_type,
                input_content,
                prediction,
                confidence,
                explanation,
                created_at
            FROM prediction_history
            WHERE user_id = ?
            ORDER BY created_at DESC
            """,
            (user_id,)
        )

        return jsonify({
            "success": True,
            "total": len(history),
            "history": [dict(item) for item in history]
        }), 200

    except Exception as e:

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


# --------------------------------------------------
# GET INDIVIDUAL PREDICTION
# --------------------------------------------------

@history_bp.route("/<int:history_id>", methods=["GET"])
def get_history_details(history_id):

    try:

        user_id = request.args.get("user_id")

        if not user_id:
            return jsonify({
                "success": False,
                "message": "User ID is required."
            }), 400

        try:
            user_id = int(user_id)
        except ValueError:
            return jsonify({
                "success": False,
                "message": "Invalid user ID."
            }), 400

        history = fetch_one(
            """
            SELECT *
            FROM prediction_history
            WHERE id = ? AND user_id = ?
            """,
            (history_id, user_id)
        )

        if not history:
            return jsonify({
                "success": False,
                "message": "Prediction history not found."
            }), 404

        return jsonify({
            "success": True,
            "history": dict(history)
        }), 200

    except Exception as e:

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


# --------------------------------------------------
# DELETE INDIVIDUAL PREDICTION
# --------------------------------------------------

@history_bp.route("/<int:history_id>", methods=["DELETE"])
def delete_history(history_id):

    try:

        user_id = request.args.get("user_id")

        if not user_id:
            return jsonify({
                "success": False,
                "message": "User ID is required."
            }), 400

        try:
            user_id = int(user_id)
        except ValueError:
            return jsonify({
                "success": False,
                "message": "Invalid user ID."
            }), 400

        history = fetch_one(
            """
            SELECT id
            FROM prediction_history
            WHERE id = ? AND user_id = ?
            """,
            (history_id, user_id)
        )

        if not history:
            return jsonify({
                "success": False,
                "message": "Prediction history not found."
            }), 404

        execute_query(
            """
            DELETE FROM prediction_history
            WHERE id = ? AND user_id = ?
            """,
            (history_id, user_id)
        )

        return jsonify({
            "success": True,
            "message": "Prediction deleted successfully."
        }), 200

    except Exception as e:

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


# --------------------------------------------------
# CLEAR ALL USER HISTORY
# --------------------------------------------------

@history_bp.route("/clear", methods=["DELETE"])
def clear_history():

    try:

        data = request.get_json(silent=True) or {}

        user_id = data.get("user_id")

        try:
            user_id = int(user_id)
        except (ValueError, TypeError):
            user_id = None

        if not user_id or user_id <= 0:
            return jsonify({
                "success": False,
                "message": "Valid user ID is required."
            }), 400

        execute_query(
            """
            DELETE FROM prediction_history
            WHERE user_id = ?
            """,
            (user_id,)
        )

        return jsonify({
            "success": True,
            "message": "All prediction history cleared successfully."
        }), 200

    except Exception as e:

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500
