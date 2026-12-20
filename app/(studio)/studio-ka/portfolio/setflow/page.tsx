import SetFlowCase from "../../../_components/setflow";
import { studioMetadata } from "../../../_lib/studio-metadata";
import { setflow } from "../../../_lib/setflow";

export const metadata = studioMetadata("ka", setflow.link.page, setflow.title, setflow.description.ka);

export default function Page() {
  return <SetFlowCase locale="ka" />;
}
