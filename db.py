import os
import sqlite3
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.environ.get('DATABASE_URL', 'sqlite:///./turso.db')


def _sqlite_path_from_url(url: str) -> str:
    if url.startswith('sqlite:///'):
        return url.replace('sqlite:///', '')
    if url.startswith('sqlite://'):
        return url.replace('sqlite://', '')
    return url


def get_connection():
    """Return a DB connection. By default uses SQLite via `DATABASE_URL`.

    Set `DATABASE_URL` in the environment (or a `.env` file). Example:
      DATABASE_URL=sqlite:///./turso.db

    For Turso you can place the Turso connection string into `DATABASE_URL`.
    This module will attempt to open it via the sqlite3 driver using a URI.
    """
    url = DATABASE_URL
    path = _sqlite_path_from_url(url)
    conn = sqlite3.connect(path, uri=True, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    # enable foreign key enforcement in SQLite
    try:
        conn.execute('PRAGMA foreign_keys = ON')
    except Exception:
        pass
    return conn


def init_db(schema_sql: str | None = None):
    """Initialize the database. If `schema_sql` is provided it will be
    executed as a script; otherwise this is a no-op.
    """
    if not schema_sql:
        return
    conn = get_connection()
    with conn:
        conn.executescript(schema_sql)
    conn.close()


def query(sql: str, params: tuple = ()):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(sql, params)
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return rows


def execute(sql: str, params: tuple = ()): 
    """Execute an INSERT/UPDATE/DELETE and return lastrowid."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(sql, params)
    conn.commit()
    last = cur.lastrowid
    cur.close()
    conn.close()
    return last
