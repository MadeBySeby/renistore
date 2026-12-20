import { VizrunotCase } from "../../../_components/vizrunot";
import { studioMetadata } from "../../../_lib/studio-metadata";
import { vizrunot } from "../../../_lib/vizrunot";

export const metadata = studioMetadata("en", vizrunot.link.page, vizrunot.title, vizrunot.description.en);

export default function Page() {
  return <VizrunotCase locale="en" />;
}
