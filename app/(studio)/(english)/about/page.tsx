import { About } from "../../_components/studio-pages";
import { studioCopy } from "../../_lib/studio-copy";
import { studioMetadata } from "../../_lib/studio-metadata";

const copy = studioCopy.en;
export const metadata = studioMetadata("en", "/about", copy.nav["/about"], copy.aboutIntro);

export default function Page() {
  return <About locale="en" />;
}
