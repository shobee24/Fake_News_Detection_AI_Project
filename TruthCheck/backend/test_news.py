
from services.news_service import get_latest_news

try:

    news = get_latest_news()

    print("\n========== LATEST NEWS ==========")

    print("Total Articles:", len(news))

    for index, article in enumerate(news[:5], start=1):

        print(f"\nArticle {index}")
        print("Title:", article["title"])
        print("Description:", article["description"])
        print("URL:", article["url"])
        print("Published:", article["published"])

except Exception as e:

    print("Error:", e)
