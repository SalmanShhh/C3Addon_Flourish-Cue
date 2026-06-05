export const config = {
  listName: "On any complete",
  displayText: "On any phase complete",
  description:
    "Triggered when either the open or close animation finishes. Check Phase expression to identify which.",
  isTrigger: true,
  params: [],
};

export const expose = false;

export default function () {
  return true;
}
