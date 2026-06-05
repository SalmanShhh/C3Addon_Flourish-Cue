export const config = {
  listName: "Set open animation",
  displayText: "Set open animation {0} easing {1} duration {2} s",
  description: "Override the open animation type, easing, and duration at runtime.",
  params: [
    {
      id: "type",
      name: "Type",
      desc: "Animation type for the open phase.",
      type: "combo",
      initialValue: "scale_up",
      items: [
        { fade: "Fade" },
        { scale_up: "Scale Up" },
        { scale_down: "Scale Down" },
        { slide_left: "Slide Left" },
        { slide_right: "Slide Right" },
        { slide_up: "Slide Up" },
        { slide_down: "Slide Down" },
        { pop: "Pop" },
        { none: "None" },
      ],
    },
    {
      id: "easing",
      name: "Easing",
      desc: "Easing curve for the open animation.",
      type: "combo",
      initialValue: "back_out",
      items: [
        { linear: "Linear" },
        { ease_in: "Ease In" },
        { ease_out: "Ease Out" },
        { ease_in_out: "Ease In/Out" },
        { quadratic_out: "Quadratic Out" },
        { quartic_out: "Quartic Out" },
        { exponential_out: "Exponential Out" },
        { circular_out: "Circular Out" },
        { back_out: "Back Out" },
        { elastic_out: "Elastic Out" },
        { bounce_out: "Bounce Out" },
      ],
    },
    {
      id: "duration",
      name: "Duration (s)",
      desc: "Open animation duration in seconds.",
      type: "number",
      initialValue: "0.3",
    },
  ],
};

export const expose = true;

export default function (type, easing, duration) {
  this._openAnim = type;
  this._openEasing = easing;
  this._openDuration = Math.max(duration * 1000, 0);
}
