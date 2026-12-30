import type { SVGProps } from "react";

const base = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };

export const IconArrow = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p} className={`arrow ${p.className ?? ""}`}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const IconPlay = (p: SVGProps<SVGSVGElement>) => (<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}><path d="M7 4.5v15l13-7.5z" /></svg>);
export const IconClose = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const IconMenu = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M4 8h16M4 16h10" /></svg>);
export const IconSearch = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>);
export const IconExternal = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M14 5h5v5M19 5l-8 8M18 14v5H5V6h5" /></svg>);
export const IconDownload = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>);
export const IconCopy = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></svg>);
export const IconWhatsapp = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M4 20l1.3-4A8 8 0 1 1 8 18.8z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.3-1.9-1-0.9.8a4 4 0 0 1-2.2-2.2l.8-.9-1-1.9z" /></svg>);
export const IconMail = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>);
export const IconGrid = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><rect x="4" y="4" width="7" height="7" rx="1" /><rect x="13" y="4" width="7" height="7" rx="1" /><rect x="4" y="13" width="7" height="7" rx="1" /><rect x="13" y="13" width="7" height="7" rx="1" /></svg>);
export const IconList = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M4 6h16M4 12h16M4 18h16" /></svg>);
export const IconPrint = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M7 9V4h10v5M7 17H5v-6h14v6h-2M7 14h10v6H7z" /></svg>);
