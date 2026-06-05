export const config = {
  listName: "On close complete",
  displayText: "On close complete",
  description: "Triggered when the close animation finishes and the object is in its hidden state.",
  isTrigger: true,
  params: [],
};

export const expose = false;

export default function () {
  return true;
}
