// Deprecated in 1.1: hidden in the editor, kept so existing projects still work. Replaced by Set open or closed.
export const config = {
  isDeprecated: true,
  listName: "Snap open (deprecated)",
  displayText: "Snap to open (no animation)",
  description:
    "Use Set open or closed instead.",
  params: [],
};

export const expose = true;

export default function () {
  this._setInstantly(true);
}
