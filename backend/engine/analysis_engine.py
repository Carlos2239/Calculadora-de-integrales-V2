import sympy as sp

class AnalysisEngine:
    """
    Motor encargado del análisis profundo de funciones matemáticas (Dominio, Puntos Críticos, Asintotas, etc).
    Separado de MathEngine siguiendo Clean Architecture / Separation of Concerns.
    """
    def __init__(self):
        self.x = sp.Symbol('x')

    def parse_function(self, expr_str):
        try:
            return sp.sympify(expr_str)
        except Exception as e:
            raise ValueError(f"Sintaxis inválida en la expresión para análisis: {str(e)}")

    def analyze_function(self, f):
        """Devuelve un diccionario estructurado con las propiedades matemáticas de la función."""
        analysis = {
            'tipo': self._detect_type(f),
            'paridad': self._check_parity(f),
            'intersecciones': self._find_intersections(f),
            'puntos_criticos': self._find_critical_points(f),
            'complejidad': self._estimate_complexity(f)
        }
        return analysis

    def _detect_type(self, f):
        str_f = str(f)
        types = []
        if f.is_polynomial():
            grado = sp.degree(f, gen=self.x)
            types.append(f"Polinómica (Grado {grado})")
        if 'sin' in str_f or 'cos' in str_f or 'tan' in str_f:
            types.append("Trigonométrica")
        if 'exp' in str_f:
            types.append("Exponencial")
        if 'log' in str_f or 'ln' in str_f:
            types.append("Logarítmica")
        if '/' in str_f and not f.is_polynomial():
            types.append("Racional")

        if not types:
            return "Algebraica Mixta"
        return " y ".join(types)

    def _check_parity(self, f):
        f_neg_x = f.subs(self.x, -self.x)
        try:
            if sp.simplify(f - f_neg_x) == 0:
                return "Par (Simétrica respecto al eje Y)"
            elif sp.simplify(f + f_neg_x) == 0:
                return "Impar (Simétrica respecto al origen)"
        except:
            pass
        return "No tiene paridad definida (Ni par ni impar)"

    def _find_intersections(self, f):
        intersections = {'y': None, 'x': []}
        # Intersección Y: f(0)
        try:
            y_int = f.subs(self.x, 0)
            if y_int.is_real and not y_int.has(sp.oo, sp.zoo, sp.nan):
                intersections['y'] = sp.latex(y_int)
        except:
            pass

        # Intersección X: f(x) = 0
        try:
            # solveset es más seguro que solve, puede devolver ConditionSet
            roots = sp.solveset(f, self.x, domain=sp.S.Reals)
            
            # Extract basic roots if it's a FiniteSet
            if isinstance(roots, sp.FiniteSet):
                intersections['x'] = [sp.latex(r) for r in roots]
            elif isinstance(roots, sp.Union):
                valid_roots = []
                for arg in roots.args:
                    if isinstance(arg, sp.FiniteSet):
                        valid_roots.extend([sp.latex(r) for r in arg])
                intersections['x'] = valid_roots
            else:
                 intersections['x'] = ["Múltiples / Complejas"]
        except:
             intersections['x'] = ["Múltiples / Análisis numérico requerido"]
             
        return intersections

    def _find_critical_points(self, f):
        # f'(x) = 0
        try:
            df = sp.diff(f, self.x)
            criticals = sp.solveset(df, self.x, domain=sp.S.Reals)
            if isinstance(criticals, sp.FiniteSet):
                return [sp.latex(r) for r in criticals]
            elif isinstance(criticals, sp.Union):
                valid_crits = []
                for arg in criticals.args:
                    if isinstance(arg, sp.FiniteSet):
                        valid_crits.extend([sp.latex(r) for r in arg])
                return valid_crits
            elif criticals == sp.S.Reals:
                return ["Todos (Constante)"]
            else:
                return ["Múltiples / Periódicos"]
        except:
            return ["No determinados analíticamente"]

    def _estimate_complexity(self, f):
        # Basado en la cantidad de nodos de la expresión AST
        ops = sp.count_ops(f)
        if ops < 5:
            return "Básico"
        elif ops < 12:
            return "Intermedio"
        else:
            return "Avanzado"

