// Deprecated in 1.1: hidden in the editor, kept so existing projects still work. Replaced by CloseDuration.
export const config = {
  isDeprecated: true,
  returnType: "number",
  description: "Deprecated. Use CloseDuration instead.",
  params: [],
};

export const expose = true;

export default function () {
  return this._closeDuration;
}
