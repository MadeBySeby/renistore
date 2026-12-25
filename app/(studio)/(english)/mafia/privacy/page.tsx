import { MafiaHelp } from "../../../_components/mafia-help";
import { studioMetadata } from "../../../_lib/studio-metadata";

export const metadata = studioMetadata("en", "/mafia/privacy", "Mafia: Card Game | Privacy policy", "Privacy policy | Mafia: Card Game | Dato Sebiskveradze");

export default function Page() {
  return <MafiaHelp locale="en" page="privacy" />;
}
