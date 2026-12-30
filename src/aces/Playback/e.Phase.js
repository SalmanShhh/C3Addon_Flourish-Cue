export const config = {
  returnType: "string",
  description:
    "\"opening\", \"closing\", or \"idle\" when nothing is playing.",
  params: [],
};

export const expose = true;

export default function () {
  return this._phase;
}
