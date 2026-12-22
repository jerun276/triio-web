import { notFound } from "next/navigation";
import { StorybookWorkbench } from "@/components/StorybookWorkbench";

export const metadata = {
  title: "Component Storybook (Dev Only) — Thriio Parts",
  robots: { index: false, follow: false },
};

export default function StorybookPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return <StorybookWorkbench />;
}
