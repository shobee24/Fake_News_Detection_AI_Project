
from app import app

client = app.test_client()

# Test Signup
signup_data = {
    "name": "Test User",
    "email": "testuser@example.com",
    "password": "Test@12345"
}

response = client.post(
    "/api/auth/signup",
    json=signup_data
)

print("SIGNUP:", response.status_code)
print(response.get_json())


# Test Login
login_data = {
    "email": "testuser@example.com",
    "password": "Test@12345"
}

response = client.post(
    "/api/auth/login",
    json=login_data
)

print("\nLOGIN:", response.status_code)
print(response.get_json())
