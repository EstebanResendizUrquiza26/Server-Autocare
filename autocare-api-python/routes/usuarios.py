from flask import Blueprint, request, jsonify
from db import query

usuarios_bp = Blueprint('usuarios', __name__)

# GET /api/usuarios — listar todos
@usuarios_bp.route('/', methods=['GET'])
def get_usuarios():
    try:
        result = query('SELECT id, nombre, email, rol, activo, fecha_registro FROM usuarios ORDER BY id')
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# POST /api/usuarios/login
@usuarios_bp.route('/login', methods=['POST'], strict_slashes=False)
def login():
    try:
        data   = request.get_json()
        email  = data.get('email')
        passwd = data.get('password')
        result = query(
            'SELECT * FROM usuarios WHERE email = %s AND password_hash = %s',
            (email, passwd)
        )
        if not result:
            return jsonify({'error': 'Correo o contraseña incorrectos'}), 401
        return jsonify(result[0])
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# POST /api/usuarios — crear usuario
@usuarios_bp.route('/', methods=['POST'], strict_slashes=False)
def create_usuario():
    try:
        data = request.get_json()
        result = query(
            '''INSERT INTO usuarios (nombre, email, password_hash, rol)
               VALUES (%s, %s, %s, %s) RETURNING *''',
            (data['nombre'], data['email'], data['password_hash'], data.get('rol', 'cliente'))
        )
        return jsonify(result[0]), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# PUT /api/usuarios/<id> — actualizar usuario
@usuarios_bp.route('/<int:id>', methods=['PUT'])
def update_usuario(id):
    try:
        data = request.get_json()
        result = query(
            'UPDATE usuarios SET nombre=%s, email=%s, activo=%s WHERE id=%s RETURNING *',
            (data['nombre'], data['email'], data.get('activo', True), id)
        )
        return jsonify(result[0])
    except Exception as e:
        return jsonify({'error': str(e)}), 500