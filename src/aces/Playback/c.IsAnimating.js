// Deprecated in 1.1: hidden in the editor, kept so existing projects still work. Replaced by Is animating with a choice of opening, closing or both.
export const config = {
  isDeprecated: true,
  listName: "Is animating (deprecated)",
  displayText: "Is animating",
  description: "Use Is animating with a choice of opening, closing or both instead.",
  isInvertible: true,
  params: [],
};

export const expose = true;

export default function () {
  return this._phase !== "idle";
}
