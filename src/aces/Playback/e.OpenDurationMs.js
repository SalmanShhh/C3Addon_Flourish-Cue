export const config = {
  returnType: "number",
  description: "Current open duration in milliseconds.",
  params: [],
};

export const expose = true;

export default function () {
  return this._openDuration;
}
