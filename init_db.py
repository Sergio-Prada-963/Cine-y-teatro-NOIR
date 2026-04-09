from pathlib import Path
from db import init_db, get_connection


def load_schema(path: Path) -> str:
    return path.read_text(encoding='utf-8')


def precache_seats(conn, total=150):
    cur = conn.cursor()
    cur.execute('SELECT COUNT(1) FROM asientos')
    count = cur.fetchone()[0]
    if count >= total:
        print(f'asientos already populated: {count}')
        return

    rows = []
    # Generate rows A..O (15 rows) and columns 1..10 => 150 seats
    import string
    letters = list(string.ascii_uppercase)[:15]
    numero = 1
    for r in letters:
        for c in range(1, 11):
            rows.append((numero, r, c, 'activo'))
            numero += 1
    with conn:
        conn.executemany('INSERT OR IGNORE INTO asientos (numero, fila, columna, estado) VALUES (?, ?, ?, ?)', rows)
    print('Inserted seats:', len(rows))


def show_counts(conn):
    cur = conn.cursor()
    tables = ['usuarios','peliculas','funciones','asientos','tiquetes','detalle_tiquete']
    for t in tables:
        cur.execute(f'SELECT COUNT(1) FROM {t}')
        print(f'{t}:', cur.fetchone()[0])


if __name__ == '__main__':
    schema_path = Path(__file__).parent / 'schema.sql'
    schema = load_schema(schema_path)
    init_db(schema)
    conn = get_connection()
    precache_seats(conn, total=150)
    show_counts(conn)
    conn.close()
