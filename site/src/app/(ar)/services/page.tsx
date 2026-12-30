import { pageMeta } from "@/lib/meta";
import ServicesView from "@/views/ServicesView";

const title = { ar: "الخدمات", en: "Services" };
const desc = { ar: "هويات، إعلانات، موشن، مونتاج، متاجر، مواقع، تطبيقات وأدوات.", en: "Identity, ads, motion, editing, stores, websites, apps and tools." };
export const metadata = pageMeta("ar", "/services/", title.ar, desc.ar);

export default function Page() {
  return <ServicesView locale="ar" />;
}
