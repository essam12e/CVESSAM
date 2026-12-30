import type { Locale } from "@/content/types";

export const locales: Locale[] = ["ar", "en"];
export const dirOf = (l: Locale) => (l === "ar" ? "rtl" : "ltr");

const ar = {
  nav: {
    experience: "التجربة",
    work: "الأعمال",
    about: "عني",
    services: "الخدمات",
    recruiter: "للتوظيف",
    contact: "تواصل",
    chapters: "الفصول",
    skip: "تخطَّ إلى الأعمال",
    skipContent: "تخطَّ إلى المحتوى",
    menu: "القائمة",
    close: "إغلاق",
    lang: "English",
    langShort: "EN",
    search: "ابحث عن مشروع أو خدمة…",
    command: "بحث سريع",
    top: "للأعلى",
    replay: "أعد التجربة",
    cv: "حمّل السيرة"
  },
  sound: { on: "الصوت شغّال", off: "الصوت مطفي", toggle: "تشغيل أو كتم الصوت" },
  quality: { label: "الجودة", high: "عالية", medium: "متوسطة", low: "خفيفة", static: "ثابتة" },
  preloader: ["نجهّز الفكرة…", "نرتّب التفاصيل…", "نضيف بعض الحركة…", "جاهز تبدأ؟"],
  gate: {
    line1: "كل شيء عظيم…",
    line2: "بدأ بفكرة.",
    withSound: "ابدأ التجربة مع الصوت",
    noSound: "ابدأ بدون صوت",
    direct: "تصفح أعمالي مباشرة"
  },
  who: {
    hello: "حيّاك، أنا عصام حمود.",
    lines: ["مصمم جرافيك وموشن جرافيك،", "ومطوّر تجارب رقمية.", "من أكثر من خمس سنوات،", "وأنا أشتغل على الأفكار،", "وأحوّلها إلى تجارب تترك أثر."],
    based: "Based in Jeddah, Saudi Arabia",
    fields: "Graphic Design · Motion Graphics · Creative Development"
  },
  pixel: { lines: ["البداية كانت بسيطة…", "لون،", "وخط،", "ومساحة فاضية.", "ومنها بدأت حكايتي مع التصميم."] },
  design: {
    lines: ["أحب التفاصيل الصغيرة.", "المسافة بين حرفين…", "توازن الألوان…", "والفرق اللي يصنعه تعديل بسيط."],
    tryColor: "جرّب لون",
    dragPoint: "اسحب نقطة المسار",
    layers: ["الخلفية", "الصورة", "الإضاءة", "الألوان", "النص", "التفاصيل"]
  },
  motion: {
    lines: ["وبعدين اكتشفت…", "إن التصميم يقدر يتحرك.", "يحكي قصة.", "ويخلّي الفكرة تنبض بالحياة."],
    showreel: "الشوريل",
    play: "شغّل",
    openAll: "كل أعمال الموشن"
  },
  code: {
    lines: ["لكن كان عندي فضول أكبر…", "كيف أخلي الأفكار اللي أصممها تشتغل؟", "كيف أحوّل التصميم إلى شيء الناس تستخدمه؟", "وهنا دخلت عالم البرمجة."],
    design: "DESIGN",
    code: "CODE",
    live: "LIVE"
  },
  store: {
    lines: ["وفي التجارة الإلكترونية…", "كل تفصيلة لها دور.", "من أول نظرة للمنتج،", "إلى آخر خطوة في الطلب."],
    desktop: "كمبيوتر",
    mobile: "جوال",
    layers: ["الهيدر", "البنر", "التصنيفات", "المنتجات", "السلة"],
    visit: "زُر المتجر"
  },
  ai: {
    lines: ["اليوم أستخدم الذكاء الاصطناعي", "كشريك في عملية الإبداع.", "أختبر أفكاري،", "وأطوّرها،", "وأبني مواقع وتطبيقات باستخدام الفايب كودينج.", "من الفكرة إلى نسخة تقدر تجربها."],
    steps: ["فكرة", "مخطط", "تصميم", "كود", "تطبيق"]
  },
  lab: { title: "مختبر المشاريع", hint: "اسحب أو مرّر عشان تشوف الكل", open: "افتح المشروع", all: "كل المشاريع" },
  tools: { title: "صندوق أدواتي", hint: "اضغط على أي أداة تشوف عمل استخدمتها فيه" },
  journey: { title: "رحلتي المهنية", lines: ["أكثر من خمس سنوات من التجربة والتعلّم.", "وكل مشروع اشتغلت عليه،", "علّمني شيء جديد."] },
  services: { title: "وش أقدر أقدّم لك؟", ask: "اطلب هذي الخدمة", examples: "شوف أمثلة" },
  future: { lines: ["ولسه عندي أفكار كثيرة.", "وتجارب أكثر ودي أعيشها.", "ويمكن المشروع الجاي…", "يكون معك."] },
  contact: {
    q: "عندك فكرة؟",
    a: "خلّنا نصنعها مع بعض.",
    whatsapp: "واتساب",
    email: "الإيميل",
    copy: "انسخ الإيميل",
    copied: "تم النسخ",
    behance: "Behance",
    allWork: "كل الأعمال",
    available: "متاح لمشاريع جديدة"
  },
  status: { live: "منشور", "in-development": "قيد التطوير", prototype: "نموذج أولي", concept: "فكرة", archived: "مؤرشف" },
  kind: { "web-app": "تطبيق ويب", "desktop-app": "برنامج كمبيوتر", extension: "إضافة متصفح", website: "موقع", store: "متجر" },
  work: {
    title: "الأعمال",
    intro: "كل أعمالي في مكان واحد: موشن، تصاميم، فيديو، ومشاريع رقمية.",
    filters: { all: "الكل", motion: "موشن جرافيك", design: "تصاميم", video: "فيديو", projects: "مواقع ومنتجات" },
    grid: "شبكة",
    list: "قائمة",
    count: "عمل",
    play: "شغّل",
    view: "اعرض",
    close: "إغلاق",
    next: "التالي",
    prev: "السابق",
    share: "انسخ الرابط",
    openDrive: "افتح في درايف"
  },
  project: {
    back: "كل الأعمال",
    role: "دوري",
    status: "الحالة",
    type: "النوع",
    tech: "التقنيات",
    visit: "جرّب المشروع",
    challenge: "التحدي",
    solution: "الحل",
    results: "النتائج",
    next: "المشروع التالي",
    similar: "مشاريع مشابهة"
  },
  about: { title: "عني", facts: { location: "الإقامة", education: "المؤهل", experience: "الخبرة", languages: "اللغات", years: "سنوات" } },
  recruiter: {
    title: "ملف مهني سريع",
    print: "اطبع أو احفظ PDF",
    summary: "مصمم جرافيك وموشن ومطوّر تجارب رقمية. أحوّل الأفكار إلى هويات وإعلانات متحركة ومتاجر ومواقع ومنتجات رقمية تشتغل، وأستخدم الذكاء الاصطناعي لتسريع العمل ورفع جودته.",
    best: "أبرز الأعمال",
    skills: "المهارات والأدوات",
    experience: "الخبرة",
    freelance: "مصمم جرافيك وموشن ومطوّر — عمل حر",
    since: "من 2020 إلى الآن"
  },
  footer: { rights: "جميع الحقوق محفوظة", made: "صُمّم وبُرمج من الصفر" }
};

type Dict = typeof ar;

const en: Dict = {
  nav: {
    experience: "Experience",
    work: "Work",
    about: "About",
    services: "Services",
    recruiter: "Recruiters",
    contact: "Contact",
    chapters: "Chapters",
    skip: "Skip to work",
    skipContent: "Skip to content",
    menu: "Menu",
    close: "Close",
    lang: "العربية",
    langShort: "ع",
    search: "Search a project or service…",
    command: "Quick search",
    top: "Top",
    replay: "Replay the experience",
    cv: "Download CV"
  },
  sound: { on: "Sound on", off: "Sound off", toggle: "Toggle sound" },
  quality: { label: "Quality", high: "High", medium: "Medium", low: "Light", static: "Static" },
  preloader: ["Shaping the idea…", "Arranging the details…", "Adding some motion…", "Ready to start?"],
  gate: {
    line1: "Every great thing…",
    line2: "started as an idea.",
    withSound: "Start with sound",
    noSound: "Start without sound",
    direct: "Go straight to my work"
  },
  who: {
    hello: "Hi, I'm Essam Hamood.",
    lines: ["A graphic and motion designer,", "and a digital experience developer.", "For more than five years,", "I've been working on ideas,", "and turning them into experiences that leave a mark."],
    based: "Based in Jeddah, Saudi Arabia",
    fields: "Graphic Design · Motion Graphics · Creative Development"
  },
  pixel: { lines: ["It started simple…", "a colour,", "a line,", "and empty space.", "That's where my story with design began."] },
  design: {
    lines: ["I love the small details.", "The space between two letters…", "the balance of colours…", "and the difference a small tweak makes."],
    tryColor: "Try a colour",
    dragPoint: "Drag the path point",
    layers: ["Background", "Image", "Light", "Colour", "Type", "Details"]
  },
  motion: {
    lines: ["Then I found out…", "that design can move.", "It can tell a story.", "And bring an idea to life."],
    showreel: "Showreel",
    play: "Play",
    openAll: "All motion work"
  },
  code: {
    lines: ["But I was even more curious…", "how do I make my designs actually work?", "How do I turn design into something people use?", "That's how I got into code."],
    design: "DESIGN",
    code: "CODE",
    live: "LIVE"
  },
  store: {
    lines: ["In e-commerce…", "every detail has a job.", "From the first look at a product,", "to the last step of the order."],
    desktop: "Desktop",
    mobile: "Mobile",
    layers: ["Header", "Banner", "Categories", "Products", "Cart"],
    visit: "Visit the store"
  },
  ai: {
    lines: ["Today I use AI", "as a partner in the creative process.", "I test my ideas,", "develop them,", "and build websites and apps through vibe coding.", "From an idea to a version you can try."],
    steps: ["Idea", "Wireframe", "Design", "Code", "App"]
  },
  lab: { title: "Project Lab", hint: "Drag or scroll to see them all", open: "Open project", all: "All projects" },
  tools: { title: "My toolbox", hint: "Tap a tool to see work made with it" },
  journey: { title: "My journey", lines: ["More than five years of practice and learning.", "And every project I worked on", "taught me something new."] },
  services: { title: "What can I do for you?", ask: "Ask about this", examples: "See examples" },
  future: { lines: ["I still have plenty of ideas.", "And more things I want to try.", "And maybe the next project…", "is with you."] },
  contact: {
    q: "Got an idea?",
    a: "Let's make it together.",
    whatsapp: "WhatsApp",
    email: "Email",
    copy: "Copy email",
    copied: "Copied",
    behance: "Behance",
    allWork: "All work",
    available: "Available for new projects"
  },
  status: { live: "Live", "in-development": "In development", prototype: "Prototype", concept: "Concept", archived: "Archived" },
  kind: { "web-app": "Web app", "desktop-app": "Desktop app", extension: "Browser extension", website: "Website", store: "Online store" },
  work: {
    title: "Work",
    intro: "All my work in one place: motion, design, video and digital projects.",
    filters: { all: "All", motion: "Motion Graphics", design: "Design", video: "Video", projects: "Web & Products" },
    grid: "Grid",
    list: "List",
    count: "works",
    play: "Play",
    view: "View",
    close: "Close",
    next: "Next",
    prev: "Previous",
    share: "Copy link",
    openDrive: "Open in Drive"
  },
  project: {
    back: "All work",
    role: "My role",
    status: "Status",
    type: "Type",
    tech: "Technologies",
    visit: "Try the project",
    challenge: "Challenge",
    solution: "Solution",
    results: "Results",
    next: "Next project",
    similar: "Similar projects"
  },
  about: { title: "About", facts: { location: "Based in", education: "Education", experience: "Experience", languages: "Languages", years: "years" } },
  recruiter: {
    title: "Quick professional profile",
    print: "Print or save as PDF",
    summary: "Graphic and motion designer and digital experience developer. I turn ideas into identities, animated ads, online stores, websites and working digital products, using AI to work faster and better.",
    best: "Selected work",
    skills: "Skills & tools",
    experience: "Experience",
    freelance: "Graphic & Motion Designer and Developer — Freelance",
    since: "2020 – present"
  },
  footer: { rights: "All rights reserved", made: "Designed and coded from scratch" }
};

export const dict = { ar, en } as const;
export type { Dict };
export const t = (l: Locale) => dict[l];
export const localePath = (l: Locale, path = "/") => {
  const p = path.startsWith("/") ? path : `/${path}`;
  return l === "ar" ? p : `/en${p === "/" ? "/" : p}`;
};
