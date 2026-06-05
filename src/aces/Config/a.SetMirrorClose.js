export const config = {
  listName: "Set mirror close",
  displayText: "Set mirror close: {0}",
  description:
    "When enabled, the close animation reverses the open animation direction instead of using the configured close animation.",
  params: [
    {
      id: "enabled",
      name: "Enabled",
      desc: "Enable or disable mirror close.",
      type: "boolean",
      initialValue: "false",
    },
  ],
};

export const expose = true;

export default function (enabled) {
  this._mirrorClose = !!enabled;
}
