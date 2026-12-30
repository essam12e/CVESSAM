import { pageMeta } from "@/lib/meta";
import WorkView from "@/views/WorkView";

const title = { ar: "الأعمال", en: "Work" };
const desc = { ar: "كل أعمال عصام حمود: موشن جرافيك، تصاميم، فيديو، ومواقع ومنتجات.", en: "All of Essam Hamood's work: motion, design, video, websites and products." };
export const metadata = pageMeta("en", "/work/", title.en, desc.en);

export default function Page() {
  return <WorkView locale="en" />;
}
