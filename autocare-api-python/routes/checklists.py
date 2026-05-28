from flask import Blueprint, request, jsonify
from db import query

checklists_bp = Blueprint('checklists', __name__)

# GET /api/checklists
@checklists_bp.route('/', methods=['GET'])
def get_checklists():
    try:
        checklists = query(
            '''SELECT c.*,
                CONCAT(v.marca,' ',v.modelo,' ',v.anio) AS vehiculo_nombre,
                u.nombre AS mecanico_nombre
               FROM checklists_ingreso c
               JOIN vehiculos v ON v.id = c.vehiculo_id
               JOIN usuarios  u ON u.id = c.mecanico_id
               ORDER BY c.fecha_ingreso DESC'''
        )
        for cl in checklists:
            cl['items'] = query(
                'SELECT * FROM checklist_items WHERE checklist_id = %s', (cl['id'],)
            )
            cl['fotos'] = query(
                'SELECT * FROM evidencias_foto WHERE checklist_id = %s', (cl['id'],)
            )
        return jsonify(checklists)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# POST /api/checklists — crear checklist
@checklists_bp.route('/', methods=['POST'], strict_slashes=False)
def create_checklist():
    try:
        d = request.get_json()
        result = query(
            '''INSERT INTO checklists_ingreso (ticket_id, mecanico_id, vehiculo_id, notas_generales)
               VALUES (%s, %s, %s, %s) RETURNING *''',
            (d.get('ticket_id'), d['mecanico_id'], d['vehiculo_id'], d.get('notas_generales',''))
        )
        checklist = result[0]

        items = d.get('items', [])
        for item in items:
            query(
                '''INSERT INTO checklist_items (checklist_id, etiqueta, estado, nota)
                   VALUES (%s, %s, %s, %s)''',
                (checklist['id'],
                 item.get('label') or item.get('etiqueta'),
                 item.get('status') or item.get('estado', 'ok'),
                 item.get('note') or item.get('nota', ''))
            )
        return jsonify(checklist), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500