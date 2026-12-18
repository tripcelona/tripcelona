/** Payment statuses shown in Analítica > Pagos, in stacking order (shared by server and client). */
export type PayStatus = "succeeded" | "failed" | "refunded" | "pending";
export type HourBin = Record<PayStatus, number> & { prev: number };

export const PAY_SERIES: {
  key: PayStatus;
  es: string;
  en: string;
  color: string;
  emphasize?: boolean;
}[] = [
  { key: "succeeded", es: "Cobrados", en: "Accepted", color: "#12b76a" },
  { key: "refunded", es: "Reembolsados", en: "Refunded", color: "#f79009" },
  { key: "failed", es: "Fallidos", en: "Failed", color: "#f04438", emphasize: true },
  { key: "pending", es: "Pendientes / abandonados", en: "Pending / abandoned", color: "#98a2b3" },
];
