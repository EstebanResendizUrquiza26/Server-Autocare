from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
import os

load_dotenv()

app = Flask(__name__)
app.url_map.strict_slashes = False  # ← agrega esta línea
CORS(app)

# Importar rutas
from routes.usuarios       import usuarios_bp
from routes.vehiculos      import vehiculos_bp
from routes.tickets        import tickets_bp
from routes.historial      import historial_bp
from routes.notificaciones import notificaciones_bp
from routes.checklists     import checklists_bp

# Registrar rutas
app.register_blueprint(usuarios_bp,       url_prefix='/api/usuarios')
app.register_blueprint(vehiculos_bp,      url_prefix='/api/vehiculos')
app.register_blueprint(tickets_bp,        url_prefix='/api/tickets')
app.register_blueprint(historial_bp,      url_prefix='/api/historial')
app.register_blueprint(notificaciones_bp, url_prefix='/api/notificaciones')
app.register_blueprint(checklists_bp,     url_prefix='/api/checklists')

@app.route('/')
def index():
    return { 'message': '🚗 AutoCare AI API con Python funcionando correctamente' }

if __name__ == '__main__':
    port = int(os.getenv('PORT', 3000))
    print(f'🚀 API corriendo en http://localhost:{port}')
    app.run(debug=True, port=port)