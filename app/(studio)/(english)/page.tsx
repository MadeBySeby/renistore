import { Home } from "../_components/studio-pages";
import { studioMetadata } from "../_lib/studio-metadata";

export const metadata = studioMetadata("en", "/");

export default function Page() {
  return <Home locale="en" />;
}
