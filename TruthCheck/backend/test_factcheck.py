
from services.factcheck_service import search_fact_checks

news = """
India has announced a new major railway project.
The government has approved a new railway development initiative.
"""

result = search_fact_checks(news)

print("\n========== FACT CHECK TEST ==========")
print("Success:", result.get("success"))
print("Message:", result.get("message"))
print("Total Results:", result.get("total", 0))

for item in result.get("results", []):
    print("\nClaim:", item.get("claim"))
    print("Publisher:", item.get("publisher"))
    print("Rating:", item.get("rating"))
    print("Review URL:", item.get("url"))

print("\n====================================")
