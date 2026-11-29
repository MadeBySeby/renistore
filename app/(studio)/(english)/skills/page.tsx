import { Skills } from "../../_components/studio-pages";
import { studioCopy } from "../../_lib/studio-copy";
import { studioMetadata } from "../../_lib/studio-metadata";

const copy = studioCopy.en;
export const metadata = studioMetadata("en", "/skills", copy.nav["/skills"], copy.skillsIntro);

export default function Page() {
  return <Skills locale="en" />;
}
