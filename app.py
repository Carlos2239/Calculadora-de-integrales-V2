from flask import Flask, render_template
from backend.api.routes import api_bp
from backend.api.analysis_routes import analysis_bp

def create_app():
    # Creamos la aplicación especificando los paths para que pueda encontrar templates/static
    app = Flask(__name__, template_folder='templates', static_folder='static')
    
    # Registramos los blueprints de la API
    app.register_blueprint(api_bp, url_prefix='/api')
    app.register_blueprint(analysis_bp, url_prefix='/api')
    
    @app.route('/')
    def index():
        return render_template('index.html')
        
    return app

if __name__ == '__main__':
    app = create_app()
    # Usamos puertos y configuraciones seguras para SaaS
    app.run(host='0.0.0.0', port=5000, debug=True)
