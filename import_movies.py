from db import get_connection

movies = [
    {
        'titulo': 'DUNE: PARTE III',
        'descripcion': 'El viaje épico de Paul Atreides llega a su conclusión más impactante en la saga galáctica definitiva.',
        'duracion': 171,
        'genero': 'ciencia-ficcion',
        'clasificacion': '',
        'imagen_url': 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&q=80',
        'trailer_url': '',
        'estado': 'activa',
    },
    {
        'titulo': 'SOMBRA ROJA',
        'descripcion': 'Una agente de élite descubre una conspiración que amenaza con desestabilizar tres continentes.',
        'duracion': 128,
        'genero': 'accion',
        'clasificacion': '',
        'imagen_url': 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=300&q=80',
        'trailer_url': '',
        'estado': 'activa',
    },
    {
        'titulo': 'LA ÚLTIMA LUZ',
        'descripcion': 'Una obra maestra del drama contemporáneo que captura la fragilidad de los lazos humanos.',
        'duracion': 142,
        'genero': 'drama',
        'clasificacion': '',
        'imagen_url': 'https://images.unsplash.com/photo-1534536281715-e28d76689b4d?w=300&q=80',
        'trailer_url': '',
        'estado': 'activa',
    },
    {
        'titulo': 'CÓDIGO: ABISMO',
        'descripcion': 'Un hacker descubre que el sistema financiero global es controlado por una inteligencia artificial.',
        'duracion': 118,
        'genero': 'thriller',
        'clasificacion': '',
        'imagen_url': 'https://images.unsplash.com/photo-1509281373149-e957c6296406?w=300&q=80',
        'trailer_url': '',
        'estado': 'activa',
    },
    {
        'titulo': 'RISA EN EL CAOS',
        'descripcion': 'Una familia disfuncional durante el apocalipsis zombie más hilarante jamás filmado.',
        'duracion': 105,
        'genero': 'comedia',
        'clasificacion': '',
        'imagen_url': 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=300&q=80',
        'trailer_url': '',
        'estado': 'activa',
    },
    {
        'titulo': 'EL SUSURRO',
        'descripcion': 'Una investigadora paranormal enfrenta su mayor miedo en una mansión sin salida.',
        'duracion': 112,
        'genero': 'terror',
        'clasificacion': '',
        'imagen_url': 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=300&q=80',
        'trailer_url': '',
        'estado': 'activa',
    },
    {
        'titulo': 'COSMOS: EL ORIGEN',
        'descripcion': 'Una aventura animada espectacular que lleva a los más pequeños (y grandes) al corazón del universo.',
        'duracion': 125,
        'genero': 'animacion',
        'clasificacion': '',
        'imagen_url': 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&q=80',
        'trailer_url': '',
        'estado': 'activa',
    },
    {
        'titulo': 'NEÓN OSCURO',
        'descripcion': 'En una ciudad cyberpunk del año 2090, un detective solitario investiga un crimen imposible.',
        'duracion': 135,
        'genero': 'ciencia-ficcion',
        'clasificacion': '',
        'imagen_url': 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=300&q=80',
        'trailer_url': '',
        'estado': 'activa',
    },
]


def import_movies():
    conn = get_connection()
    cur = conn.cursor()
    inserted = 0
    for m in movies:
        # avoid duplicates by title
        cur.execute('SELECT id FROM peliculas WHERE titulo = ?', (m['titulo'],))
        if cur.fetchone():
            continue
        cur.execute(
            'INSERT INTO peliculas (titulo, descripcion, duracion, genero, clasificacion, imagen_url, trailer_url, estado) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            (m['titulo'], m['descripcion'], m['duracion'], m['genero'], m['clasificacion'], m['imagen_url'], m['trailer_url'], m['estado'])
        )
        inserted += 1
    conn.commit()
    cur.close()
    conn.close()
    print(f'Inserted {inserted} new peliculas')


if __name__ == '__main__':
    import_movies()
