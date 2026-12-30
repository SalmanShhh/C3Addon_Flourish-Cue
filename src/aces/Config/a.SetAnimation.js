export const config = {
  listName: "Set animation",
  displayText: "Set {0} animation to {1} ({2}, {3} seconds)",
  description:
    "Change how the object opens, closes or both. Used from the next time it opens or closes.",
  params: [
    {
      id: "when",
      name: "When",
      desc: "Which animation to change.",
      type: "combo",
      initialValue: "opening",
      items: [
        { opening: "opening" },
        { closing: "closing" },
        { both: "opening and closing" },
      ],
    },
    {
      id: "type",
      name: "Animation",
      desc: "How the object appears or disappears. When closing, the scale animations go to small or to large instead of from it.",
      type: "combo",
      initialValue: "scale_up",
      items: [
        { fade: "Fade" },
        { scale_up: "Scale from small" },
        { scale_down: "Scale from large" },
        { slide_left: "Slide left" },
        { slide_right: "Slide right" },
        { slide_up: "Slide up" },
        { slide_down: "Slide down" },
        { pop: "Pop" },
        { none: "None (instant)" },
        { reverse_open: "Reverse of opening (closing only)" },
      ],
    },
    {
      id: "easing",
      name: "Easing",
      desc: "How the animation speeds up and slows down.",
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
      id: "seconds",
      name: "Seconds",
      desc: "How long it takes, in seconds.",
      type: "number",
      initialValue: "0.3",
    },
  ],
};

export const expose = true;

export default function (when, type, easing, seconds) {
  this._setAnimation(when, type, easing, seconds);
}
