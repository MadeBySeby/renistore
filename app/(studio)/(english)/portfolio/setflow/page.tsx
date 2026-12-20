import SetFlowCase from "../../../_components/setflow";
import { studioMetadata } from "../../../_lib/studio-metadata";
import { setflow } from "../../../_lib/setflow";

export const metadata = studioMetadata("en", setflow.link.page, setflow.title, setflow.description.en);

export default function Page() {
  return <SetFlowCase locale="en" />;
}
