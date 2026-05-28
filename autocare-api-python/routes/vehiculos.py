from flask import Blueprint, request, jsonify
from db import query

vehiculos_bp = Blueprint('vehiculos', __name__)

# GET /api/vehiculos?cliente_id=1
@vehiculos_bp.route('/', methods=['GET'])
def get_vehiculos():
    try:
        cliente_id = request.args.get('cliente_id')
        result = query(
            'SELECT * FROM vehiculos WHERE cliente_id = %s ORDER BY id',
            (cliente_id,)
        )
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# GET /api/vehiculos/todos — todos los vehículos (admin y mecánico)
@vehiculos_bp.route('/todos', methods=['GET'])
def get_todos_vehiculos():
    try:
        result = query('SELECT * FROM vehiculos ORDER BY cliente_id, id')
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# GET /api/vehiculos/<id>
@vehiculos_bp.route('/<int:id>', methods=['GET'])
def get_vehiculo(id):
    try:
        result = query('SELECT * FROM vehiculos WHERE id = %s', (id,))
        if not result:
            return jsonify({'error': 'Vehículo no encontrado'}), 404
        return jsonify(result[0])
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# POST /api/vehiculos — crear vehículo
@vehiculos_bp.route('/', methods=['POST'], strict_slashes=False)
def create_vehiculo():
    try:
        d = request.get_json()
        result = query(
            '''INSERT INTO vehiculos (cliente_id, marca, modelo, anio, kilometraje, color, combustible)
               VALUES (%s, %s, %s, %s, %s, %s, %s) RETURNING *''',
            (d['cliente_id'], d['marca'], d['modelo'], d['anio'],
             d.get('kilometraje', 0), d.get('color', ''), d.get('combustible', 'Gasolina'))
        )
        return jsonify(result[0]), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# PUT /api/vehiculos/<id> — actualizar vehículo
@vehiculos_bp.route('/<int:id>', methods=['PUT'])
def update_vehiculo(id):
    try:
        d = request.get_json()
        result = query(
            '''UPDATE vehiculos
               SET marca=%s, modelo=%s, anio=%s, kilometraje=%s, color=%s, estado=%s
               WHERE id=%s RETURNING *''',
            (d['marca'], d['modelo'], d['anio'], d['kilometraje'], d['color'], d.get('estado', 'ok'), id)
        )
        return jsonify(result[0])
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# DELETE /api/vehiculos/<id> — eliminar vehículo
@vehiculos_bp.route('/<int:id>', methods=['DELETE'])
def delete_vehiculo(id):
    try:
        query('DELETE FROM vehiculos WHERE id = %s', (id,))
        return jsonify({'message': 'Vehículo eliminado correctamente'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500