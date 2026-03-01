from flask import Blueprint, request, jsonify
from backend.engine.analysis_engine import AnalysisEngine
from backend.engine.validation_engine import ValidationEngine

analysis_bp = Blueprint('analysis', __name__)
analysis_engine = AnalysisEngine()

@analysis_bp.route('/analyze', methods=['POST'])
def analyze():
    data = request.json
    func_str = data.get('function', '')
    
    is_valid, error_msg = ValidationEngine.is_valid_expression(func_str)
    if not is_valid:
        return jsonify({'success': False, 'error': error_msg})
        
    try:
        clean_func_str = ValidationEngine.clean_expression(func_str)
        f = analysis_engine.parse_function(clean_func_str)
        
        analysis_data = analysis_engine.analyze_function(f)
        
        # We can also compute derivatives to send to the UI for "Investigator Mode"
        import sympy as sp
        x = sp.Symbol('x')
        try:
            df = sp.diff(f, x)
            df_latex = sp.latex(df)
            
            ddf = sp.diff(df, x)
            ddf_latex = sp.latex(ddf)
        except:
            df_latex = "N/A"
            ddf_latex = "N/A"
        
        return jsonify({
            'success': True,
            'analysis': analysis_data,
            'derivatives': {
                'f_prime': df_latex,
                'f_double_prime': ddf_latex
            }
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f"Error al analizar la función: {str(e)}"
        })
