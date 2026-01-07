# backend/config.py
# 🚨 CRITICAL FIX: REPLACE 'localhost' WITH YOUR AWS RDS ENDPOINT 🚨
MYSQL_CONFIG = {
    "host": "vaitej-db.ct4es2c28e73.ap-northeast-1.rds.amazonaws.com", 
    "user": "vaitej_user", 
    "password": "PASSWORD", # Use your actual vaitej_user password
    "database": "vaitej_ventures",
    "port": 3306,
}

API_PORT = 5000
API_DEBUG = False

API_PORT = 5000
API_DEBUG = False
