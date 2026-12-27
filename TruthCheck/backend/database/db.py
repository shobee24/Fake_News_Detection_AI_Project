import sqlite3
from pathlib import Path
from config import config


# Database path
DATABASE_PATH = config.DATABASE_PATH


def get_db_connection():
    """
    Create and return a SQLite database connection.
    """

    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row

    return connection


def initialize_database():
    """
    Create all required database tables.
    """

    connection = get_db_connection()
    cursor = connection.cursor()

    # Users Table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Prediction History Table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS prediction_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            input_type TEXT NOT NULL,
            input_content TEXT NOT NULL,
            prediction TEXT NOT NULL,
            confidence TEXT,
            explanation TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (user_id)
            REFERENCES users(id)
            ON DELETE CASCADE
        )
    """)

    connection.commit()
    connection.close()

    print("TruthCheck database initialized successfully!")


def execute_query(query, parameters=()):
    """
    Execute INSERT, UPDATE and DELETE queries.
    """

    connection = get_db_connection()

    try:
        cursor = connection.cursor()
        cursor.execute(query, parameters)
        connection.commit()

        return cursor.lastrowid

    finally:
        connection.close()


def fetch_one(query, parameters=()):
    """
    Fetch a single database record.
    """

    connection = get_db_connection()

    try:
        cursor = connection.cursor()
        cursor.execute(query, parameters)

        return cursor.fetchone()

    finally:
        connection.close()


def fetch_all(query, parameters=()):
    """
    Fetch multiple database records.
    """

    connection = get_db_connection()

    try:
        cursor = connection.cursor()
        cursor.execute(query, parameters)

        return cursor.fetchall()

    finally:
        connection.close()