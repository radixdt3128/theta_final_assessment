import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
import os
import re
from dotenv import load_dotenv

load_dotenv()

def create_database():
    database_url = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost/vendors_db")
    
    # Simple regex to parse the URL
    # format: postgresql://user:password@host/dbname
    match = re.match(r"postgresql://([^:]+):([^@]+)@([^/]+)/(.+)", database_url)
    
    if not match:
        print(f"Could not parse DATABASE_URL: {database_url}")
        return

    user, password, host, target_db = match.groups()
    
    # Connect to default 'postgres' database
    print(f"Connecting to 'postgres' database on {host} as {user}...")
    try:
        conn = psycopg2.connect(
            dbname="postgres",
            user=user,
            password=password,
            host=host
        )
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cur = conn.cursor()
        
        # Check if target db exists
        cur.execute(f"SELECT 1 FROM pg_catalog.pg_database WHERE datname = '{target_db}'")
        exists = cur.fetchone()
        
        if not exists:
            print(f"Creating database '{target_db}'...")
            cur.execute(f"CREATE DATABASE {target_db}")
            print("Database created successfully!")
        else:
            print(f"Database '{target_db}' already exists.")
            
        cur.close()
        conn.close()
        
    except Exception as e:
        print(f"Error creating database: {e}")
        print("Please ensure your .env file has the correct credentials.")

if __name__ == "__main__":
    create_database()
