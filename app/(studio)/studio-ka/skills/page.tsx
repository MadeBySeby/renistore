import { Skills } from "../../_components/studio-pages";
import { studioCopy } from "../../_lib/studio-copy";
import { studioMetadata } from "../../_lib/studio-metadata";

const copy = studioCopy.ka;
export const metadata = studioMetadata("ka", "/skills", copy.nav["/skills"], copy.skillsIntro);

export default function Page() {
  return <Skills locale="ka" />;
}
