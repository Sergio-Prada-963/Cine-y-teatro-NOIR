from flask import Flask, render_template, jsonify, request
from db import query, execute, get_connection

app = Flask(__name__, static_folder='static', template_folder='templates')

TURSO_AUTH_TOKEN="eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJpYXQiOjE3NzQ2NjAwNzMsImlkIjoiMDE5ZDMxZmItYjcwMS03NDU2LWJlMDItZWE1NDI2MmQxNDc5IiwicmlkIjoiNmFlNDllNWQtMjgyMS00YmExLWE2YzQtN2FlNDU5OTkyMmZjIn0.YtaDNzyAFnpnvXrih3ddg8TINB_Cs1vq4LMPca-vPkR2CIIXRgbkf_SQCwOZ8mpZLsAU6Wh7Vs5p2nLchdTlDw"
TURSO_DATABASE_URL="libsql://noir-vercel-icfg-g2qdowi50jqhsmdvdgbm1zai.aws-us-east-1.turso.io"

@app.route('/')
def index():
    return render_template('cinemax.html')


@app.route('/api/peliculas', methods=['GET'])
def api_peliculas():
    sql = "SELECT id, titulo, descripcion, duracion, genero, clasificacion, imagen_url, trailer_url, estado FROM peliculas WHERE estado = 'activa'"
    rows = query(sql)
    movies = [dict(r) for r in rows]
    # normalize keys for frontend
    result = []
    for m in movies:
        result.append({
            'id': m.get('id'),
            'title': m.get('titulo'),
            'desc': m.get('descripcion') or '',
            'duration': f"{m.get('duracion') or 0} min",
            'category': m.get('genero') or 'drama',
            'classification': m.get('clasificacion') or '',
            'img': m.get('imagen_url') or '/static/assets/default-poster.jpg',
            'trailer_url': m.get('trailer_url') or '',
        })
    return jsonify(result)


@app.route('/api/peliculas/<int:pid>', methods=['GET'])
def api_pelicula_get(pid):
    rows = query('SELECT * FROM peliculas WHERE id = ?', (pid,))
    if not rows:
        return jsonify({'error': 'not found'}), 404
    return jsonify(dict(rows[0]))


@app.route('/api/peliculas', methods=['POST'])
def api_pelicula_create():
    data = request.get_json() or {}
    titulo = data.get('titulo') or data.get('title')
    if not titulo:
        return jsonify({'error': 'titulo is required'}), 400
    descripcion = data.get('descripcion') or data.get('desc') or ''
    duracion = data.get('duracion') or data.get('duration') or 0
    genero = data.get('genero') or data.get('category') or 'drama'
    clasificacion = data.get('clasificacion') or data.get('classification') or ''
    imagen_url = data.get('imagen_url') or data.get('img') or ''
    trailer_url = data.get('trailer_url') or data.get('trailer_url') or ''
    estado = data.get('estado') or 'activa'
    last = execute('INSERT INTO peliculas (titulo, descripcion, duracion, genero, clasificacion, imagen_url, trailer_url, estado) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                   (titulo, descripcion, duracion, genero, clasificacion, imagen_url, trailer_url, estado))
    row = query('SELECT * FROM peliculas WHERE id = ?', (last,))
    return jsonify(dict(row[0])), 201


@app.route('/api/peliculas/<int:pid>', methods=['PUT'])
def api_pelicula_update(pid):
    data = request.get_json() or {}
    fields = []
    params = []
    allowed = ['titulo','descripcion','duracion','genero','clasificacion','imagen_url','trailer_url','estado']
    for k in allowed:
        if k in data:
            fields.append(f"{k} = ?")
            params.append(data[k])
    if not fields:
        return jsonify({'error': 'no fields to update'}), 400
    params.append(pid)
    sql = f"UPDATE peliculas SET {', '.join(fields)} WHERE id = ?"
    execute(sql, tuple(params))
    row = query('SELECT * FROM peliculas WHERE id = ?', (pid,))
    if not row:
        return jsonify({'error': 'not found'}), 404
    return jsonify(dict(row[0]))


@app.route('/api/peliculas/<int:pid>', methods=['DELETE'])
def api_pelicula_delete(pid):
    # soft delete: marcar como inactiva
    execute('UPDATE peliculas SET estado = ? WHERE id = ?', ('inactiva', pid))
    return jsonify({'ok': True})


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
