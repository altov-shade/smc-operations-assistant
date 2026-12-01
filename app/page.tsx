import { OpsApp } from "./_components/OpsApp";
import { loadSourceDocs } from "./_lib/sources";

export default function Page() {
  return <OpsApp docs={loadSourceDocs()} />;
}
