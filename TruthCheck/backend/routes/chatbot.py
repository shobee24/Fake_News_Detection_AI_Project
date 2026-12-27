
from flask import Blueprint, request, jsonify
from groq import Groq

from config import config

chatbot_bp = Blueprint("chatbot", __name__)

# Initialize Groq client
client = Groq(api_key=config.GROQ_API_KEY)


@chatbot_bp.route("/chat", methods=["POST"])
def chatbot():

    try:
        data = request.get_json(silent=True) or {}

        message = data.get("message", "").strip()
        conversation_history = data.get("history", [])

        # Validate message
        if not message:
            return jsonify({
                "success": False,
                "message": "Please enter a message."
            }), 400

        if len(message) > 5000:
            return jsonify({
                "success": False,
                "message": "Message cannot exceed 5000 characters."
            }), 400

        # System instructions
        system_message = """
You are TruthCheck AI, an intelligent news verification assistant.

Your responsibilities:
1. Explain fake news and misinformation.
2. Help users understand news verification.
3. Identify suspicious claims and misleading headlines.
4. Explain concepts using simple English.
5. Suggest reliable fact-checking methods.

Response formatting rules:
1. Use proper Markdown formatting.
2. Use **bold text** for important headings and keywords.
3. Use numbered lists for step-by-step explanations.
4. Use bullet points for simple lists.
5. Keep paragraphs short and readable.
6. Use headings (##) when explaining multiple sections.
7. Use tables only when they make information easier to understand.
8. Never put unnecessary backslashes before Markdown symbols.
9. Do not return Markdown inside a code block unless the user asks for code.
10. Avoid excessively long responses.

Accuracy rules:
- Do not invent facts or sources.
- Do not claim to verify live news without an actual source.
- Clearly explain uncertainty.
- Do not classify every suspicious article as fake.
"""

        messages = [
            {
                "role": "system",
                "content": system_message
            }
        ]

        # Add previous messages, excluding the latest user message.
        if isinstance(conversation_history, list):

            previous_messages = conversation_history[:-1]

            for item in previous_messages[-10:]:

                if not isinstance(item, dict):
                    continue

                role = item.get("role")
                content = item.get("content")

                if role in ["user", "assistant"] and isinstance(content, str):

                    if content.strip():
                        messages.append({
                            "role": role,
                            "content": content[:5000]
                        })

        # Add current user message only once.
        messages.append({
            "role": "user",
            "content": message
        })

        # Groq API request
        response = client.chat.completions.create(
            model=config.GROQ_MODEL,
            messages=messages,
            temperature=0.3,
            max_tokens=1200
        )

        bot_reply = response.choices[0].message.content

        if not bot_reply:
            raise Exception("AI returned an empty response.")

        return jsonify({
            "success": True,
            "reply": bot_reply.strip()
        }), 200

    except Exception as e:

        print("CHATBOT BACKEND ERROR:", str(e))

        return jsonify({
            "success": False,
            "message": "Unable to generate a chatbot response. Please try again."
        }), 500
