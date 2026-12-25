import { MafiaHelp } from "../../../_components/mafia-help";
import { studioMetadata } from "../../../_lib/studio-metadata";

export const metadata = studioMetadata("ka", "/mafia/privacy", "Mafia: Card Game | კონფიდენციალურობის პოლიტიკა", "კონფიდენციალურობის პოლიტიკა | Mafia: Card Game | Dato Sebiskveradze");

export default function Page() {
  return <MafiaHelp locale="ka" page="privacy" />;
}
