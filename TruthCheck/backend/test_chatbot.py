
from app import app

client = app.test_client()

data = {
    "message": "How can I identify fake news?"
}

response = client.post(
    "/api/chatbot/chat",
    json=data
)

print("Status Code:", response.status_code)

print("\nChatbot Response:")

print(response.get_json())
