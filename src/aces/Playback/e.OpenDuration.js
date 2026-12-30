export const config = {
  returnType: "number",
  description:
    "Length of the open animation in seconds, without its delay.",
  params: [],
};

export const expose = true;

export default function () {
  return this._openDuration / 1000;
}
