from flask import Blueprint, request, jsonify
from db import query

tickets_bp = Blueprint('tickets', __name__)

# GET /api/tickets
@tickets_bp.route('/', methods=['GET'])
def get_tickets():
    try:
        cliente_id  = request.args.get('cliente_id')
        mecanico_id = request.args.get('mecanico_id')

        sql = '''
            SELECT t.*,
                CONCAT(v.marca,' ',v.modelo,' ',v.anio) AS vehiculo_nombre,
                uc.nombre AS cliente_nombre,
                um.nombre AS mecanico_nombre
            FROM tickets t
            JOIN vehiculos  v  ON v.id  = t.vehiculo_id
            JOIN usuarios   uc ON uc.id = t.cliente_id
            LEFT JOIN usuarios um ON um.id = t.mecanico_id
        '''
        params = []
        if cliente_id:
            sql += ' WHERE t.cliente_id = %s'
            params.append(cliente_id)
        elif mecanico_id:
            sql += ' WHERE t.mecanico_id = %s'
            params.append(mecanico_id)

        sql += ' ORDER BY t.fecha_creacion DESC'
        result = query(sql, params if params else None)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# GET /api/tickets/<id>
@tickets_bp.route('/<int:id>', methods=['GET'])
def get_ticket(id):
    try:
        result = query(
            '''SELECT t.*,
                CONCAT(v.marca,' ',v.modelo,' ',v.anio) AS vehiculo_nombre,
                uc.nombre AS cliente_nombre,
                um.nombre AS mecanico_nombre
               FROM tickets t
               JOIN vehiculos  v  ON v.id  = t.vehiculo_id
               JOIN usuarios   uc ON uc.id = t.cliente_id
               LEFT JOIN usuarios um ON um.id = t.mecanico_id
               WHERE t.id = %s''',
            (id,)
        )
        if not result:
            return jsonify({'error': 'Ticket no encontrado'}), 404
        return jsonify(result[0])
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# POST /api/tickets — crear ticket
@tickets_bp.route('/', methods=['POST'], strict_slashes=False)
def create_ticket():
    try:
        d = request.get_json()
        result = query(
            '''INSERT INTO tickets
                (codigo, cliente_id, mecanico_id, creado_por, vehiculo_id, servicio, prioridad, taller, notas)
               VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING *''',
            (d['codigo'], d['cliente_id'], d.get('mecanico_id'), d['creado_por'],
             d['vehiculo_id'], d['servicio'], d.get('prioridad','Media'),
             d.get('taller','Por asignar'), d.get('notas',''))
        )
        return jsonify(result[0]), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# PUT /api/tickets/<id> — actualizar ticket
@tickets_bp.route('/<int:id>', methods=['PUT'])
def update_ticket(id):
    try:
        d = request.get_json()
        result = query(
            '''UPDATE tickets
               SET estado=%s, taller=%s, mecanico_id=%s, fecha_actualizacion=NOW()
               WHERE id=%s RETURNING *''',
            (d['estado'], d.get('taller','Por asignar'), d.get('mecanico_id'), id)
        )
        return jsonify(result[0])
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# DELETE /api/tickets/<id>
@tickets_bp.route('/<int:id>', methods=['DELETE'])
def delete_ticket(id):
    try:
        query('DELETE FROM tickets WHERE id = %s', (id,))
        return jsonify({'message': 'Ticket eliminado correctamente'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500