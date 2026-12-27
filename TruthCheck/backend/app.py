from flask import Flask, jsonify
from flask_cors import CORS

from config import config
from database.db import initialize_database

# Import route modules
from routes.auth import auth_bp
from routes.detection import detection_bp
from routes.chatbot import chatbot_bp
from routes.trending import trending_bp
from routes.history import history_bp


def create_app():

    app = Flask(__name__)

    # Application configuration
    app.config["SECRET_KEY"] = config.SECRET_KEY
    app.config["MAX_CONTENT_LENGTH"] = config.MAX_CONTENT_LENGTH
    app.config["UPLOAD_FOLDER"] = str(config.UPLOAD_FOLDER)

    # Enable CORS
    CORS(app)

    # Initialize SQLite database
    initialize_database()

    # Register Blueprints
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(detection_bp, url_prefix="/api/detection")
    app.register_blueprint(chatbot_bp, url_prefix="/api/chatbot")
    app.register_blueprint(trending_bp, url_prefix="/api/trending")
    app.register_blueprint(history_bp, url_prefix="/api/history")

    # Home route
    @app.route("/")
    def home():
        return jsonify({
            "success": True,
            "message": "Welcome to TruthCheck API",
            "status": "Backend is running"
        })

    # Health check route
    @app.route("/api/health")
    def health():
        return jsonify({
            "success": True,
            "message": "TruthCheck backend is healthy"
        })

    # Handle 404 errors
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({
            "success": False,
            "message": "API endpoint not found"
        }), 404

    # Handle server errors
    @app.errorhandler(500)
    def server_error(error):
        return jsonify({
            "success": False,
            "message": "Internal server error"
        }), 500

    return app


# Create Flask application
app = create_app()


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )