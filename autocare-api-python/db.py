import psycopg2
import psycopg2.extras
import os
from dotenv import load_dotenv

load_dotenv()

def get_connection():
    return psycopg2.connect(
        host     = os.getenv('DB_HOST'),
        port     = os.getenv('DB_PORT'),
        dbname   = os.getenv('DB_NAME'),
        user     = os.getenv('DB_USER'),
        password = os.getenv('DB_PASSWORD'),
    )

def query(sql, params=None):
    conn = get_connection()
    cur  = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    try:
        cur.execute(sql, params or ())
        conn.commit()
        try:
            result = cur.fetchall()
            return [dict(row) for row in result]
        except:
            return []
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        cur.close()
        conn.close()