
from services.llm_service import analyze_news

sample_news = """
The government has announced a new public
transport development project in India.
The project details are being discussed.
"""

try:
    result = analyze_news(sample_news)

    print("\n========== TRUTHCHECK AI RESULT ==========")

    print("Prediction:", result["prediction"])

    print("Confidence:", result["confidence"], "%")

    print("Explanation:", result["explanation"])

    print("Warning Signs:", result["warning_signs"])

    print("Suggestions:", result["suggestions"])

except Exception as e:
    print("Error:", e)
