import { MafiaGallery } from "../../../_components/studio-pages";
import { studioCopy } from "../../../_lib/studio-copy";
import { studioMetadata } from "../../../_lib/studio-metadata";

const copy = studioCopy.ka;
export const metadata = studioMetadata("ka", "/portfolio/mafia", "Mafia", copy.mafiaIntro);

export default function Page() {
  return <MafiaGallery locale="ka" />;
}
