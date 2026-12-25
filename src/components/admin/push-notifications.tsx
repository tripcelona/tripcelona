"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/admin/button";
import { Panel } from "@/components/admin/ui";
import {
  removePushSubscription,
  savePushSubscription,
  sendTestPush,
} from "@/lib/admin/push-actions";

const SW_URL = "/api/push/sw";
const SCOPE = "/admin";

function keyBytes(base64: string): Uint8Array<ArrayBuffer> {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const raw = atob(padded);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

type State =
  | "loading"
  | "ios-install" // iPhone in Safari: must add to the home screen first
  | "unsupported"
  | "denied"
  | "off"
  | "on";

function detect(): State {
  const nav = navigator as Navigator & { standalone?: boolean };
  const ios = /iPhone|iPad|iPod/.test(nav.userAgent);
  const standalone =
    nav.standalone === true || window.matchMedia("(display-mode: standalone)").matches;
  const supported = "serviceWorker" in nav && "PushManager" in window && "Notification" in window;
  if (ios && !standalone) return "ios-install";
  if (!supported) return "unsupported";
  if (Notification.permission === "denied") return "denied";
  return "off";
}

/**
 * Owner (2026-12-25): "a notification on my phone every time someone books:
 * how many seats and how many are left". Web push from the admin installed
 * on the home screen (iPhone needs that since iOS 16.4).
 */
export function PushNotifications({ publicKey }: { publicKey: string | null }) {
  const [state, setState] = useState<State>("loading");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string }>();

  useEffect(() => {
    let active = true;
    const initial = detect();
    if (initial !== "off") {
      queueMicrotask(() => active && setState(initial));
      return;
    }
    navigator.serviceWorker
      .register(SW_URL, { scope: SCOPE, updateViaCache: "none" })
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => active && setState(sub ? "on" : "off"))
      .catch(() => active && setState("unsupported"));
    return () => {
      active = false;
    };
  }, []);

  async function enable() {
    if (!publicKey) return;
    setBusy(true);
    setMsg(undefined);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setState(permission === "denied" ? "denied" : "off");
        return;
      }
      const reg = await navigator.serviceWorker.register(SW_URL, {
        scope: SCOPE,
        updateViaCache: "none",
      });
      await navigator.serviceWorker.ready;
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: keyBytes(publicKey),
        }));
      const saved = await savePushSubscription(sub.toJSON(), navigator.userAgent);
      if (!saved.ok) throw new Error(saved.error);
      setState("on");
      const test = await sendTestPush();
      setMsg(
        test.ok
          ? { ok: true, text: "Listo. Te acabamos de mandar una notificación de prueba." }
          : { ok: false, text: test.error },
      );
    } catch (error) {
      setMsg({ ok: false, text: `No se pudo activar: ${(error as Error).message}` });
    } finally {
      setBusy(false);
    }
  }

  async function disable() {
    setBusy(true);
    try {
      const reg = await navigator.serviceWorker.getRegistration(SCOPE);
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await removePushSubscription(sub.endpoint);
        await sub.unsubscribe();
      }
      setState("off");
      setMsg({ ok: true, text: "Notificaciones desactivadas en este móvil." });
    } finally {
      setBusy(false);
    }
  }

  async function test() {
    setBusy(true);
    const res = await sendTestPush();
    setMsg(res.ok ? { ok: true, text: "Prueba enviada." } : { ok: false, text: res.error });
    setBusy(false);
  }

  return (
    <Panel
      title="Notificaciones en el móvil"
      description="Cada vez que alguien paga una reserva te llega un aviso al móvil: quién, cuántas plazas y cuántas quedan."
    >
      {state === "loading" && <p className="text-sm text-sc-muted-foreground">Comprobando…</p>}

      {state === "ios-install" && (
        <ol className="list-decimal space-y-1.5 pl-5 text-sm">
          <li>
            Abre esta página en <b>Safari</b> y pulsa el botón <b>Compartir</b> (el cuadrado con la
            flecha ⬆️).
          </li>
          <li>
            Elige <b>«Añadir a pantalla de inicio»</b> y pulsa <b>Añadir</b>.
          </li>
          <li>
            Abre <b>Tripcelona</b> desde el icono nuevo, entra en <b>Avisos</b> y pulsa{" "}
            <b>Activar notificaciones</b>.
          </li>
        </ol>
      )}

      {state === "unsupported" && (
        <p className="text-sm text-sc-muted-foreground">
          Este navegador no admite notificaciones. En iPhone usa Safari (iOS 16.4 o superior); en
          Android, Chrome.
        </p>
      )}

      {state === "denied" && (
        <p className="text-sm">
          Las notificaciones están bloqueadas para Tripcelona. Actívalas en{" "}
          <b>Ajustes → Notificaciones → Tripcelona</b> y vuelve a abrir esta página.
        </p>
      )}

      {state === "off" && (
        <Button onClick={enable} disabled={busy || !publicKey}>
          {busy ? "Activando…" : "Activar notificaciones en este móvil"}
        </Button>
      )}

      {state === "on" && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-success-primary">
            ✓ Activadas en este móvil
          </span>
          <Button variant="secondary" size="sm" onClick={test} disabled={busy}>
            Enviar prueba
          </Button>
          <Button variant="ghost" size="sm" onClick={disable} disabled={busy}>
            Desactivar
          </Button>
        </div>
      )}

      {msg && (
        <p
          role={msg.ok ? "status" : "alert"}
          className={
            msg.ok ? "mt-3 text-sm text-success-primary" : "mt-3 text-sm text-error-primary"
          }
        >
          {msg.text}
        </p>
      )}
    </Panel>
  );
}
