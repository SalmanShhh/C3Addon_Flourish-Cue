export const config = {
  returnType: "number",
  description: "Current close duration in seconds.",
  params: [],
};

export const expose = true;

export default function () {
  return this._closeDuration / 1000;
}
