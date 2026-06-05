export const config = {
  listName: "On open started",
  displayText: "On open started",
  description:
    "Triggered when the open animation begins (after any open delay elapses). Wire Audio: Play here for frame-accurate sound.",
  isTrigger: true,
  params: [],
};

export const expose = false;

export default function () {
  return true;
}
