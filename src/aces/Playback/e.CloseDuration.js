export const config = {
  returnType: "number",
  description:
    "Length of the close animation in seconds, without its delay.",
  params: [],
};

export const expose = true;

export default function () {
  return this._closeDuration / 1000;
}
