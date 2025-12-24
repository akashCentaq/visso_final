export type ViewType = "calendar" | "board";

export const floatingTabs = [
  {
    id: 0,
    label: "Calendar",
    view: "calendar" as ViewType,
  },
  {
    id: 1,
    label: "Board",
    view: "board" as ViewType,
  },
];

export const inboxToggle = {
  id: "inbox",
  label: "Inbox",
  defaultActive: false, // Sidebar collapsed by default
};