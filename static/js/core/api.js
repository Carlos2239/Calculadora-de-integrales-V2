export class ApiService {
    static async calculateIntegral(payload) {
        try {
            const response = await fetch('/api/calculate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status}`);
            }

            return await response.json();

        } catch (error) {
            console.error("Error calling API:", error);
            return {
                success: false,
                error: "Error de conexión con el servidor. Por favor, intenta de nuevo."
            };
        }
    }
}
