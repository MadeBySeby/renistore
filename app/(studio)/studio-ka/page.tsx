import { Home } from "../_components/studio-pages";
import { studioMetadata } from "../_lib/studio-metadata";

export const metadata = studioMetadata("ka", "/");

export default function Page() {
  return <Home locale="ka" />;
}
