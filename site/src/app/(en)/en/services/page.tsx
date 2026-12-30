import { pageMeta } from "@/lib/meta";
import ServicesView from "@/views/ServicesView";

const title = { ar: "الخدمات", en: "Services" };
const desc = { ar: "هويات، إعلانات، موشن، مونتاج، متاجر، مواقع، تطبيقات وأدوات.", en: "Identity, ads, motion, editing, stores, websites, apps and tools." };
export const metadata = pageMeta("en", "/services/", title.en, desc.en);

export default function Page() {
  return <ServicesView locale="en" />;
}
