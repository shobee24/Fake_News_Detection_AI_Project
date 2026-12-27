
import re
import requests

from config import config


FACTCHECK_API_URL = (
    "https://factchecktools.googleapis.com/v1alpha1/claims:search"
)

REQUEST_TIMEOUT = 20
MAX_SEARCH_QUERIES = 5
MAX_RESULTS_PER_QUERY = 10


def extract_search_queries(news_text, max_queries=MAX_SEARCH_QUERIES):
    """
    Extract short search queries from news content.

    This is a simple sentence-based extraction method.
    It does not independently determine whether a claim is true.
    """

    if not news_text or not news_text.strip():
        return []

    # Normalize whitespace
    text = re.sub(r"\s+", " ", news_text.strip())

    # Split into sentences
    sentences = re.split(r"(?<=[.!?])\s+", text)

    queries = []

    for sentence in sentences:

        sentence = sentence.strip()

        # Ignore very short sentences
        if len(sentence) < 35:
            continue

        # Keep query within a reasonable length
        query = sentence[:250]

        if query not in queries:
            queries.append(query)

        if len(queries) >= max_queries:
            break

    # Fallback if sentence splitting produces no useful query
    if not queries:
        queries.append(text[:250])

    return queries


def search_single_claim(query, language_code="en"):
    """
    Search Google Fact Check API for one claim.
    """

    api_key = config.GOOGLE_FACTCHECK_API_KEY

    params = {
        "query": query,
        "languageCode": language_code,
        "pageSize": MAX_RESULTS_PER_QUERY,
        "key": api_key
    }

    response = requests.get(
        FACTCHECK_API_URL,
        params=params,
        timeout=REQUEST_TIMEOUT
    )

    response.raise_for_status()

    data = response.json()

    results = []

    for claim in data.get("claims", []):

        claim_text = claim.get("text", "")

        for review in claim.get("claimReview", []):

            publisher = review.get("publisher") or {}

            results.append({
                "claim": claim_text,
                "publisher": publisher.get(
                    "name",
                    "Unknown publisher"
                ),
                "title": review.get("title", ""),
                "url": review.get("url", ""),
                "rating": review.get(
                    "textualRating",
                    "Not specified"
                ),
                "review_date": review.get("reviewDate", ""),
                "matched_query": query
            })

    return results


def search_fact_checks(news_text, language_code="en"):
    """
    Search Google's published fact-check reviews
    using multiple relevant sentences from news content.

    Returns matching reviews and search status.

    No matching review does not mean the news is fake.
    """

    api_key = config.GOOGLE_FACTCHECK_API_KEY

    if not api_key:
        return {
            "success": False,
            "message": "Google Fact Check API key is missing.",
            "total": 0,
            "queries": [],
            "results": []
        }

    if not news_text or not news_text.strip():
        return {
            "success": False,
            "message": "News text is empty.",
            "total": 0,
            "queries": [],
            "results": []
        }

    queries = extract_search_queries(news_text)

    all_results = []
    seen_results = set()

    try:

        for query in queries:

            claim_results = search_single_claim(
                query,
                language_code
            )

            for result in claim_results:

                # Avoid duplicate reviews
                unique_key = (
                    result["url"],
                    result["claim"],
                    result["rating"]
                )

                if unique_key not in seen_results:

                    seen_results.add(unique_key)
                    all_results.append(result)

        return {
            "success": True,
            "message": (
                "Fact-check reviews retrieved successfully."
                if all_results
                else "No matching published fact-check reviews found."
            ),
            "total": len(all_results),
            "queries": queries,
            "results": all_results
        }

    except requests.exceptions.Timeout:

        return {
            "success": False,
            "message": "Google Fact Check API request timed out.",
            "total": len(all_results),
            "queries": queries,
            "results": all_results
        }

    except requests.exceptions.HTTPError as error:

        return {
            "success": False,
            "message": (
                f"Google Fact Check API HTTP error: {error}"
            ),
            "total": len(all_results),
            "queries": queries,
            "results": all_results
        }

    except requests.exceptions.RequestException as error:

        return {
            "success": False,
            "message": (
                f"Fact-check API request failed: {error}"
            ),
            "total": len(all_results),
            "queries": queries,
            "results": all_results
        }

    except (ValueError, TypeError) as error:

        return {
            "success": False,
            "message": (
                f"Invalid response received from Google API: {error}"
            ),
            "total": len(all_results),
            "queries": queries,
            "results": all_results
        }
