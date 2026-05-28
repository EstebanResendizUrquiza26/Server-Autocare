from flask import Blueprint, request, jsonify
from db import query

historial_bp = Blueprint('historial', __name__)

# GET /api/historial?vehiculo_id=1
@historial_bp.route('/', methods=['GET'])
def get_historial():
    try:
        vehiculo_id = request.args.get('vehiculo_id')
        result = query(
            '''SELECT h.*, CONCAT(v.marca,' ',v.modelo,' ',v.anio) AS vehiculo_nombre
               FROM historial_servicios h
               JOIN vehiculos v ON v.id = h.vehiculo_id
               WHERE h.vehiculo_id = %s
               ORDER BY h.fecha DESC''',
            (vehiculo_id,)
        )
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# POST /api/historial — registrar servicio
@historial_bp.route('/', methods=['POST'], strict_slashes=False)
def create_historial():
    try:
        d = request.get_json()
        result = query(
            '''INSERT INTO historial_servicios
                (vehiculo_id, ticket_id, descripcion, costo, kilometraje, taller, fecha, estado, notas)
               VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING *''',
            (d['vehiculo_id'], d.get('ticket_id'), d['descripcion'],
             d.get('costo', 0), d.get('kilometraje', 0), d.get('taller',''),
             d['fecha'], d.get('estado','ok'), d.get('notas',''))
        )
        return jsonify(result[0]), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500