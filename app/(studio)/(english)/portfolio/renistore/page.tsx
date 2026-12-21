import ProductCase from "../../../_components/product-case";
import { caseCopy } from "../../../_lib/case-copy";
import { studioMetadata } from "../../../_lib/studio-metadata";

export const metadata = studioMetadata("en", "/portfolio/renistore", "ReniStore", caseCopy.en.store.intro);

export default function Page() {
  return <ProductCase locale="en" id="renistore" />;
}
