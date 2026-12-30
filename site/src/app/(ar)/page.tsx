import { pageMeta } from "@/lib/meta";
import Experience from "@/experience/Experience";

const title = { ar: "عصام حمود | من الخيال إلى الواقع", en: "Essam Hamood | From Imagination to Reality" };
const desc = { ar: "رحلة تفاعلية في أعمال عصام حمود: تصميم جرافيك، موشن جرافيك، متاجر، مواقع ومنتجات رقمية.", en: "An interactive journey through Essam Hamood's work: graphic design, motion, stores, websites and digital products." };
export const metadata = pageMeta("ar", "/", title.ar, desc.ar);

export default function Page() {
  return <Experience locale="ar" />;
}
