import { MessageCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { Turno } from '../../types/dominio.types';
import { formatearHora, fechaAISO, formatearFechaCorta } from '../../utils/formatoFecha';
import { armarLinkWhatsapp } from '../../utils/whatsapp';
import { formatearPrecio } from '../../utils/formatoPrecio';

const ESTILOS_ESTADO: Record<Turno['estado'], string> = {
  confirmado: 'bg-green-100 text-green-700',
  cancelado: 'bg-red-100 text-red-700',
  completado: 'bg-blue-100 text-blue-700',
  falto: 'bg-gray-100 text-gray-700',
};

const ETIQUETAS_ESTADO: Record<Turno['estado'], string> = {
  confirmado: 'Confirmado',
  cancelado: 'Cancelado',
  completado: 'Completado',
  falto: 'Falto',
};

interface Props {
  turno: Turno;
  // Sin handler no se muestra el boton: asi una pantalla de solo lectura (como
  // el historial de un cliente) no tiene botones que no hagan nada.
  onMarcarFalto?: (turno: Turno) => void;
  onCancelar?: (turno: Turno) => void;
  // Para listas que mezclan varios dias: sin la fecha no se sabe de cual es cada turno.
  mostrarFecha?: boolean;
}

export function TarjetaTurnoAdmin({ turno, onMarcarFalto, onCancelar, mostrarFecha = false }: Props) {
  const mensajeWhatsapp = `Hola ${turno.nombre_cliente}! Te escribo por tu turno de las ${formatearHora(turno.hora)} hs en la barbería.`;

  const ahora = new Date();
  const horaActual = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
  const esHoy = turno.fecha === fechaAISO(ahora);
  const turnoTodaviaNoOcurrio =
    turno.fecha > fechaAISO(ahora) || (esHoy && turno.hora.slice(0, 5) > horaActual);
  // El sistema pasa a "completado" los turnos vencidos, pero el peluquero tiene
  // que poder marcar que el cliente no vino aunque ya se haya completado.
  const mostrarBotonFalto =
    !!onMarcarFalto && (turno.estado === 'confirmado' || turno.estado === 'completado') && !turnoTodaviaNoOcurrio;
  const mostrarBotonCancelar = !!onCancelar && turno.estado === 'confirmado';

  return (
    <Card className="py-0">
      <CardContent className="flex items-center justify-between gap-3 p-4">
        <div className="flex flex-col gap-1">
          <p className="font-medium capitalize">
            {mostrarFecha && `${formatearFechaCorta(turno.fecha)} · `}
            {formatearHora(turno.hora)} hs
          </p>
          <p className="text-sm text-muted-foreground">{turno.nombre_cliente}</p>
          {turno.nombre_servicio && (
            <p className="text-sm text-muted-foreground">
              {turno.nombre_servicio} · {formatearPrecio(turno.precio)}
            </p>
          )}
          {turno.telefono_cliente && (
            <a
              href={armarLinkWhatsapp(turno.telefono_cliente, mensajeWhatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-fit items-center gap-1 text-sm text-green-600 hover:underline"
            >
              <MessageCircle size={14} />
              Enviar mensaje
            </a>
          )}
          <Badge className={`mt-1 w-fit ${ESTILOS_ESTADO[turno.estado]}`}>
            {ETIQUETAS_ESTADO[turno.estado]}
          </Badge>
        </div>

        {(mostrarBotonFalto || mostrarBotonCancelar) && (
          <div className="flex flex-col items-end gap-2">
            {mostrarBotonFalto && (
              <Button variant="outline" size="sm" onClick={() => onMarcarFalto(turno)}>
                Marcar falto
              </Button>
            )}
            {mostrarBotonCancelar && (
              <Button variant="ghost" size="sm" onClick={() => onCancelar(turno)}>
                Cancelar
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}