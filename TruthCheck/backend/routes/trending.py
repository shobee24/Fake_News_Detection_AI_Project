
from flask import Blueprint, request, jsonify

from services.news_service import get_latest_news, search_news


# Create Blueprint
trending_bp = Blueprint("trending", __name__)


# Get Latest Trending News
@trending_bp.route("/", methods=["GET"])
def latest_news():

    try:

        news = get_latest_news()

        return jsonify({
            "success": True,
            "message": "Latest news fetched successfully.",
            "total": len(news),
            "news": news
        }), 200

    except Exception as e:

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500


# Search Trending News
@trending_bp.route("/search", methods=["GET"])
def search_trending_news():

    try:

        keyword = request.args.get("keyword", "").strip()

        if not keyword:

            return jsonify({
                "success": False,
                "message": "Please provide a search keyword."
            }), 400

        news = search_news(keyword)

        return jsonify({
            "success": True,
            "message": "News search completed.",
            "total": len(news),
            "news": news
        }), 200

    except Exception as e:

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500
