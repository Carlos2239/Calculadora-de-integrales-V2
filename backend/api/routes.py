from flask import Blueprint, request, jsonify
from backend.engine.math_engine import MathEngine
from backend.engine.validation_engine import ValidationEngine

api_bp = Blueprint('api', __name__)
math_engine = MathEngine()

@api_bp.route('/calculate', methods=['POST'])
def calculate():
    data = request.json
    func_str = data.get('function', '')
    is_definite = data.get('type') == 'definite'
    lower_limit_str = data.get('lower_limit', '')
    upper_limit_str = data.get('upper_limit', '')
    graph_range_str = data.get('graph_range', '-10,10')

    # 1. Validación Básica
    is_valid, error_msg = ValidationEngine.is_valid_expression(func_str)
    if not is_valid:
        return jsonify({'success': False, 'error': error_msg})

    if is_definite and (not lower_limit_str or not upper_limit_str):
        return jsonify({'success': False, 'error': 'Para integrales definidas debes proveer los límites inferior y superior.'})

    try:
        # 2. Limpieza de input
        clean_func_str = ValidationEngine.clean_expression(func_str)
        
        # 3. Parsing
        f = math_engine.parse_function(clean_func_str)
        
        # 4. Solución
        if is_definite:
            clean_lower = ValidationEngine.clean_expression(lower_limit_str)
            clean_upper = ValidationEngine.clean_expression(upper_limit_str)
            sol_data = math_engine.solve_definite(f, clean_lower, clean_upper)
            F = sol_data['indefinite_integral']
            lower = sol_data['lower']
            upper = sol_data['upper']
            is_verified = sol_data['verified']
        else:
            sol_data = math_engine.solve_indefinite(f)
            F = sol_data['result']
            lower = None
            upper = None
            is_verified = sol_data['verified']

        # 5. Rango de gráfico
        range_parts = graph_range_str.split(',')
        if len(range_parts) == 2:
            try:
                x_min, x_max = float(range_parts[0]), float(range_parts[1])
            except ValueError:
                x_min, x_max = -10, 10
        else:
            x_min, x_max = -10, 10

        # 6. Generar datos del gráfico
        graph_data = math_engine.generate_graph_data(
            f=f, 
            F=F, 
            x_min=x_min, 
            x_max=x_max, 
            is_definite=is_definite, 
            lower=lower, 
            upper=upper
        )

        response = {
            'success': True,
            'result_latex': sol_data['result_latex'],
            'steps': sol_data['steps'],
            'graph': graph_data,
            'verified': is_verified
        }
        return jsonify(response)

    except ValueError as ve:
        return jsonify({
            'success': False,
            'error': str(ve)
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f"Error interno al procesar la función matemática. Detalles: {str(e)}"
        })
