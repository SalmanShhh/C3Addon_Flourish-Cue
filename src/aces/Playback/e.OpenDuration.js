export const config = {
  returnType: "number",
  description: "Current open duration in seconds.",
  params: [],
};

export const expose = true;

export default function () {
  return this._openDuration / 1000;
}
