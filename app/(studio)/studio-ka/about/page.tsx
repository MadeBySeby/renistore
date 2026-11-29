import { About } from "../../_components/studio-pages";
import { studioCopy } from "../../_lib/studio-copy";
import { studioMetadata } from "../../_lib/studio-metadata";

const copy = studioCopy.ka;
export const metadata = studioMetadata("ka", "/about", copy.nav["/about"], copy.aboutIntro);

export default function Page() {
  return <About locale="ka" />;
}
