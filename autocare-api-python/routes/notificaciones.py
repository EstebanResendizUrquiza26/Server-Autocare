from flask import Blueprint, request, jsonify
from db import query

notificaciones_bp = Blueprint('notificaciones', __name__)

# GET /api/notificaciones?cliente_id=1
@notificaciones_bp.route('/', methods=['GET'])
def get_notificaciones():
    try:
        cliente_id = request.args.get('cliente_id')
        result = query(
            '''SELECT n.*, u.nombre AS enviado_por_nombre, u.rol AS enviado_por_rol
               FROM notificaciones n
               JOIN usuarios u ON u.id = n.enviado_por
               WHERE n.cliente_id = %s
               ORDER BY n.fecha DESC''',
            (cliente_id,)
        )
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# POST /api/notificaciones — enviar notificación
@notificaciones_bp.route('/', methods=['POST'], strict_slashes=False)
def create_notificacion():
    try:
        d = request.get_json()
        result = query(
            '''INSERT INTO notificaciones (cliente_id, enviado_por, mensaje)
               VALUES (%s, %s, %s) RETURNING *''',
            (d['cliente_id'], d['enviado_por'], d['mensaje'])
        )
        return jsonify(result[0]), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# PUT /api/notificaciones/todas/<cliente_id> — marcar todas como leídas
@notificaciones_bp.route('/todas/<int:cliente_id>', methods=['PUT'])
def mark_all_read(cliente_id):
    try:
        query('UPDATE notificaciones SET leida=true WHERE cliente_id=%s', (cliente_id,))
        return jsonify({'message': 'Todas marcadas como leídas'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# PUT /api/notificaciones/<id> — marcar una como leída
@notificaciones_bp.route('/<int:id>', methods=['PUT'])
def mark_read(id):
    try:
        result = query(
            'UPDATE notificaciones SET leida=true WHERE id=%s RETURNING *',
            (id,)
        )
        return jsonify(result[0])
    except Exception as e:
        return jsonify({'error': str(e)}), 500