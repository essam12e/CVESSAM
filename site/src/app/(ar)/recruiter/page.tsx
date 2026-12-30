import { pageMeta } from "@/lib/meta";
import RecruiterView from "@/views/RecruiterView";

const title = { ar: "ملف مهني سريع", en: "Recruiter profile" };
const desc = { ar: "ملخص مهني قابل للطباعة لعصام حمود.", en: "A printable one-page profile of Essam Hamood." };
export const metadata = pageMeta("ar", "/recruiter/", title.ar, desc.ar);

export default function Page() {
  return <RecruiterView locale="ar" />;
}
