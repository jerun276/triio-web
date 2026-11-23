import { AutoPartsStorefront } from "@/components/AutoPartsStorefront";
import { OEM_PARTS } from "@/data/parts";

export default function Home() {
  return <AutoPartsStorefront initialParts={OEM_PARTS} />;
}
