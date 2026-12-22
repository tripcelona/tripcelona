import { Alert, Toast } from "./alert";

const MESSAGES: Record<string, string> = {
  perfil: "Perfil guardado.",
  guardado: "Cambios guardados. La web pública ya muestra la nueva versión.",
  salida_creada: "Salida creada.",
  foto_anadida: "Foto añadida.",
  foto_quitada: "Foto quitada de la excursión.",
  foto_portada: "Foto principal actualizada.",
  foto_orden: "Orden de las fotos actualizado.",
  salida_cancelada: "Salida cancelada.",
  reenviado: "Email reenviado.",
  reembolsado: "Reserva reembolsada.",
  cancelada: "Reserva cancelada y plazas liberadas.",
  anonimizado: "Datos personales anonimizados.",
  creada: "Reserva creada.",
  pagada: "Transferencia confirmada: reserva pagada y billete enviado.",
  invitado: "Invitación enviada.",
  rol: "Rol actualizado.",
  "solo-propietario": "Esa sección es solo para el propietario.",
  "sin-permiso": "No tienes acceso a esa sección. Pide al propietario que te la active en Equipo.",
  publicado: "Publicado. La web pública ya muestra la nueva versión.",
  borrador: "Borrador guardado. No se ve en la web hasta que lo publiques.",
  archivado: "Archivado. Ya no se ve en la web.",
  eliminado: "Eliminado.",
  subido: "Imagen subida.",
  estado: "Solicitud actualizada.",
  restaurado: "Textos originales restaurados.",
  costes: "Costes guardados. El tablero CEO ya los usa.",
  ajustes: "Ajustes guardados. La web ya muestra los nuevos datos.",
  claves: "Claves de pago guardadas (cifradas). Ya se usan para cobrar.",
  banco: "Banco conectado. Los pagos por transferencia ya se confirman solos.",
  "banco-sync": "Cuenta revisada.",
  embarcado: "Viajero marcado como embarcado.",
  checkin_deshecho: "Embarque deshecho.",
  integraciones: "Integraciones guardadas. Los píxeles se activan en la web en un minuto.",
  landing_creada: "Landing creada como borrador. Ya se puede diseñar.",
  avisos: "Avisos guardados.",
  wallet: "Claves de Wallet guardadas. Los botones salen en los tickets ahora mismo.",
};

/**
 * Result of a form post, driven by ?ok= / ?error=. Errors stay inline above
 * the form; successes show as a toast.
 */
export function Flash({ ok, error }: { ok?: string | string[]; error?: string | string[] }) {
  const okKey = Array.isArray(ok) ? ok[0] : ok;
  const err = Array.isArray(error) ? error[0] : error;
  if (err)
    return (
      <Alert tone="error" title="No se ha podido guardar" className="mb-6">
        {err}
      </Alert>
    );
  // Bounced off a page this person can't open: a warning, not a "done" toast.
  if (okKey === "sin-permiso" || okKey === "solo-propietario")
    return (
      <Alert tone="warning" title="Sin acceso" className="mb-6">
        {MESSAGES[okKey]}
      </Alert>
    );
  if (okKey && MESSAGES[okKey]) return <Toast key={okKey} message={MESSAGES[okKey]} />;
  return null;
}
