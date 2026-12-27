
import socket
import ipaddress
import requests
import re

from bs4 import BeautifulSoup
from urllib.parse import urlparse, urljoin


# =====================================
# CONFIGURATION
# =====================================

MAX_CONTENT_SIZE = 5 * 1024 * 1024  # 5 MB
MAX_REDIRECTS = 5
REQUEST_TIMEOUT = 25

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/120.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml",
    "Accept-Language": "en-US,en;q=0.9"
}


# =====================================
# URL VALIDATION
# =====================================

def validate_url(url):
    """
    Validate URL and reject private or unsafe IP addresses.
    """

    try:
        if not isinstance(url, str) or not url.strip():
            return False

        parsed = urlparse(url.strip())

        if parsed.scheme not in ("http", "https"):
            return False

        if not parsed.hostname:
            return False

        if parsed.username or parsed.password:
            return False

        hostname = parsed.hostname

        # Resolve hostname
        addresses = socket.getaddrinfo(
            hostname,
            parsed.port or (
                443 if parsed.scheme == "https" else 80
            ),
            type=socket.SOCK_STREAM
        )

        if not addresses:
            return False

        # Check all resolved IP addresses
        for address in addresses:

            ip = ipaddress.ip_address(address[4][0])

            if not ip.is_global:
                return False

        return True

    except (ValueError, OSError, socket.gaierror):
        return False


# =====================================
# FETCH WEBPAGE
# =====================================

def fetch_page(url):
    """
    Fetch HTML while validating every redirect destination.
    """

    current_url = url

    session = requests.Session()

    # Avoid unexpected proxy configuration
    session.trust_env = False

    try:

        for redirect_count in range(MAX_REDIRECTS + 1):

            # Validate initial and redirected URLs
            if not validate_url(current_url):
                raise ValueError(
                    "Invalid or unsafe URL or redirect destination."
                )

            response = session.get(
                current_url,
                headers=HEADERS,
                timeout=REQUEST_TIMEOUT,
                allow_redirects=False,
                stream=True
            )

            # Handle redirects manually
            if response.is_redirect or response.is_permanent_redirect:

                location = response.headers.get("Location")
                response.close()

                if not location:
                    raise ValueError(
                        "Invalid website redirect."
                    )

                if redirect_count == MAX_REDIRECTS:
                    raise ValueError(
                        "Too many website redirects."
                    )

                current_url = urljoin(current_url, location)
                continue

            response.raise_for_status()

            # Validate content type
            content_type = response.headers.get(
                "Content-Type", ""
            ).lower()

            if not (
                "text/html" in content_type
                or "application/xhtml+xml" in content_type
            ):
                response.close()

                raise ValueError(
                    "The provided URL does not contain an HTML article."
                )

            # Check declared content size
            content_length = response.headers.get("Content-Length")

            if content_length:
                try:
                    if int(content_length) > MAX_CONTENT_SIZE:
                        raise ValueError(
                            "The webpage exceeds the 5 MB limit."
                        )
                except (TypeError, ValueError) as error:
                    if "5 MB" in str(error):
                        raise

            # Download content with size limit
            chunks = []
            total_size = 0

            try:

                for chunk in response.iter_content(
                    chunk_size=8192
                ):

                    if not chunk:
                        continue

                    total_size += len(chunk)

                    if total_size > MAX_CONTENT_SIZE:
                        raise ValueError(
                            "The webpage exceeds the 5 MB limit."
                        )

                    chunks.append(chunk)

            finally:
                response.close()

            html = b"".join(chunks).decode(
                response.encoding or "utf-8",
                errors="replace"
            )

            return current_url, html

        raise ValueError(
            "Unable to access the webpage."
        )

    finally:
        session.close()


# =====================================
# META DATA EXTRACTION
# =====================================

def extract_meta_content(
    soup,
    name=None,
    property_name=None
):
    """
    Extract metadata from HTML.
    """

    if name:

        element = soup.find(
            "meta",
            attrs={"name": name}
        )

    else:

        element = soup.find(
            "meta",
            attrs={"property": property_name}
        )

    if element:
        return element.get("content", "").strip()

    return ""


# =====================================
# NEWS EXTRACTION
# =====================================

def extract_news_from_url(url):
    """
    Extract title, description, publisher,
    publication date and article content.
    """

    if not validate_url(url):
        raise ValueError(
            "Invalid or unsafe URL. "
            "Please enter a valid public website URL."
        )

    try:

        final_url, html = fetch_page(url)

    except requests.exceptions.Timeout:

        raise Exception(
            "Website request timed out. Please try again."
        )

    except requests.exceptions.RequestException as error:

        raise Exception(
            f"Website HTTP error: {str(error)}"
        )

    soup = BeautifulSoup(
        html,
        "html.parser"
    )

    # ---------------------------------
    # Extract title
    # ---------------------------------

    title = ""

    if soup.title:
        title = soup.title.get_text(
            " ",
            strip=True
        )

    if not title:

        title_tag = soup.find("h1")

        if title_tag:
            title = title_tag.get_text(
                " ",
                strip=True
            )

    # ---------------------------------
    # Extract description
    # ---------------------------------

    description = extract_meta_content(
        soup,
        name="description"
    )

    if not description:

        description = extract_meta_content(
            soup,
            property_name="og:description"
        )

    # ---------------------------------
    # Extract published date
    # ---------------------------------

    published_date = extract_meta_content(
        soup,
        property_name="article:published_time"
    )

    if not published_date:

        published_date = extract_meta_content(
            soup,
            name="date"
        )

    # ---------------------------------
    # Extract publisher
    # ---------------------------------

    publisher = extract_meta_content(
        soup,
        property_name="og:site_name"
    )

    # ---------------------------------
    # Remove unnecessary elements
    # ---------------------------------

    for element in soup([
        "script",
        "style",
        "nav",
        "footer",
        "header",
        "aside",
        "form",
        "noscript",
        "iframe",
        "svg"
    ]):

        element.decompose()

    # ---------------------------------
    # Locate article content
    # ---------------------------------

    article = soup.find("article")

    if not article:
        article = soup.find("main")

    if not article:
        article = soup

    # ---------------------------------
    # Extract paragraphs and headings
    # ---------------------------------

    content_parts = []

    for element in article.find_all(
        ["p", "h2", "h3"]
    ):

        text = element.get_text(
            " ",
            strip=True
        )

        if len(text) >= 40:
            content_parts.append(text)

    # Remove duplicate content
    unique_parts = list(
        dict.fromkeys(content_parts)
    )

    content = "\n".join(unique_parts)

    # ---------------------------------
    # Validate article content
    # ---------------------------------

    if len(content.strip()) < 100:

        raise Exception(
            "Unable to extract sufficient article content. "
            "The website may block automated extraction "
            "or require JavaScript."
        )

    # ---------------------------------
    # Combine extracted information
    # ---------------------------------

    extracted_content = f"""
Title: {title}

Publisher: {publisher}

Published Date: {published_date}

Description: {description}

Article Content:
{content}
"""

    return {
        "url": final_url,
        "title": title,
        "description": description,
        "publisher": publisher,
        "published_date": published_date,
        "content": extracted_content.strip(),
        "extracted_text_length": len(content),
        "extraction_status": "success"
    }
