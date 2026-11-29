import { Portfolio } from "../../_components/studio-pages";
import { studioCopy } from "../../_lib/studio-copy";
import { studioMetadata } from "../../_lib/studio-metadata";

const copy = studioCopy.en;
export const metadata = studioMetadata("en", "/portfolio", copy.nav["/portfolio"], copy.portfolioIntro);

export default function Page() {
  return <Portfolio locale="en" />;
}
