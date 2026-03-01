import sympy as sp
import re
import math

class ValidationEngine:
    """
    Motor encargado de validar y pre-procesar las expresiones matemáticas
    antes de enviarlas al motor de cálculo.
    """
    
    @staticmethod
    def is_valid_expression(func_str):
        if not func_str or not func_str.strip():
            return False, "La expresión no puede estar vacía."
            
        # Comprobar paréntesis balanceados
        if func_str.count('(') != func_str.count(')'):
            return False, "La expresión tiene paréntesis no balanceados."
            
        # Comprobar caracteres extraños (solo permitimos alfa, num, operadores básicos, espacios)
        # Esto es un filtro básico, sympy hace el más fuerte después.
        if re.search(r'[^\w\s\(\)\+\-\*\/\^\.\,\|]', func_str):
            pass # Relaxed validation to let sympy handle complex funcs
            
        return True, "OK"
        
    @staticmethod
    def clean_expression(func_str):
        if not func_str:
            return ""
            
        # Transformaciones comunes para facilitar el parsing a sympy
        clean_str = func_str.replace('^', '**')
        clean_str = clean_str.replace('ln(', 'log(')
        
        # Inserción de multiplicaciones implícitas: 2x -> 2*x, 3(x+1) -> 3*(x+1), x(x) -> x*(x)
        # Número seguido de letra o paréntesis
        clean_str = re.sub(r'(\d)([a-zA-Z(])', r'\1*\2', clean_str)
        # Paréntesis de cierre seguido de letra o paréntesis abierto
        clean_str = re.sub(r'(\))([a-zA-Z(])', r'\1*\2', clean_str)
        # Letra seguida de paréntesis abierto
        clean_str = re.sub(r'([a-zA-Z])(\()', r'\1*\2', clean_str)
        
        # Excepciones que no deben tener asterisco (funciones como log, sin, cos)
        clean_str = clean_str.replace('s*i*n', 'sin')
        clean_str = clean_str.replace('c*o*s', 'cos')
        clean_str = clean_str.replace('t*a*n', 'tan')
        clean_str = clean_str.replace('l*o*g', 'log')
        clean_str = clean_str.replace('e*x*p', 'exp')
        clean_str = clean_str.replace('s*q*r*t', 'sqrt')
        
        return clean_str
