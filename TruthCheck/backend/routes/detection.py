
import os
import uuid
from pathlib import Path

from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename

from services.llm_service import analyze_news
from services.url_extractor import extract_news_from_url
from services.image_ocr import extract_text_from_image

from database.db import execute_query, fetch_one


detection_bp = Blueprint("detection", __name__)


# =====================================
# CONFIGURATION
# =====================================

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp"}

MAX_TEXT_LENGTH = 50000


# =====================================
# HELPER FUNCTIONS
# =====================================

def allowed_file(filename):
    """Check whether the uploaded image has an allowed extension."""

    return (
        bool(filename)
        and "." in filename
        and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
    )


def get_user_id(data=None):
    """
    Get and validate the user ID.

    Current implementation uses the existing frontend user_id.
    Replace this with JWT identity verification before production.
    """

    user_id = None

    if request.is_json:
        data = data or request.get_json(silent=True) or {}
        user_id = data.get("user_id")

    else:
        user_id = request.form.get("user_id")

    try:
        user_id = int(user_id)
    except (ValueError, TypeError):
        return None

    if user_id <= 0:
        return None

    # Verify that the user exists
    user = fetch_one(
        "SELECT id FROM users WHERE id = ?",
        (user_id,)
    )

    if not user:
        return None

    return user_id


def save_prediction(user_id, input_type, input_content, result):
    """
    Save the detection result in SQLite.
    """

    return execute_query(
        """
        INSERT INTO prediction_history
        (
            user_id,
            input_type,
            input_content,
            prediction,
            confidence,
            explanation
        )
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            user_id,
            input_type,
            input_content,
            result.get("prediction", "UNVERIFIED"),
            str(result.get("confidence", 0)),
            result.get("explanation", "")
        )
    )


def validate_news_text(news_text):
    """Validate submitted news content."""

    if not isinstance(news_text, str) or not news_text.strip():
        return False

    if len(news_text.strip()) < 40:
        return False

    if len(news_text) > MAX_TEXT_LENGTH:
        return False

    return True


def error_response(message, status_code=400):
    """Return a consistent error response."""

    return jsonify({
        "success": False,
        "message": message
    }), status_code


# =====================================
# 1. TEXT-BASED NEWS DETECTION
# =====================================

@detection_bp.route("/text", methods=["POST"])
def text_detection():

    try:

        data = request.get_json(silent=True) or {}

        news_text = data.get("text", "")

        if not validate_news_text(news_text):

            return error_response(
                "Please enter valid news content containing at least 40 characters.",
                400
            )

        user_id = get_user_id(data)

        if not user_id:

            return error_response(
                "Valid registered user ID is required.",
                401
            )

        # Analyze news
        result = analyze_news(news_text.strip())

        # Save result
        history_id = save_prediction(
            user_id,
            "TEXT",
            news_text.strip(),
            result
        )

        result["history_id"] = history_id

        return jsonify({
            "success": True,
            "message": "Text analysis completed successfully.",
            "data": result
        }), 200

    except Exception:
        current_app.logger.exception("Text detection error")

        return error_response(
            "Unable to analyze the submitted news. Please try again.",
            500
        )


# =====================================
# 2. URL-BASED NEWS DETECTION
# =====================================

@detection_bp.route("/url", methods=["POST"])
def url_detection():

    try:

        data = request.get_json(silent=True) or {}

        news_url = data.get("url", "")

        if not isinstance(news_url, str) or not news_url.strip():

            return error_response(
                "Please enter a news article URL.",
                400
            )

        user_id = get_user_id(data)

        if not user_id:

            return error_response(
                "Valid registered user ID is required.",
                401
            )

        # Extract article content
        extracted_data = extract_news_from_url(
            news_url.strip()
        )

        article_content = extracted_data.get("content", "")

        if not article_content or len(article_content.strip()) < 100:

            return error_response(
                "Unable to extract sufficient news article content.",
                422
            )

        # Include available article metadata
        news_content = f"""
Article Title: {extracted_data.get('title', '')}

Publisher: {extracted_data.get('publisher', '')}

Published Date: {extracted_data.get('published_date', '')}

Article Description: {extracted_data.get('description', '')}

Article URL: {extracted_data.get('url', '')}

Article Content:
{article_content}
"""

        # Analyze extracted article
        result = analyze_news(news_content)

        # Add article information to result
        result["article_title"] = extracted_data.get("title", "")
        result["article_url"] = extracted_data.get("url", "")
        result["publisher"] = extracted_data.get("publisher", "")
        result["published_date"] = extracted_data.get("published_date", "")

        # Save prediction
        history_id = save_prediction(
            user_id,
            "URL",
            extracted_data.get("url", news_url),
            result
        )

        result["history_id"] = history_id

        return jsonify({
            "success": True,
            "message": "URL analysis completed successfully.",
            "extracted_data": extracted_data,
            "data": result
        }), 200

    except ValueError as error:

        return error_response(str(error), 400)

    except Exception:
        current_app.logger.exception("URL detection error")

        return error_response(
            "Unable to analyze this news URL. Please try another article.",
            500
        )


# =====================================
# 3. IMAGE-BASED NEWS DETECTION
# =====================================

@detection_bp.route("/image", methods=["POST"])
def image_detection():

    image_path = None

    try:

        user_id = get_user_id()

        if not user_id:

            return error_response(
                "Valid registered user ID is required.",
                401
            )

        # Check uploaded file
        if "image" not in request.files:

            return error_response(
                "Please upload a news image.",
                400
            )

        image = request.files["image"]

        if not image.filename:

            return error_response(
                "No image selected.",
                400
            )

        if not allowed_file(image.filename):

            return error_response(
                "Only PNG, JPG, JPEG and WEBP images are allowed.",
                400
            )

        # Generate a unique filename
        filename = secure_filename(image.filename)

        unique_filename = (
            f"{uuid.uuid4().hex}_{filename}"
        )

        upload_folder = Path(
            current_app.config["UPLOAD_FOLDER"]
        )

        upload_folder.mkdir(
            parents=True,
            exist_ok=True
        )

        image_path = upload_folder / unique_filename

        # Save temporary image
        image.save(image_path)

        # Extract text using OCR
        extracted_text = extract_text_from_image(
            str(image_path)
        )

        if not extracted_text or len(extracted_text.strip()) < 40:

            return error_response(
                "Unable to extract sufficient readable news text from this image.",
                422
            )

        # Analyze extracted news
        result = analyze_news(extracted_text.strip())

        # Save prediction
        history_id = save_prediction(
            user_id,
            "IMAGE",
            extracted_text.strip(),
            result
        )

        result["history_id"] = history_id

        return jsonify({
            "success": True,
            "message": "Image analysis completed successfully.",
            "extracted_text": extracted_text,
            "data": result
        }), 200

    except Exception:
        current_app.logger.exception("Image detection error")

        return error_response(
            "Unable to analyze the uploaded image. Please try again.",
            500
        )

    finally:

        # Delete temporary uploaded image
        if image_path and image_path.exists():

            try:
                os.remove(image_path)

            except OSError:
                current_app.logger.exception(
                    "Unable to remove temporary image"
                )
