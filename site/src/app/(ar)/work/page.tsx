import { pageMeta } from "@/lib/meta";
import WorkView from "@/views/WorkView";

const title = { ar: "الأعمال", en: "Work" };
const desc = { ar: "كل أعمال عصام حمود: موشن جرافيك، تصاميم، فيديو، ومواقع ومنتجات.", en: "All of Essam Hamood's work: motion, design, video, websites and products." };
export const metadata = pageMeta("ar", "/work/", title.ar, desc.ar);

export default function Page() {
  return <WorkView locale="ar" />;
}
