export function fechaAISO(fecha: Date): string {
  const año = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${año}-${mes}-${dia}`;
}

export function esHoy(fechaISO: string): boolean {
  return fechaISO === fechaAISO(new Date());
}

export function turnoYaOcurrio(fechaISO: string, hora: string): boolean {
  return new Date(`${fechaISO}T${hora}`).getTime() < Date.now();
}

// "sábado, 26 de diciembre de 2026": para frases y mensajes.
export function formatearFechaLegible(fechaISO: string): string {
  const fecha = new Date(`${fechaISO}T00:00:00`);
  return fecha.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

// "sáb, 26 dic 2026": para espacios chicos (encabezados, tarjetas), sin perder el año.
export function formatearFechaCorta(fechaISO: string): string {
  const fecha = new Date(`${fechaISO}T00:00:00`);
  return fecha.toLocaleDateString('es-AR', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatearHora(hora: string): string {
  return hora.slice(0, 5);
}