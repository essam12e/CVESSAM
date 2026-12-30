import { pageMeta } from "@/lib/meta";
import AboutView from "@/views/AboutView";

const title = { ar: "عني", en: "About" };
const desc = { ar: "مصمم جرافيك وموشن ومطوّر تجارب رقمية من جدة.", en: "Graphic and motion designer and digital experience developer based in Jeddah." };
export const metadata = pageMeta("ar", "/about/", title.ar, desc.ar);

export default function Page() {
  return <AboutView locale="ar" />;
}
