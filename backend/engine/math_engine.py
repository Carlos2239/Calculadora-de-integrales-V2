import sympy as sp
from sympy.integrals.manualintegrate import integral_steps
import numpy as np

class MathEngine:
    def __init__(self):
        self.x = sp.Symbol('x')

    def parse_function(self, clean_func_str):
        """Convierte una cadena limpia en una expresión de SymPy."""
        try:
            return sp.sympify(clean_func_str)
        except Exception as e:
            raise ValueError(f"Sintaxis inválida en la expresión matemática: {str(e)}")

    def identify_method(self, f):
        """Identifica el método de integración y devuelve justificación y dificultad."""
        str_f = str(f)
        if 'exp' in str_f and ('x**' in str_f or 'x*' in str_f):
            return {
                "metodo": "Integración por Partes",
                "justificacion": "Presencia de un producto entre una función algebraica y una exponencial.",
                "dificultad": "Intermedio"
            }
        elif 'sin' in str_f or 'cos' in str_f or 'tan' in str_f:
            if '**2' in str_f or '**3' in str_f:
                return {
                    "metodo": "Identidades Trigonométricas",
                    "justificacion": "Presencia de potencias trigonométricas que requieren reducción con identidades.",
                    "dificultad": "Avanzado"
                }
            return {
                "metodo": "Integración Trigonométrica",
                "justificacion": "Integrando compuesto principalmente por funciones trigonométricas directas.",
                "dificultad": "Básico"
            }
        elif '/' in str_f and ('+' in str_f.split('/')[-1] or '-' in str_f.split('/')[-1]):
             # Simple heuristic for partial fractions or substitution
             if sp.degree(sp.numer(f), gen=self.x) < sp.degree(sp.denom(f), gen=self.x):
                 return {
                    "metodo": "Fracciones Parciales o Sustitución",
                    "justificacion": "El integrando es una función racional propia.",
                    "dificultad": "Intermedio"
                 }
             return {
                 "metodo": "Sustitución Directa",
                 "justificacion": "El numerador parece contener la derivada de una parte del denominador.",
                 "dificultad": "Intermedio"
             }
        elif '**' in str_f and '/' not in str_f and 'exp' not in str_f and 'sin' not in str_f:
            return {
                "metodo": "Regla de la Potencia",
                "justificacion": "Identificamos un polinomio o término con exponente constante.",
                "dificultad": "Básico"
            }
        
        return {
            "metodo": "Método Analítico Directo / Simbólico",
            "justificacion": "La integral es resuelta por inspección o tablas estándar de derivadas.",
            "dificultad": "Intermedio"
        }

    def format_step(self, rule, step_num=1):
        """Recorre de forma recursiva el árbol de reglas de manualintegrate y retorna texto explicativo."""
        if not rule:
            return [], step_num

        steps_list = []
        cls_name = type(rule).__name__
        context = getattr(rule, 'context', getattr(rule, 'integrand', ''))

        if cls_name == 'ConstantTimesRule':
            constant_val = rule.constant if hasattr(rule, 'constant') else rule.args[0]
            steps_list.append(f"{step_num}. Sacamos la constante \\( {sp.latex(constant_val)} \\) de la integral: \\( {sp.latex(constant_val)} \\int {sp.latex(rule.other)} \\, dx \\)")
            sub_steps, step_num = self.format_step(getattr(rule, 'substep', None), step_num + 1)
            steps_list.extend(sub_steps)
        elif cls_name == 'AddRule':
            steps_list.append(f"{step_num}. Aplicamos la linealidad de la integral (regla de la suma), separando los términos.")
            step_num += 1
            for sub in getattr(rule, 'substeps', []):
                sub_steps, step_num = self.format_step(sub, step_num)
                steps_list.extend(sub_steps)
        elif cls_name == 'PowerRule':
            steps_list.append(f"{step_num}. Aplicamos la regla de la potencia para el término \\( {sp.latex(context)} \\). Incrementamos el exponente en 1 y dividimos.")
            step_num += 1
        elif cls_name == 'URule':
            steps_list.append(f"{step_num}. Se sugiere usar una **Sustitución**: definimos \\( u = {sp.latex(rule.u_var)} \\). Entonces, \\( du = {sp.latex(rule.u_derivative)} \\, dx \\).")
            sub_steps, step_num = self.format_step(getattr(rule, 'substep', None), step_num + 1)
            steps_list.extend(sub_steps)
        elif cls_name == 'PartsRule':
            steps_list.append(f"{step_num}. Aplicamos **Integración por Partes** (\\(\\int u dv = uv - \\int v du\\)): <br> Elegimos \\( u = {sp.latex(rule.u)} \\) y \\( dv = {sp.latex(rule.dv)} \\, dx \\).")
            sub_steps, step_num = self.format_step(getattr(rule, 'substep', None), step_num + 1)
            steps_list.extend(sub_steps)
        elif 'Trig' in cls_name or 'Sin' in cls_name or 'Cos' in cls_name or 'Tan' in cls_name:
            steps_list.append(f"{step_num}. Resolvemos la integral trigonométrica básica para \\( {sp.latex(context)} \\).")
            step_num += 1
        elif cls_name == 'ExpRule':
            steps_list.append(f"{step_num}. Conocemos que la integral de la función exponencial base \\( e \\) es ella misma: \\( \\int e^x dx = e^x \\).")
            step_num += 1
        elif cls_name == 'ConstantRule':
            constant_val = rule.constant if hasattr(rule, 'constant') else rule.args[0]
            steps_list.append(f"{step_num}. La integral de una constante \\( {sp.latex(constant_val)} \\) resulta en \\( {sp.latex(constant_val)}x \\).")
            step_num += 1
        elif cls_name == 'ArctanRule':
            steps_list.append(f"{step_num}. Reconocemos la forma estándar de la derivada del arcotangente: \\( \\int \\frac{{1}}{{x^2+1}} dx = \\arctan(x) \\).")
            step_num += 1
        elif cls_name == 'LogRule' or cls_name == 'ReciprocalRule':
            steps_list.append(f"{step_num}. La integral de \\( \\frac{{1}}{{x}} \\) es \\( \\ln|x| \\).")
            step_num += 1
        else:
            steps_list.append(f"{step_num}. Procesando integrando \\( {sp.latex(context)} \\) utilizando métodos analíticos avanzados.")
            if hasattr(rule, 'substep'):
                sub_steps, step_num = self.format_step(rule.substep, step_num + 1)
                steps_list.extend(sub_steps)
            elif hasattr(rule, 'substeps'):
                step_num += 1
                for sub in rule.substeps:
                    sub_steps, step_num = self.format_step(sub, step_num)
                    steps_list.extend(sub_steps)
            else:
                step_num += 1

        return steps_list, step_num

    def verify_result(self, f, F):
        """Verifica el resultado derivándolo y comprobando si es igual al integrando (simplificado)."""
        try:
            derivative = sp.diff(F, self.x)
            difference = sp.simplify(f - derivative)
            return difference == 0
        except:
            return False

    def solve_indefinite(self, f):
        """Resuelve integral indefinida, generando pasos y resultado."""
        steps = []
        steps.append(f"1. **Análisis Inicial:** Identificamos la función a integrar: \\( f(x) = {sp.latex(f)} \\).")
        
        suggested_method = self.identify_method(f)
        steps.append(f"2. **Estrategia sugerida:** {suggested_method['metodo']}.")
        steps.append(f"   - *Justificación:* {suggested_method['justificacion']}")
        steps.append(f"   - *Nivel:* {suggested_method['dificultad']}")

        # Obtener antiderivada
        indefinite_integral = sp.integrate(f, self.x)
        
        # Generar árbol de pasos si es posible
        try:
            rule_tree = integral_steps(f, self.x)
            parsed_steps, next_step_num = self.format_step(rule_tree, 3)
            if not parsed_steps:
                steps.append("3. Se aplicaron reglas directas del motor algebraico para hallar la antiderivada.")
                next_step_num = 4
            else:
                steps.extend(parsed_steps)
        except Exception:
            steps.append("3. Pasos analíticos complejos encapsulados por el solucionador algebraico avanzado.")
            next_step_num = 4

        steps.append(f"{next_step_num}. **Conclusión:** Obtenemos la familia de antiderivadas agregando la constante de integración (C):")
        steps.append(f"\\( \\int {sp.latex(f)} \\, dx = {sp.latex(indefinite_integral)} + C \\)")
        
        # Verificación
        is_verified = self.verify_result(f, indefinite_integral)

        return {
            'result': indefinite_integral,
            'result_latex': sp.latex(indefinite_integral) + " + C",
            'steps': steps,
            'verified': is_verified
        }

    def solve_definite(self, f, a, b):
        """Resuelve integral definida con el Teorema Fundamental del Cálculo."""
        try:
            a_val = sp.sympify(a)
            b_val = sp.sympify(b)
        except Exception as e:
            raise ValueError(f"Límites de integración inválidos: {str(e)}")

        indefinite_data = self.solve_indefinite(f)
        F = indefinite_data['result']
        
        steps = indefinite_data['steps'][:-1] # Remove conclusion
        next_step_num = int(steps[-1].split('.')[0]) if steps and '.' in steps[-1] else 5
        
        steps.append(f"{next_step_num}. Teniendo la antiderivada \\( F(x) = {sp.latex(F)} \\), procedemos a evaluar los límites de \\( a = {sp.latex(a_val)} \\) a \\( b = {sp.latex(b_val)} \\).")
        
        # Evaluar integral
        result = sp.integrate(f, (self.x, a_val, b_val))
        
        steps.append(f"{next_step_num + 1}. Aplicamos el **Teorema Fundamental del Cálculo**, evaluando \\( F(b) - F(a) \\):")
        steps.append(f"\\( F({sp.latex(b_val)}) - F({sp.latex(a_val)}) \\)")
        
        # Check for improper integral evaluation if result contains infinity
        if result == sp.oo or result == -sp.oo or result == sp.zoo:
             steps.append(f"{next_step_num + 2}. El límite diverge. Es una **Integral Impropia Divergente**.")
        else:
            steps.append(f"{next_step_num + 2}. **Resultado Final Exacto:** \\( {sp.latex(result)} \\)")
            
            # Numeric approx
            if not result.is_Float and result.is_real:
                try:
                    num_approx = float(result.evalf())
                    steps.append(f"**Aproximación Decimal:** \\( \\approx {num_approx:.5f} \\)")
                except:
                    pass

        return {
            'result': result,
            'result_latex': sp.latex(result),
            'steps': steps,
            'indefinite_integral': F,
            'lower': float(a_val.evalf()) if a_val.is_real else None,
            'upper': float(b_val.evalf()) if b_val.is_real else None,
            'verified': indefinite_data['verified']
        }

    def generate_graph_data(self, f, F, x_min=-10, x_max=10, is_definite=False, lower=None, upper=None):
        """Genera conjuntos de datos para Plotly."""
        # Adjust range if definite
        if is_definite and lower is not None and upper is not None:
             span = upper - lower
             margin = max(3, span * 0.5)
             x_min = min(x_min, lower - margin)
             x_max = max(x_max, upper + margin)
             
        x_vals = np.linspace(x_min, x_max, 500)
        
        # Lambdify for fast computation
        f_lam = sp.lambdify(self.x, f, modules=['numpy', 'sympy'])
        F_lam = sp.lambdify(self.x, F, modules=['numpy', 'sympy'])
        
        y_vals = []
        y_vals_int = []
        
        for xv in x_vals:
            try:
                yv = float(f_lam(xv))
                y_vals.append(None if (np.isnan(yv) or np.isinf(yv) or np.iscomplex(yv) or abs(yv) > 1e10) else yv)
            except Exception:
                y_vals.append(None)
                
            try:
                yv_int = float(F_lam(xv))
                y_vals_int.append(None if (np.isnan(yv_int) or np.isinf(yv_int) or np.iscomplex(yv_int) or abs(yv_int) > 1e10) else yv_int)
            except Exception:
                y_vals_int.append(None)

        graph_data = {
            'x': x_vals.tolist(),
            'y': y_vals,
            'y_int': y_vals_int
        }
        
        if is_definite and lower is not None and upper is not None:
            a_vals = np.linspace(lower, upper, 200)
            area_x = []
            area_y = []
            for av in a_vals:
                try:
                    yv = float(f_lam(av))
                    if not (np.isnan(yv) or np.isinf(yv) or np.iscomplex(yv)):
                        area_x.append(av)
                        area_y.append(yv)
                except:
                    pass
            graph_data['area_x'] = area_x
            graph_data['area_y'] = area_y
            
        return graph_data
