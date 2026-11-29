export function GET() {
  return Response.json(
    { service: "madebyseby", status: "ok" },
    { headers: { "Cache-Control": "no-store" } },
  );
}
