
import requests

from config import config


BASE_URL = "https://api.currentsapi.services/v1"


def get_latest_news(country="IN", language="en", page_size=20):
    """
    Fetch the latest news articles from Currents API.
    """

    if not config.CURRENTS_API_KEY:
        raise ValueError("CURRENTS_API_KEY is missing in .env")

    url = f"{BASE_URL}/latest-news"

    headers = {
        "Authorization": config.CURRENTS_API_KEY
    }

    params = {
        "country": country,
        "language": language,
        "page_size": page_size,
        "page_number": 1
    }

    try:
        response = requests.get(
            url,
            headers=headers,
            params=params,
            timeout=20
        )

        response.raise_for_status()

        data = response.json()

        if data.get("status") != "ok":
            raise RuntimeError(
                data.get("message", "Unable to fetch latest news.")
            )

        articles = data.get("news", [])

        news_list = []

        for article in articles:

            news_list.append({
                "id": article.get("id"),
                "title": article.get("title", ""),
                "description": article.get("description", ""),
                "url": article.get("url", ""),
                "author": article.get("author", "Unknown"),
                "image": article.get("image", ""),
                "category": article.get("category", []),
                "published": article.get("published", ""),
                "language": article.get("language", language)
            })

        return news_list

    except requests.exceptions.Timeout:
        raise RuntimeError("Currents API request timed out.")

    except requests.exceptions.HTTPError as e:
        raise RuntimeError(f"Currents API HTTP error: {e}")

    except requests.exceptions.RequestException as e:
        raise RuntimeError(f"Unable to connect to Currents API: {e}")


def search_news(keyword, language="en", page_size=10):
    """
    Search news articles using a keyword.
    """

    if not config.CURRENTS_API_KEY:
        raise ValueError("CURRENTS_API_KEY is missing in .env")

    if not keyword or not keyword.strip():
        raise ValueError("Please provide a search keyword.")

    url = f"{BASE_URL}/search"

    headers = {
        "Authorization": config.CURRENTS_API_KEY
    }

    params = {
        "keywords": keyword.strip(),
        "language": language,
        "page_number": 1,
        "page_size": page_size
    }

    try:
        response = requests.get(
            url,
            headers=headers,
            params=params,
            timeout=20
        )

        response.raise_for_status()

        data = response.json()

        if data.get("status") != "ok":
            raise RuntimeError(
                data.get("message", "News search failed.")
            )

        news_list = []

        for article in data.get("news", []):

            news_list.append({
                "id": article.get("id"),
                "title": article.get("title", ""),
                "description": article.get("description", ""),
                "url": article.get("url", ""),
                "author": article.get("author", "Unknown"),
                "image": article.get("image", ""),
                "category": article.get("category", []),
                "published": article.get("published", ""),
                "language": article.get("language", language)
            })

        return news_list

    except requests.exceptions.Timeout:
        raise RuntimeError("News search request timed out.")

    except requests.exceptions.HTTPError as e:
        raise RuntimeError(f"Currents API HTTP error: {e}")

    except requests.exceptions.RequestException as e:
        raise RuntimeError(f"News search failed: {e}")
