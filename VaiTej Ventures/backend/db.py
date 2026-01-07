# backend/db.py
import mysql.connector
from mysql.connector import pooling
from datetime import datetime
from config import MYSQL_CONFIG

# connection pool
connection_pool = pooling.MySQLConnectionPool(
    pool_name="vaitej_pool",
    pool_size=5,
    pool_reset_session=True,
    **MYSQL_CONFIG
)

def get_db():
    """Get a connection from the pool."""
    return connection_pool.get_connection()

def init_db():
    """Create tables if they don't exist."""
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS waitlist (
          id INT AUTO_INCREMENT PRIMARY KEY,
          email VARCHAR(255) NOT NULL,
          role ENUM('founder', 'investor', 'partner', 'other') NOT NULL DEFAULT 'founder',
          created_at DATETIME NOT NULL
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS contact_messages (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) NOT NULL,
          user_type ENUM('founder', 'investor', 'partner', 'other') NOT NULL DEFAULT 'other',
          message TEXT NOT NULL,
          created_at DATETIME NOT NULL
        )
    """)

    conn.commit()
    cursor.close()
    conn.close()

def now_utc():
    return datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
