// Deprecated in 1.1: hidden in the editor, kept so existing projects still work. Replaced by On opened and On closed.
export const config = {
  isDeprecated: true,
  listName: "On any complete (deprecated)",
  displayText: "On any phase complete",
  description: "Use On opened and On closed instead.",
  isTrigger: true,
  params: [],
};

export const expose = false;

export default function () {
  return true;
}
