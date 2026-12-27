import Inbox from "./inbox";

// The keyboard and page controls live in a fixed viewport. Keep the scale cap
// local to the console so it doesn't apply to the privacy notice or portfolio.
export const viewport = { maximumScale: 1 };

// Start the same authenticated GET while the client bundle is downloading.
// No message data is embedded in the static document or saved between visits.
const startInbox = `
if (/^(?:#social(?:\\/[a-f0-9]{32})?)?$/.test(location.hash)) {
  window.majaOpening = fetch("/maja/api?focus=social", {
    cache: "no-store", mode: "same-origin", redirect: "error"
  }).catch(() => null);
}`;

export default function Page() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: startInbox }} />
      <Inbox />
    </>
  );
}
