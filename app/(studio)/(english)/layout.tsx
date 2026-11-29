import type { ReactNode } from "react";
import StudioLayout, { baseMetadata } from "../_components/studio-layout";

export const metadata = baseMetadata;

export default function Layout({ children }: { children: ReactNode }) {
  return <StudioLayout locale="en">{children}</StudioLayout>;
}
