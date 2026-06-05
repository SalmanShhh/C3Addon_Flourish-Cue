export const config = {
  returnType: "number",
  description: "0–1 progress of the current animation. 0 when idle or in delay.",
  params: [],
};

export const expose = true;

export default function () {
  if (this._phase === "idle" || this._inDelay) return 0;
  return Math.min(this._elapsed / this._currentDuration, 1);
}
