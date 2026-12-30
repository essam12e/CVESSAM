import { pageMeta } from "@/lib/meta";
import ContactView from "@/views/ContactView";

const title = { ar: "تواصل", en: "Contact" };
const desc = { ar: "عندك فكرة؟ خلّنا نصنعها مع بعض.", en: "Have an idea? Let's create it together." };
export const metadata = pageMeta("en", "/contact/", title.en, desc.en);

export default function Page() {
  return <ContactView locale="en" />;
}
