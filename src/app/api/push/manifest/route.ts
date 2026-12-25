/** Web app manifest of the admin ("Add to Home Screen" on the owner's phone). */
const MANIFEST = {
  name: "Tripcelona Admin",
  short_name: "Tripcelona",
  description: "Reservas y avisos de Tripcelona",
  id: "/admin",
  start_url: "/admin",
  scope: "/admin",
  display: "standalone",
  background_color: "#ffffff",
  theme_color: "#ffffff",
  icons: [
    { src: "/brand/app-icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/brand/app-icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "/brand/app-icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
};

export function GET() {
  return Response.json(MANIFEST, {
    headers: {
      "Content-Type": "application/manifest+json",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
