export const config = {
  returnType: "number",
  description:
    "How far the current animation is, from 0 to 1. 0 when nothing is playing or during the delay.",
  params: [],
};

export const expose = true;

export default function () {
  if (this._phase === "idle" || this._inDelay) return 0;
  return Math.min(this._elapsed / this._currentDuration, 1);
}
