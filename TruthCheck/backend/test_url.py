
from services.url_extractor import extract_news_from_url

url = input("Enter News Article URL: ")

try:
    result = extract_news_from_url(url)

    print("\n========== EXTRACTED NEWS ==========")

    print("\nTitle:")
    print(result["title"])

    print("\nDescription:")
    print(result["description"])

    print("\nArticle Content:")
    print(result["content"])

except Exception as e:
    print("Error:", e)
