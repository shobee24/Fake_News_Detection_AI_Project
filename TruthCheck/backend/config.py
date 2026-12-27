import os
from pathlib import Path
from dotenv import load_dotenv


# Get project root directory
BASE_DIR = Path(__file__).resolve().parent.parent

# Load environment variables from root .env
ENV_FILE = BASE_DIR / ".env"
load_dotenv(ENV_FILE)


class Config:

    # Flask Configuration
    SECRET_KEY = os.getenv(
        "SECRET_KEY",
        "truthcheck_secret_key_2026"
    )

    DEBUG = True

    # Groq API Configuration
    GROQ_API_KEY = os.getenv("GROQ_API_KEY")

    GROQ_MODEL = os.getenv(
        "GROQ_MODEL",
        "llama-3.3-70b-versatile"
    )

    # Currents API Configuration
    CURRENTS_API_KEY = os.getenv("CURRENTS_API_KEY")

    # Google Fact Check API Configuration
    GOOGLE_FACTCHECK_API_KEY = os.getenv(
        "GOOGLE_FACTCHECK_API_KEY"
    )

    # SQLite Database Configuration
    DATABASE_DIR = Path(__file__).resolve().parent / "database"

    DATABASE_PATH = DATABASE_DIR / "truthcheck.db"

    # Image Upload Configuration
    UPLOAD_FOLDER = Path(__file__).resolve().parent / "uploads"

    MAX_CONTENT_LENGTH = 10 * 1024 * 1024  # 10 MB

    ALLOWED_EXTENSIONS = {
        "png",
        "jpg",
        "jpeg",
        "webp"
    }

    # Create required directories
    DATABASE_DIR.mkdir(parents=True, exist_ok=True)
    UPLOAD_FOLDER.mkdir(parents=True, exist_ok=True)


# Configuration object
config = Config()