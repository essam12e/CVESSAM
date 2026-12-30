// كل بيانات الأعمال هنا. لإضافة عمل جديد أضف معرّف ملف Google Drive إلى القائمة المناسبة.
export const BIRTH_DATE = new Date(1999, 7, 28);
export const CAREER_START = 2020;

export const driveThumb = (id, size = 900) => `https://lh3.googleusercontent.com/d/${id}=w${size}`;
export const driveView = (id) => `https://drive.google.com/file/d/${id}/view`;
export const drivePreview = (id) => `https://drive.google.com/file/d/${id}/preview`;

// "جديد أعمالنا": the 5 newest works, newest first. Put a new work's Drive ID at the
// top of this list and the oldest one drops off automatically (only the first 5 show).
export const latestIds = [
  "1XAgf_j5g1VvELnBcrgLYekqIGK-IkaZD",
  "11ZLq8ElNX2I3uUJtjeoFo2527udigdMI",
  "1QXF0J7MtBQ0BBJ2ya3j5tJWW-4e5ogox",
  "135SEQKCehD9XlaepRoCJYjPxSd5Jiijx",
  "1GRSh_qjGDHGJm4QmbIRt9vgFyfdOzKey"
];

export const motionWorks = [
  ["1ezRal0ioC-aDM--e6ONM9kz0--oSj37s", "فيلم علامة بابلو", "PABLO Brand Film"],
  ["1XAgf_j5g1VvELnBcrgLYekqIGK-IkaZD", "توصيل الأسنان | النسخة النهائية", "Dental Tawseel | Final Cut"],
  ["11ZLq8ElNX2I3uUJtjeoFo2527udigdMI", "ماجيك ستور | ريل ٢", "Magic Store | Reel 2"],
  ["1QXF0J7MtBQ0BBJ2ya3j5tJWW-4e5ogox", "نواعم | شوقر بير", "Nawaem | Sugarbear"],
  ["135SEQKCehD9XlaepRoCJYjPxSd5Jiijx", "الكيف الأصيل", "AlKaif Al-Aseel"],
  ["1GRSh_qjGDHGJm4QmbIRt9vgFyfdOzKey", "ماجيك ستور | روايح", "Magic Store | Rawayh"],
  ["1Hd7riu3HAngNz0W4BLhbwz7XsR7IMgbb", "نواعم | حرب العناية", "Nawaem | Care Wars"],
  ["1DA9V4HwDEy1CXdEuo_gH-8mtM63gEz1w", "الكيف | شاي وقهوة", "AlKaif | Tea & Coffee"],
  ["1KcqVbCzSQrO--K1HfTEI_ZUY9Ld1xW0o", "نواعم | العناية بالبشرة", "Nawaem | Skincare"],
  ["1-tGIiR9uaWRnTkXkRA6nRxDFxBNKrCiy", "متجر الكيف", "AlKaif Store"],
  ["1GONRonFWMfbf8svojeunsC1naJT79Wbz", "إعلان الطالب الجامعي ١", "UniStudent Ad 1"],
  ["1ID7sOzQZpvXHKggzngaLnRulkzLvByhl", "إعلان الطالب الجامعي ٢", "UniStudent Ad 2"],
  ["1cUn9Ss2PchRu4ZK3WPIdrVorhH5vxCBD", "أورا للعطور", "AURA Parfums"],
  ["1Qe1cKjfieC92OWvlRAIaDStfuBpX1-jv", "لمسة ديور", "Lamsat Dior"],
  ["15VHKNBChaDuuQrBxGIbHUTl57neyEYGO", "منح الإمارات الدراسية", "UAE Scholarships"],
  ["1W-RKbjAY3J_7qh976IYR3zLQ8cDOiNyT", "ريل أعمال بابلو", "PABLO Works Reel"],
  ["1WrMmNciLNiXYDl0WoxMFu65tCfDH-XGV", "جوي جارز", "Joy Jars"],
  ["16ZxjUNv6sJQ-_9j8Hqo-WToZVFOKkKxp", "نايف تويز | جريندايزر", "Nayef Toys | Grendizer"],
  ["1UJ1Wt9NDT0wRUTM9N00j6mogzEqFLUa5", "ريل حفظ", "Hifz Reel"],
  ["1Hk6m9u3-_Utli4J_jgQuoDWZb28avjP3", "حفلة شاي يوم التأسيس", "Founding Day Tea Party"],
  ["18YcV2tdgeSH695qUvJZUMLOnnonq9lVw", "جرانولا JH", "JH Granola"],
  ["1McGzLnGknYSVHuXI45MENj45xcf15NiL", "إعلان سيراز", "Siraz Ad"],
  ["18l8CDq1ba6KXY-xP9zZ25jBcxLsDjJAb", "إعلان سهم", "Sahm Ad"],
  ["1ZbMPIQoraQP0nJF25PkGqJYkVl_sfmTz", "وصلة الشمال", "Waslat Al-Shamal"],
  ["1QabtYad80IpmQ7lPJr60LBFcjgEjNIBy", "إعلان بابلو موشن", "Pablo Motion Ad"],
  ["1AkgZm5JMLQI70mBAbN0enJYFGXcGI15l", "إعلان بابلو", "Pablo Ad"],
  ["1RA4Ecf0urIoRCrkeZBQy31qt2_6K31qT", "ماجيك ستور", "Magic Store"],
  ["1fayiYIMv4sjDiFHeapq-YYxjFdr3epUr", "المعيار الرقمي", "Al-Meyar Digital"],
  ["1Fis3TzBiI9OE_6hlqUTi5Wff5CZs3tMt", "قبس", "Qabas"],
  ["1zWdl2HRcfMCVJqD7wFnxWMw_mpu4ybdg", "ليالي جلو", "Layali Glow"],
  ["1OgmReV29VGejfmRZVUxr90TuYZLBQUL-", "توصيل الأسنان", "Dental Tawseel"],
  ["10KL5UYzlkh9D6Ux3MxtrDLqi9IRysrH0", "السرعة الرقمية", "Digital Speed"],
  ["1XXhyftlIss1wavc5wHxmMzOL1gzu7gJu", "فاصل", "Fassil"],
  ["1GejloUircVBgulH3cgE-h9GTTiV1KmXM", "بالم ويفز", "Palm Waves"],
  ["1BDu5yl6Wc6MlDqusPV51GxOAXvX82AzV", "نيلوف بلس", "NILOV Plus"],
  ["1bx9W-ffecoFsKdCfo77HjDTNKxjOHnFD", "إعلان متجر نطاق", "Nitaaq Store Ad"],
  ["1ieQ-4IQwfnhgmm7xhr2VN4AWbH1fgQ2D", "نطاق ستور", "Nitaaq Store"],
  ["1uIopLUnX1TkhtdvJpA1WHgfcgyot9OBR", "نطاق موشن", "Nitaaq Motion"],
  ["1sO4-EYrs7eY6KjP_J5e4TGf30IJ4D7Nz", "إعلان نطاق", "Nitaaq Ad"],
  ["1r9qFz6q-1Q67PlIoyFqZUPzdv0cEWpjT", "أسند لين", "Ascend Lane"],
  ["16ZlJ-8VtgoTA8Do6QzCVwWdOVFtaSHBs", "سياق", "Siyaq"],
  ["1fLVL6hlp9IQ3NNoQa3eBylMgnPuizvZs", "لاكشري", "Luxury"],
  ["1bpA5l8NrnNVFGyCY9oIrGkITKwyZqcwa", "مورف", "Morph"],
  ["1I2Pe4ymNZMQ-TSLy8Oc3uaNDeWc9KGkP", "وصول", "Wusool"],
  ["14xo6fgf_9yxYNa5V2sjx1XRhfVLh7EFd", "نيولوف", "Newlove"],
  ["1qtlng6XtKXd34LbMN9G5sK91ZlIfMpSd", "روف", "Roof"],
  ["1E_G3CK_oBc6JBQeKI_h6hCNKM4L6Gbxb", "بريق اللؤلؤ", "Pearl Glow"],
  ["1HHWI7MpnGhgH8a7eIYAJP3K4ajYyxevO", "أوريكس", "Oryx"],
  ["1ca6ziroWkAYu1je_DDj6H2sf2jIz8JUV", "إعلان موشن", "Motion Ad"]
];

export const imageIds = [
  "1xTWKt6uSJnAWX6SWa3phgrbNPftAyx56",
  "1w8V5RKlrS6uwrXCQqIcJCYP3uVz8WARh",
  "15ClUJMLvVC9ZMGRYTgXOzlkerSkZDWCD",
  "1IS5jkkJqZ0zPZSXmTnhd8YvrH257GR5y",
  "1RDK_uKAE6ke3vFZXtarJytb7lC9LUnzd",
  "1N2c0YTB-NduaCab97P48AoZEfJoar4UF",
  "1oqbid1WGwoQe9hcc_RtigJX66LarZbW3",
  "13UxsgYEwOQiCFGowZWg8M9lpn5Z3teS_",
  "1HacSNY1CIn2hxUjEB6CCF8iecuvKcy_M",
  "1q2H5WexUGilZq_zrgPNsifeU2v8062p4",
  "1Moetv9xCn9gwY91-0fXgKPWhCka-Qyxk",
  "1XIjrEbppCoAFr2PDZbrxnLj36bmwWXUn",
  "1XT970wT9trtmgFv16gIo16ec7LmWqp37",
  "1YDcgwfK0CPaQZXbiK6_tFndtd2Z3CU9m",
  "1xoct6VgdEjKTUV4ph_KpthFjq9mP3Ff-",
  "1l0aY8dcOLkutJm6QEXDwoMGcL-cVYhkh",
  "1R-dYrGlQ0VTvz8HZc2bOkXcjqj3kdEQn"
];

export const videoIds = [
  "1TN4TJXVXe3fzGkg40umQDJa_cJA7ywmQ",
  "1JHpTZOdYuzAJQYXVbLVJdexFxIrdUUSe",
  "1L2lNHyNBpvAiEEI044hHbvcv7o9HLMKI",
  "1VQc0Et6-Ug-X92VPQLIRatP44YVX8snx",
  "1kQt9f3aWGAJH0DjRZ_yr0hqfPBLOXnkW",
  "1L35JhMFZQwTfdDq4fABUH7K1WqUsTlqp",
  "1qzLHqaWAqvH5mmQDhSSHvi6ft0oVechp",
  "1fngNBBDzgZd6HyhD0zJ9YoACAmBhviKT",
  "1joqeBk6pOrmdwZg5Hyt668Rt_jq_y2gz",
  "1gu7t-fa4-2DXc4oK93xl716fiQ9iNciB",
  "1BoZml8Y-710sh0VJ59goE-f26bwVfG-o"
];

// "مختبر بابلو": websites & tools essam designed and built. Shown above the gallery.
// shot = phone screenshot in assets/lab (refreshed weekly by .github/workflows/lab-screenshots.yml),
// og = the site's own preview image, used only if the screenshot is missing.
export const labProjects = [
  {
    url: "https://j-addid.com",
    shot: "assets/lab/jaddid.jpg",
    og: "https://j-addid.com/brand/jaddid-og.png",
    name: { ar: "جَدِّد", en: "Jaddid" },
    desc: {
      ar: "منصة لإدارة اشتراكات المتاجر: تتابع مواعيد التجديد وتجهّز تذكيرات العملاء من لوحة واحدة.",
      en: "Subscription manager for online stores: track renewals and prepare customer reminders from one dashboard."
    }
  },
  {
    url: "https://trend-box.online",
    shot: "assets/lab/trendbox.jpg",
    og: "https://trend-box.online/trend-box-logo.png",
    name: { ar: "ترند بوكس", en: "Trend Box" },
    desc: {
      ar: "منصة أبحاث تسويقية تكشف الإعلانات والترندات وتتابع المنافسين على تيك توك وإنستقرام ويوتيوب.",
      en: "Marketing research platform for ads, trends and competitor tracking across TikTok, Instagram and YouTube."
    }
  },
  {
    url: "https://atbha.vercel.app/",
    shot: "assets/lab/ratbha.jpg",
    og: "https://ratbha.vercel.app/logo.png",
    name: { ar: "رتّبها", en: "Ratbha" },
    desc: {
      ar: "برنامج ويندوز يرتّب ملفاتك تلقائيًا حسب النوع أو التاريخ، مع معاينة قبل النقل وتراجع بضغطة.",
      en: "Windows app that sorts your files by type or date, with a preview before moving and one-click undo."
    }
  },
  {
    url: "https://sher-nine.vercel.app/",
    shot: "assets/lab/image-links.jpg",
    og: "",
    name: { ar: "نطاق | روابط الصور", en: "Nitaaq Image Links" },
    desc: {
      ar: "ابحث عن صورة المنتج وارفعها برابط مباشر وثابت جاهز للصق في سلة وزد وشوبيفاي.",
      en: "Find a product image and host it on a stable direct link, ready for Salla, Zid and Shopify."
    }
  },
  {
    url: "https://nitaaq-save-numbers.vercel.app/",
    shot: "assets/lab/save-numbers.jpg",
    og: "https://nitaaq-save-numbers.vercel.app/og-image.png",
    name: { ar: "نطاق | حفظ الأرقام", en: "Nitaaq Save Numbers" },
    desc: {
      ar: "إضافة كروم تستخرج الأرقام من واتساب ويب وتحفظها بأسمائك وتصدّرها VCF أو Excel.",
      en: "Chrome extension that pulls numbers from WhatsApp Web and exports them as VCF, Excel or CSV."
    }
  },
  {
    url: "https://nitaaqsearch.vercel.app/",
    shot: "assets/lab/public-search.jpg",
    og: "https://nitaaq-public-search.vercel.app/brand/social-preview.png",
    name: { ar: "نطاق | الباحث العام", en: "Nitaaq Public Search" },
    desc: {
      ar: "أداة بحث عربية تجهّز لك روابط البحث في عدة منصات بضغطة، بدون حفظ أي بيانات.",
      en: "Arabic search tool that builds search links across several platforms in one click, storing nothing."
    }
  },
  {
    url: "https://nitaaq-map.vercel.app/",
    shot: "assets/lab/nitaaq-map.jpg",
    og: "https://nitaaq-map.vercel.app/og-image.png",
    name: { ar: "نطاق ماب", en: "Nitaaq Map" },
    desc: {
      ar: "يحوّل موقعك في خرائط جوجل إلى رمز QR مؤقت تشاركه بأمان.",
      en: "Turns a Google Maps location into a temporary QR code you can share safely."
    }
  }
];

export const websites = [
  { title: "Sahel 2031", image: "assets/website-sahel.png", url: "https://sahel2031.twsaa.com/%D9%8A%D9%88%D8%AA%D9%8A%D9%88%D8%A8" },
  { title: "Atyab Alghada", image: "assets/website-atyab.png", url: "https://atyab-sa.com/" },
  { title: "ORIMA Group", image: "assets/website-orima.png", url: "https://orimagroup.com/ar" },
  { title: "RZ Store", image: "assets/website-rzstore.png", url: "https://storerz.com/" }
];

