import ProductCase from "../../../_components/product-case";
import { caseCopy } from "../../../_lib/case-copy";
import { studioMetadata } from "../../../_lib/studio-metadata";

export const metadata = studioMetadata("ka", "/portfolio/renistore", "ReniStore", caseCopy.ka.store.intro);

export default function Page() {
  return <ProductCase locale="ka" id="renistore" />;
}
