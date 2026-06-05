export const config = {
  returnType: "string",
  description: "Current animation phase: \"opening\", \"closing\", or \"idle\".",
  params: [],
};

export const expose = true;

export default function () {
  return this._phase;
}
