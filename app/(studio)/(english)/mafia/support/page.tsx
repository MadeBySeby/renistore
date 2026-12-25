import { MafiaHelp } from "../../../_components/mafia-help";
import { studioMetadata } from "../../../_lib/studio-metadata";

export const metadata = studioMetadata("en", "/mafia/support", "Mafia: Card Game | Game support", "Game support | Mafia: Card Game | Dato Sebiskveradze");

export default function Page() {
  return <MafiaHelp locale="en" page="support" />;
}
