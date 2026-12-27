
import json
from groq import Groq

from config import config
from services.factcheck_service import search_fact_checks


# Initialize Groq client
if not config.GROQ_API_KEY:
    raise ValueError("GROQ_API_KEY is missing in the .env file")

client = Groq(api_key=config.GROQ_API_KEY)


def analyze_news(news_text):
    """
    Analyze news using Groq AI and available Google Fact Check reviews.

    Returns:
        prediction: REAL / FAKE / UNVERIFIED
        confidence: 0-100
        explanation: Detailed explanation
        warning_signs: List of warning signs
        suggestions: Verification suggestions
        fact_check_results: External fact-check reviews
    """

    if not news_text or not news_text.strip():
        raise ValueError("News content cannot be empty.")

    if len(news_text.strip()) < 40:
        return {
            "prediction": "UNVERIFIED",
            "confidence": 0,
            "explanation": (
                "The submitted content is too short to determine "
                "whether the news is real or fake."
            ),
            "warning_signs": [
                "Insufficient news context",
                "No supporting evidence provided"
            ],
            "suggestions": [
                "Submit the complete news article.",
                "Check the original publisher and supporting sources."
            ],
            "fact_check_results": []
        }

    # Step 1: Search Google Fact Check reviews
    fact_check_data = search_fact_checks(news_text)

    fact_check_results = (
        fact_check_data.get("results", [])
        if fact_check_data.get("success")
        else []
    )

    # Limit evidence sent to Groq
    evidence_for_ai = fact_check_results[:10]

    # Step 2: Prepare evidence
    if evidence_for_ai:
        evidence_text = json.dumps(
            evidence_for_ai,
            ensure_ascii=False,
            indent=2
        )
    else:
        evidence_text = (
            "No matching Google Fact Check reviews were found. "
            "This does NOT mean the news is fake."
        )

    # Step 3: AI analysis prompt
    prompt = f"""
You are TruthCheck, a careful AI-powered news analysis assistant.

Analyze the submitted news using the available Google Fact Check
reviews and your existing knowledge.

NEWS CONTENT:
{news_text}

GOOGLE FACT CHECK EVIDENCE:
{evidence_text}

CLASSIFICATION RULES:

1. REAL:
Use REAL only when reliable evidence supports the central claim.

2. FAKE:
Use FAKE only when reliable evidence clearly contradicts the
central claim or establishes that it is false.

3. UNVERIFIED:
Use UNVERIFIED when evidence is insufficient, ambiguous,
outdated, or does not match the submitted claim.

GOOGLE FACT CHECK EVIDENCE RULES:

- Compare the actual claim, not just similar keywords.
- Check whether the reviewed claim matches the submitted news.
- Consider the publisher, review title, rating and review date.
- A review about a different claim must not be used as evidence.
- Do not assume every Google review is correct.
- Different publishers may reach different conclusions.
- Explain disagreements or limitations.
- Do not blindly copy a fact-check rating into the final prediction.
- No matching review does NOT mean the news is fake.
- Never invent sources, facts, ratings or verification results.
- If the available evidence does not establish the claim, use
  UNVERIFIED.

ADDITIONAL RULES:

- Analyze factual claims, not writing style alone.
- Sensational wording is not proof of fake news.
- Be cautious with breaking news and recent events.
- Confidence represents assessment confidence, not a statistically
  validated probability.
- Explain the evidence and its limitations.

CONFIDENCE GUIDANCE:

- 90-100: Strong, directly relevant evidence.
- 70-89: Reasonably strong evidence.
- 40-69: Limited or mixed evidence.
- 0-39: Insufficient information.

Return ONLY valid JSON in this structure:

{{
    "prediction": "REAL / FAKE / UNVERIFIED",
    "confidence": 0,
    "explanation": "Explain the result and evidence.",
    "warning_signs": [],
    "suggestions": []
}}
"""

    try:
        response = client.chat.completions.create(
            model=config.GROQ_MODEL,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are TruthCheck, a cautious news analysis "
                        "assistant. Evaluate evidence carefully. "
                        "Never invent facts or sources. Return valid JSON."
                    )
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.1,
            max_tokens=1500,
            response_format={"type": "json_object"}
        )

        result_text = response.choices[0].message.content
        result = json.loads(result_text)

        prediction = str(
            result.get("prediction", "UNVERIFIED")
        ).upper().strip()

        if prediction not in ["REAL", "FAKE", "UNVERIFIED"]:
            prediction = "UNVERIFIED"

        try:
            confidence = float(result.get("confidence", 0))
        except (ValueError, TypeError):
            confidence = 0

        confidence = max(0, min(100, confidence))

        warning_signs = result.get("warning_signs", [])
        suggestions = result.get("suggestions", [])

        if not isinstance(warning_signs, list):
            warning_signs = []

        if not isinstance(suggestions, list):
            suggestions = []

        return {
            "prediction": prediction,
            "confidence": confidence,
            "explanation": result.get(
                "explanation",
                "No explanation available."
            ),
            "warning_signs": warning_signs,
            "suggestions": suggestions,
            "fact_check_results": fact_check_results,
            "fact_check_status": fact_check_data.get(
                "message",
                "Fact-check service unavailable."
            )
        }

    except json.JSONDecodeError:
        raise RuntimeError(
            "Groq returned an invalid JSON response."
        )

    except Exception as e:
        raise RuntimeError(
            f"AI news analysis failed: {str(e)}"
        )
