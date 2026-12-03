import data from "@/data/workspaces.json";

export type Item = [string, string?];
export type Workspace = {
  slug: string;
  name: string;
  tag: string;
  option: string;
  icon: string;
  short: string;
  desc: string;
  title: string;
  why: { h: string; p: string };
  what: { h: string; p: string };
  lists: { h: string; items: Item[] }[];
};

export const SITE = "https://lpone.in";
export const ORDER = ["virtual-offices", "day-pass", "dedicated-desk", "flexi-desk", "private-offices", "remote-desk", "conference-rooms"] as const;
// offerings booked straight away in the booking flow (the rest book a free tour)
export const BOOKABLE = new Set(["day-pass", "conference-rooms"]);

const pages = data as unknown as Record<string, Workspace>;
export const getWorkspace = (slug: string): Workspace | undefined => pages[slug];
export const allWorkspaces = (): Workspace[] => ORDER.map((s) => pages[s]);

// keyword -> sprite icon for feature / audience / benefit items (title decides first)
const ICONS: [RegExp, string][] = [
  [/wi-?fi|internet|connectivity/i, "ic-wifi"],
  [/mail|courier/i, "ic-mail"],
  [/phone|call/i, "ic-phone"],
  [/meeting|conference|presentation|client/i, "ic-meeting"],
  [/address|location|presence|calicut/i, "ic-pin"],
  [/print|scan|stationery|supplies/i, "ic-printer"],
  [/secur|keycard|locker|storage|privacy|lockable|cctv/i, "ic-shield"],
  [/24\/7|anytime|hour/i, "ic-clock"],
  [/air|power|backup/i, "ic-zap"],
  [/coffee|tea|pantry|refresh/i, "ic-coffee"],
  [/registration|legal|credib|trust/i, "ic-award"],
  [/housekeep|support|assist|admin|reception/i, "ic-bell"],
  [/communit|network|collaborat|event/i, "ic-users"],
  [/seat|ergonomic|chair|comfort/i, "ic-sofa"],
  [/desk|workspace|furnish/i, "ic-desk"],
  [/international|global|expand/i, "ic-globe"],
  [/freelanc|remote|nomad|anywhere|creative|\bit\b/i, "ic-laptop"],
  [/startup|entrepreneur|business|compan|corporat|consult|team/i, "ic-briefcase"],
  [/flexib|lease|pricing|affordable|cost/i, "ic-sparkle"],
  [/professional/i, "ic-award"],
];
const match = (t: string) => ICONS.find(([re]) => re.test(t))?.[1];
export const iconFor = (title: string, desc = "") => match(title) || match(desc) || "ic-check";
