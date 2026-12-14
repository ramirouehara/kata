// Error de la API con el código HTTP y el mensaje que mandó el servidor.
export class ErrorApi extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

// Lo registra el contexto de sesión: se llama cuando la API responde 401 porque la sesión
// venció o se cerró, así la app vuelve al login en vez de seguir mostrando datos viejos.
let alPerderLaSesion = () => {};
export function avisarAlPerderLaSesion(funcion) {
  alPerderLaSesion = funcion;
}

// Llama a /api<ruta> con JSON. La cookie de sesión viaja sola porque la API está en el mismo dominio.
// Devuelve el cuerpo de la respuesta (o null si no tiene) y lanza ErrorApi si el servidor responde con error.
export async function pedirApi(ruta, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`/api${ruta}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ErrorApi(0, 'No se pudo conectar con el servidor. Verifique la conexión a internet.');
  }

  const datos = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    // En el login, 401 significa email o contraseña incorrectos: no es una sesión perdida.
    if (response.status === 401 && ruta !== '/auth/login') alPerderLaSesion();
    throw new ErrorApi(response.status, datos?.error ?? 'El servidor no pudo responder. Intente de nuevo en unos minutos.');
  }
  return datos;
}
