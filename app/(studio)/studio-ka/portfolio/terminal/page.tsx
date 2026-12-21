import { TerminalGallery } from "../../../_components/studio-pages";
import { studioCopy } from "../../../_lib/studio-copy";
import { studioMetadata } from "../../../_lib/studio-metadata";

export const metadata = studioMetadata("ka", "/portfolio/terminal", "SpaceCargo", studioCopy.ka.terminalIntro);

export default function Page() {
  return <TerminalGallery locale="ka" />;
}
