# FlourishCue - Complete Guide

**FlourishCue** is a Construct 3 behavior that gives any single object its own open and close animation. You add the behavior to a button, panel, icon, or label, pick how it should appear and disappear (type, easing, duration, and delay), and FlourishCue handles the rest. On its own it animates objects in and out with a single action. Paired with **UIDirector**, it goes further: when a screen opens or closes, every object on that layer that carries FlourishCue plays its own independent entrance or exit, and UIDirector waits for all of them to finish before the transition is considered complete. The result is per-object motion - staggered cards, popping buttons, sliding panels - without a single tween event in your event sheet.

---

## Table of Contents

1. [Core Concepts](#1-core-concepts)
2. [Project Setup](#2-project-setup)
3. [Behavior Properties](#3-behavior-properties)
4. [Animation Types](#4-animation-types)
5. [Easing Curves](#5-easing-curves)
6. [Open and Close Playback](#6-open-and-close-playback)
7. [Working With UIDirector](#7-working-with-uidirector)
8. [Delays and Staggering](#8-delays-and-staggering)
9. [Slide Distance and Mirror Close](#9-slide-distance-and-mirror-close)
10. [The Resting State](#10-the-resting-state)
11. [Reacting to Animations](#11-reacting-to-animations)
12. [Actions Reference](#12-actions-reference)
13. [Conditions Reference](#13-conditions-reference)
14. [Expressions Reference](#14-expressions-reference)
15. [Triggers Reference](#15-triggers-reference)
16. [System Use Cases](#16-system-use-cases)
17. [Game Use Cases](#17-game-use-cases)
18. [Scripting (C3 Script / JavaScript)](#18-scripting-c3-script--javascript)
19. [Save and Load](#19-save-and-load)
20. [Tips and Common Mistakes](#20-tips-and-common-mistakes)

---

## 1. Core Concepts

### The problem this addon solves

Animating UI objects in and out by hand in Construct 3 means writing the same kind of events over and over. For each object you have to:

- Remember its real resting position, size, and opacity.
- Move or shrink it off to a hidden starting state before it appears.
- Tween it back to its resting state on open, and back out on close, every tick, with the right easing.
- Track how far through the animation it is so you can fire a sound or enable a button at the right moment.
- Do the whole thing again in reverse for the close.

Multiply that by every button, panel, and icon on a screen and the event sheet fills up with fragile tween logic. Add a staggered cascade (each card appearing a fraction of a second after the last) and it gets worse.

FlourishCue replaces all of it. You add the behavior to an object, choose an **animation type**, **easing**, **duration**, and **delay**, and the object knows how to open and close itself. One action plays the animation. The behavior measures the object's resting state automatically, runs the tween every frame, and tells you exactly when each phase starts and finishes.

### Key design decisions

A few rules shape how FlourishCue behaves. Understanding them up front avoids surprises later.

- **One behavior, one object.** FlourishCue is a behavior, not a plugin. You add it to each object you want to animate, and only one copy is allowed per object. Every object animates fully independently with its own settings.
- **The resting state is captured at creation.** When the object is created, FlourishCue records its current position, size, and opacity as the **resting state** - the "fully open" target it animates toward. By default the object stays visible at that resting state, which is what you want for elements that should simply be on screen at load. For popups and dialogs that should begin closed, turn on the **Start Hidden** property and the object waits invisibly until you open it. If you move or resize the object later, you must tell FlourishCue with **Recapture resting state** (see §10).
- **FlourishCue animates real properties, not a render transform.** Opening and closing change the object's actual `X`, `Y`, `Width`, `Height`, and `Opacity`. Scale animations literally resize the object. This is what lets the motion read back through expressions and cooperate with layout, but it means objects that dislike being resized to near-zero need a fade or slide instead of a scale.
- **It is scene-graph aware.** When the object is a child in a Construct hierarchy, its position is captured and animated in the **parent's local space**. The motion is rebuilt from the parent's live transform every frame, so an object parented to a panel that uses the Anchor behavior animates correctly and consistently at any screen size or aspect ratio. See §10.
- **It speaks UIDirector's language without being tied to it.** FlourishCue exposes a small method contract (`open`, `close`, `is animating`, `finish`) that UIDirector discovers by duck typing - no hardcoded addon IDs on either side. UIDirector drives those methods during page transitions, but FlourishCue is fully usable on its own through the **Play open** and **Play close** actions.

### Key concepts at a glance

| Concept | What it means |
|---|---|
| **Resting state** | The object's real position, size, and opacity, captured at creation. This is the "open" target. See §10. |
| **Open / close** | Opening animates from the hidden start state to the resting state. Closing animates from the resting state to a hidden end state. |
| **Phase** | The behavior is always `idle`, `opening`, or `closing`. Read it with the `Phase` expression. |
| **Delay** | An optional wait before an animation visibly starts. Used to stagger objects so they cascade in. See §8. |
| **Mirror close** | Make the close reverse the open animation instead of using the configured close. See §9. |
| **UIDirector contract** | The `open`/`close` methods UIDirector calls on each FlourishCue object when a layer transitions. See §7. |

### Scenarios where this addon excels

- **Staggered menu entrances.** Give a column of buttons incrementing open delays and they cascade into view one after another, instead of all appearing at once.
- **Popping confirmation dialogs.** A dialog box that pops in with a Back Out or Elastic Out overshoot feels far more alive than a hard cut, and it is a single property change.
- **Per-object screen transitions with UIDirector.** When UIDirector opens a screen, the title slides down, the buttons pop in, and the artwork fades, each with its own timing, all coordinated automatically.
- **Frame-accurate sound on motion.** The **On open started** and **On close started** triggers fire on the exact frame the visible motion begins (after any delay), so a whoosh or click lands perfectly in sync.
- **Standalone toasts and notifications.** Without UIDirector at all, **Play open** and **Play close** drive a banner that slides in, waits, and slides out, with the close kicked off from **On open complete**.
- **Responsive layouts that still animate correctly.** Reposition an object for a new screen size, call **Recapture resting state**, and its open and close animations target the new layout instead of the old one.

---

## 2. Project Setup

### Step 1 - Install the addon

Install `salmanshh_flourishcue.c3addon` through the Construct 3 addon manager (Menu -> View -> Addon Manager -> Install new addon), then restart the editor.

### Step 2 - Add the behavior to an object

Select the UI object you want to animate (a Sprite, 9-Patch, Text, Button, or any world object). In the Properties bar, click **Behaviors**, then **Add new behavior**, and choose **FlourishCue**. Repeat for every object you want to animate. Each object gets its own independent settings.

### Step 3 - Choose the animation in the Properties bar

With the object selected, set its **Open Animation**, **Open Easing**, **Open Duration**, **Close Animation**, **Close Easing**, and **Close Duration** in the Properties bar. These are per-object: a title can slide down while a button pops. See §3 for every property.

If the object is a popup or dialog that should be invisible until you open it, also tick **Start Hidden**. Leave it off for anything that should simply be on screen when the layout loads.

> When the object is created, FlourishCue records where you placed it in the editor as its resting (open) state. By default the object stays visible at that resting state, so always-present UI works with no extra events. With **Start Hidden** on, it begins closed and waits for **Play open** (or for UIDirector to open its layer).

### Step 4a - Drive it yourself (standalone)

If you are not using UIDirector, play the animations directly from the event sheet:

```
Event: On start of layout
  Action: Panel -> FlourishCue: Play open
  // Panel animates from hidden to its resting state using its Open settings

Event: Button "Close" -> On clicked
  Action: Panel -> FlourishCue: Play close
  // Panel animates back out using its Close settings
```

### Step 4b - Let UIDirector drive it (recommended for screens)

If the object lives on a UIDirector-managed layer, you do **not** call Play open or Play close yourself. UIDirector finds every FlourishCue object on the layer and plays them automatically when the screen opens or closes:

```
Event: On start of layout
  Action: UIDirector -> Set up layer "Main Menu" as Screen
  Action: UIDirector -> Go to screen "Main Menu" (Open on top)
  // Every FlourishCue object on the "Main Menu" layer plays its open animation now
```

That is the entire setup. The next sections explain each piece in depth.

---

## 3. Behavior Properties

Set these in the Properties bar when the object carrying FlourishCue is selected. Durations and delays here are in **milliseconds**.

| Property | Type | Default | Description |
|---|---|---|---|
| **Start Hidden** | Boolean | `false` (off) | When off, the object starts visible at its resting state, ready for an entrance only if you play it open. When on, it starts in its closed pre-open pose, hidden and waiting for **Play open** (or UIDirector). Turn on for popups and dialogs. See §4. |
| **Open Animation** | Combo | `Scale Up` | The animation type played when the object opens. See §4 for what each type does. |
| **Open Easing** | Combo | `Back Out` | The easing curve applied to the open animation. See §5. |
| **Open Duration (ms)** | Integer | `300` | How long the open animation runs, in milliseconds. Minimum 0. |
| **Open Delay (ms)** | Integer | `0` | How long to wait before the open animation visibly starts. Increment this per object to stagger a page. See §8. |
| **Close Animation** | Combo | `Scale Down` | The animation type played when the object closes. See §4. |
| **Close Easing** | Combo | `Ease In` | The easing curve applied to the close animation. See §5. |
| **Close Duration (ms)** | Integer | `200` | How long the close animation runs, in milliseconds. Minimum 0. |
| **Close Delay (ms)** | Integer | `0` | How long to wait before the close animation visibly starts. |

There are two further settings that have **no Properties bar field** and are configured only at runtime through actions, because they are most useful when changed live:

| Runtime setting | Default | Set with | Description |
|---|---|---|---|
| **Slide distance** | `0` (auto) | `Set slide distance` | How far slide animations travel, in pixels. `0` means auto (object size plus a 100 px buffer). See §9. |
| **Mirror close** | `false` | `Set mirror close` | When on, closing reverses the open animation instead of using the close settings. See §9. |

> **Two unit systems, one gotcha.** The Properties bar takes durations and delays in **milliseconds**. The runtime actions **Set open animation**, **Set close animation**, and **Set delays** take them in **seconds**. So `300` in the property field and `0.3` in the action mean the same thing. See §12.

---

## 4. Animation Types

Both the open and the close animation are chosen from the same nine types. The behavior figures out a hidden "start" state for opening and a hidden "end" state for closing, then tweens between that and the resting state.

| Type | On open | On close |
|---|---|---|
| **Fade** | Opacity goes from 0 to full. Position and size do not move. | Opacity goes from full to 0. |
| **Scale Up** | Starts at near-zero size and transparent, grows to full size and opacity. | Shrinks to near-zero size and fades out. |
| **Scale Down** | Starts at double size (fully opaque), shrinks to its real size. | Grows to double size. **Opacity is not changed.** |
| **Slide Left** | Starts off to the right, slides left into place. | Continues left, off its position. |
| **Slide Right** | Starts off to the left, slides right into place. | Continues right, off its position. |
| **Slide Up** | Starts below, slides up into place. | Continues up, off its position. |
| **Slide Down** | Starts above, slides down into place. | Continues down, off its position. |
| **Pop** | Like Scale Up, but the scale gets an extra overshoot bounce regardless of the easing you choose. | Shrinks to near-zero and fades out. |
| **None** | Appears instantly at its resting state. Triggers still fire. | Disappears instantly (opacity 0). |

### How each type hides the object on close

This is the most important thing to understand about close animations, especially when using FlourishCue standalone. Different types hide the object in different ways:

- **Fade** and **None** hide by setting opacity to 0.
- **Scale Up** and **Pop** hide by shrinking to nothing *and* fading out.
- **Slide** types hide by moving the object off its position (by the slide distance, see §9). Opacity is left untouched, so the object is hidden by being out of frame, not by becoming transparent.
- **Scale Down** does **not** hide the object on its own. It grows the object to double size and leaves it fully opaque.

`Scale Down` as a close type is designed to be paired with something that hides the layer afterward - which is exactly what UIDirector does (it marks the whole layer invisible once the close finishes). If you use `Scale Down` as a close in standalone mode, the object will sit on screen at double size. For standalone closes that must visibly disappear, prefer `Fade`, `Scale Up`, `Pop`, a `Slide`, or `None`.

```
Event: On start of layout
  Action: Toast -> FlourishCue: Set close animation "Scale Up", "Ease In", 0.2
  // Standalone toast that actually disappears on close, instead of the default Scale Down
```

### Starting visible vs starting hidden

By default (**Start Hidden** off) an object begins **visible** at its resting state. That is exactly right for elements that should be on screen when the layout loads, such as a HUD. If you also play it open on the same start of layout, **Play open** resets it to the start pose first and animates it in, so a load-time entrance still works.

For a popup or dialog that must be invisible until you open it later, turn on **Start Hidden**. The object then begins in its open animation's start pose. What that looks like depends on the open type:

- **Fade**: fully transparent.
- **Scale Up** / **Pop**: shrunk to nothing and transparent.
- **Slide** types: parked off its resting position.
- **Scale Down**: at double size and fully opaque (visible, just large).
- **None**: at the resting state (fully visible).

Because **Scale Down** and **None** do not actually hide the object in their start pose, an object using one of those open types will still be seen even with **Start Hidden** on. If you need it truly invisible until opened, pick a `Fade`, `Scale Up`, `Pop`, or `Slide` open type, or call **Snap close** at the start of the layout.

---

## 5. Easing Curves

Easing controls the acceleration of the animation over its duration. The same eleven curves are available for both open and close.

| Easing | Feel | Good for |
|---|---|---|
| **Linear** | Constant speed, no acceleration. | Mechanical motion, progress bars. |
| **Ease In** | Starts slow, speeds up. | Exits that accelerate away. |
| **Ease Out** | Starts fast, slows to a stop. | General entrances; the safe default. |
| **Ease In/Out** | Slow at both ends, fast in the middle. | Smooth, balanced motion. |
| **Quadratic Out** | Gentle deceleration. | Subtle, soft entrances. |
| **Quartic Out** | Stronger deceleration than Quadratic. | Snappier soft stops. |
| **Exponential Out** | Very fast start, long gentle settle. | Motion that arrives quickly then eases. |
| **Circular Out** | Rounded deceleration. | Smooth, slightly weighty stops. |
| **Back Out** | Overshoots past the target, then settles back. | Playful entrances; the default open easing. |
| **Elastic Out** | Springs past and wobbles into place. | Bouncy, attention-grabbing pops. |
| **Bounce Out** | Bounces against the target like a dropped ball. | Cartoonish, energetic landings. |

```
Event: On start of layout
  Action: Coin -> FlourishCue: Set open animation "Pop", "Elastic Out", 0.5
  // Coin springs into view with a wobble
```

> **Pop is special.** The `Pop` type always applies its own strong overshoot to the *scale*, no matter which easing you select. The easing you choose still controls the opacity fade. If you want a controllable overshoot instead, use `Scale Up` with `Back Out` or `Elastic Out`.

---

## 6. Open and Close Playback

FlourishCue is always in one of three **phases**: `idle` (nothing happening), `opening`, or `closing`. The playback actions move it between these phases.

### Play open and Play close

**Play open** runs the open animation from the hidden start state to the resting state. **Play close** runs the close animation from the resting state to the hidden end state. These are the actions you use in standalone mode.

```
Event: Button "Open Panel" -> On clicked
  Action: Panel -> FlourishCue: Play open

Event: Button "Dismiss" -> On clicked
  Action: Panel -> FlourishCue: Play close
```

If a delay is configured, the visible motion waits for it before starting (see §8). When using UIDirector, you normally let it call open and close for you (see §7), so you would only use these actions for objects you control directly.

### Snap open and Snap close

**Snap open** places the object at its resting state instantly, with no animation, and marks it open. **Snap close** places it in its hidden end state instantly. Use these to set up a known starting state without motion, for example when restoring a screen or initializing a layout.

```
Event: On start of layout
  Action: HUD Bar -> FlourishCue: Snap open
  // HUD is present immediately, no entrance animation this time
```

### Finish animation

**Finish animation** jumps whatever is currently playing straight to its end state and fires the matching complete trigger immediately. If the animation was still waiting in its delay, the corresponding "started" trigger is fired first so your event logic stays consistent. Use it to cut a transition short, for example when the player skips quickly.

```
Event: Key "Space" -> On pressed
  Condition: Dialog -> FlourishCue: Is animating
    Action: Dialog -> FlourishCue: Finish animation
    // Player skips the intro flourish; it snaps to done and On open complete fires
```

### What happens with None

If the open type is `None`, **Play open** snaps to the resting state and fires **On open started**, **On open complete**, and **On any complete** all in the same frame. Likewise a `None` close fires its started and complete triggers together. This keeps your trigger-driven logic working whether or not an object is actually animated.

### Standalone use without UIDirector

FlourishCue is fully self-contained. UIDirector is one possible caller, not a dependency. With no UIDirector in the project at all, you drive each object yourself, and there is no behavioural difference: whether the open is started by UIDirector or by the **Play open** action, the identical animation runs and the identical triggers fire. Only the caller differs.

The whole standalone recipe is:

1. **Decide the starting state.** For anything that should be on screen at load, leave **Start Hidden** off. For a popup, dialog, toast, drawer, or anything you reveal later, turn **Start Hidden** on (or call **Snap close** on start of layout) so it waits invisibly.
2. **Open and close it with actions.** Use **Play open** to bring it in and **Play close** to send it out.
3. **React with the same triggers.** **On open started**, **On open complete**, **On close started**, and **On close complete** fire exactly as they do under UIDirector, so audio and follow-up logic wire identically.

```
Event: On start of layout
  // Toast has Start Hidden = true in the Properties bar, so it waits off screen

Event: On save complete
  Action: SaveToast -> FlourishCue: Play open

Trigger: SaveToast -> FlourishCue: On open complete
  Action: System -> Wait 1.5 seconds
  Action: SaveToast -> FlourishCue: Play close
  // A self-dismissing toast, no UIDirector involved
```

This makes FlourishCue ideal for in-game popups, tutorial callouts, floating tooltips, reward banners, confirmation toasts, and context menus - anything that appears and dismisses without being a full UIDirector page. Objects can still stagger via their open delays even when a single **Play open** kicks off a whole family of them (see §8).

> **The one rule for standalone popups:** if an object is opened *later* (on a click, a save, an enemy hit) rather than on the same start of layout, it must begin hidden. Turn on **Start Hidden**, or **Snap close** it at the start of the layout. Otherwise it sits visible at its resting state until the moment you finally play it open.

---

## 7. Working With UIDirector

FlourishCue's headline feature is per-object motion during **UIDirector** page transitions. This section explains exactly how the two cooperate.

### How the integration works

UIDirector manages whole layers (screens, popups, tooltips). FlourishCue manages individual objects. When UIDirector opens or closes a layer, it scans every instance on that layer, and for each one it checks whether any of its behaviors expose an open/close method contract. FlourishCue does, so UIDirector discovers it automatically. There are **no addon IDs to wire up** and nothing to configure on either side - putting a FlourishCue object on a UIDirector layer is all it takes.

The sequence on **open** is:

1. UIDirector makes the layer visible.
2. It collects every FlourishCue object on the layer.
3. It tells each one to play its open animation, and waits for all of them (plus its own layer-level animation) to report complete.
4. Only once every object has finished does UIDirector consider the screen open and fire its own **On opened** trigger.

The sequence on **close** mirrors this: every FlourishCue object plays its close animation, UIDirector waits for all of them to finish, then hides the layer.

```
Event: On start of layout
  Action: UIDirector -> Set up layer "Main Menu" as Screen
  Action: UIDirector -> Go to screen "Main Menu" (Open on top)
  // Title, buttons, and artwork on "Main Menu" each play their own open animation.
  // UIDirector's "On opened" fires only after the slowest one finishes.
```

### Why you do not call Play open yourself

When UIDirector owns the layer, it is the one calling open and close on each object. If you also call **Play open** manually, you fight UIDirector's coordination and its completion barrier may not line up with what is on screen. On UIDirector-managed layers, configure each object's animation (in the Properties bar or with the Set actions) and let UIDirector trigger playback.

> **Start Hidden is optional under UIDirector.** UIDirector keeps a layer hidden until it is shown, and **Play open** snaps each object to its start pose before animating, so objects open cleanly whether or not **Start Hidden** is set. Leaving it off is fine. Turning it on for dialog content is harmless and guarantees the object is never momentarily visible if the layer is briefly shown for another reason.

### FlourishCue owns its object outright

UIDirector animates the objects on a layer itself for slide and scale transitions, but it **excludes every object that carries FlourishCue** from that pass. Two systems writing one object's position is a fight nobody wins, so the rule is simple: if an object has FlourishCue, FlourishCue moves it, and UIDirector moves everything else. You never have to think about which one is in charge.

This also means FlourishCue works correctly on objects parented to a moving or anchored parent. Positions are stored parent-relative, so an object animates against wherever its parent currently is.

If UIDirector had to suspend another behavior for the transition (an **Anchor**, or a cursor behavior that owns its own position), it keeps that behavior suspended until every FlourishCue animation has finished too. An anchored panel that also pops in never has Anchor switched back on halfway through its own animation.

### Combining layer animation with object animation

UIDirector can run its own animation on the whole layer (a fade or slide of the entire screen) at the same time as each object's FlourishCue animation. Two common recipes:

- **Layer does nothing, objects do everything.** Pick *None (instant)* as the animation in UIDirector's **Set up layer** action. Each object's FlourishCue animation provides all the motion. This gives the cleanest staggered, per-object look.
- **Layer fades, objects move.** Pick *Fade* in **Set up layer** (or a shorter one with **Set animation**) and give objects slides or pops. The screen fades in as a whole while individual elements also animate.

### Skipping transitions reaches objects too

UIDirector's **Skip animation** action propagates down to FlourishCue. Naming one layer finishes that layer; leaving the layer name blank finishes everything. Any FlourishCue object that is mid-animation is snapped to its end state and its complete trigger fires, so a fast layout change leaves everything in a clean, finished state.

```
Event: On "Return to Menu" -> On clicked
  Action: UIDirector -> Skip animation of ""      // blank name = every running animation
  Action: System -> Go to layout "Menu"
  // Every in-flight FlourishCue object finishes instantly before the layout changes
```

### Staggering objects on a UIDirector screen

Because each object keeps its own open delay, you create a cascade simply by giving objects increasing delays. UIDirector opens them all at once, but each one waits out its own delay before moving. See §8 for the pattern.

---

## 8. Delays and Staggering

A **delay** is a wait inserted before the visible motion of an animation begins. The object is already in its hidden start state during the delay; nothing moves until the delay elapses. Open and close have independent delays.

### Why delays matter

The single most effective UI flourish is a **stagger**: objects entering one shortly after another rather than all together. With FlourishCue you achieve it by giving each object a slightly larger open delay than the one before. When the screen opens (whether by UIDirector or by your own Play open), every object is told to open at the same moment, but each holds for its own delay first.

```
Event: On start of layout
  Action: MenuItem1 -> FlourishCue: Set delays 0.00, 0
  Action: MenuItem2 -> FlourishCue: Set delays 0.08, 0
  Action: MenuItem3 -> FlourishCue: Set delays 0.16, 0
  Action: MenuItem4 -> FlourishCue: Set delays 0.24, 0
  // The four items cascade in 80 ms apart
```

If your menu items are instances of one object type, set the delay from their position in the list instead of writing four actions:

```
Event: On start of layout
  Action: MenuItem (for each) -> FlourishCue: Set delays (self.IID * 0.08), 0
  // Each instance waits a little longer than the previous one, using its instance index
```

### Triggers respect the delay

The **On open started** and **On close started** triggers fire on the frame the visible motion actually begins, which is *after* the delay. This is exactly what you want for sound: wire your audio to the started trigger and it lands in sync with the motion, not early during the wait.

```
Trigger: Card -> FlourishCue: On open started
  Action: Audio -> Play "card_deal" not looping
  // Plays the instant each card begins moving, perfectly staggered with the cascade
```

### The Progress expression during a delay

While an animation is waiting in its delay, the `Progress` expression returns `0`. It only begins climbing toward `1` once the visible motion starts. Keep that in mind if you drive a custom effect from progress.

---

## 9. Slide Distance and Mirror Close

These two runtime settings refine how slide and close animations behave. Neither has a Properties bar field; both are set with actions.

### Slide distance

Slide animations move the object from (or to) an off-position point. By default the distance is **auto**: the object's own width (for horizontal slides) or height (for vertical slides) plus a 100 px buffer. That guarantees the object starts and ends fully out of its resting footprint.

Override it with **Set slide distance** when you want a shorter, subtler slide or a longer, more dramatic one. Set it back to `0` to return to auto.

```
Event: On start of layout
  Action: Drawer -> FlourishCue: Set slide distance to 600
  // Drawer slides a fixed 600 px regardless of its own size

Event: On reset clicked
  Action: Drawer -> FlourishCue: Set slide distance to 0
  // Back to automatic distance
```

A short slide distance combined with a `Fade` open on a different object is a common way to get a soft "rise into place" effect.

### Mirror close

By default the close animation is whatever you set as the **Close Animation**, completely independent of the open. **Mirror close**, when enabled, ignores the close type and instead plays the close as a reverse of the **open** animation: the object retraces its entrance back to where it started hidden.

Mirror close uses the open animation's *shape and direction*, but it still uses the **close duration and close easing**. So you can have an object slide in over 0.4 s and mirror back out over a snappier 0.2 s.

```
Event: On start of layout
  Action: SidePanel -> FlourishCue: Set open animation "Slide Right", "Ease Out", 0.4
  Action: SidePanel -> FlourishCue: Set close animation "Fade", "Ease In", 0.2
  Action: SidePanel -> FlourishCue: Set mirror close: true
  // Opens by sliding in from the left; closes by sliding back out to the left
  // (the Fade close type is ignored while mirror close is on)
```

Mirror close is ideal for drawers, side panels, and anything that should visibly "go back the way it came." Turn it off to give the close its own distinct motion.

---

## 10. The Resting State

The **resting state** is the heart of how FlourishCue works: it is the object's real position, size, and opacity, and it is the target the open animation moves toward and the close animation moves away from.

### When it is captured

The resting state is recorded **once, when the object is created**, from wherever you placed and sized the object in the editor (or wherever it was created at runtime). By default the object then stays at that resting state (visible). If **Start Hidden** is on, FlourishCue instead moves it into its closed pre-open pose right away. Either way, the values you set in the Layout View are what the object animates to when it opens.

### Recapturing after you move an object

If you change the object's position, size, or opacity at runtime - for a responsive layout, a different screen size, or a dynamic position - the stored resting state is now stale, and the object would animate back to its *old* spot. Call **Recapture resting state** after repositioning to record the new values as the target.

```
Event: On window resized
  Action: Panel -> Set position to (ViewportWidth("UI") / 2, 200)
  Action: Panel -> FlourishCue: Recapture resting state
  // Panel now opens and closes around its new on-screen position
```

> Recapture from wherever the object currently is. If you call it while the object is mid-animation or in its hidden state, it will capture that transient position as the resting state, which is almost never what you want. Recapture when the object is settled at the position you want it to rest at, then snap or play as needed.

### Resting state and save games

The captured resting state is part of what FlourishCue saves, so a loaded game restores the correct open and close targets even if the object had been repositioned before saving. See §19.

---

## 11. Reacting to Animations

FlourishCue surfaces its state through triggers (for one-shot reactions), conditions (for ongoing checks), and expressions (for reading values). Together they let you keep the rest of your game in step with the motion.

### Triggers for one-shot reactions

The five triggers fire at the key moments of the lifecycle. Use them for sound, enabling and disabling controls, and chaining one animation into the next.

```
// Frame-accurate sound when motion starts
Trigger: Dialog -> FlourishCue: On open started
  Action: Audio -> Play "dialog_in"

// Enable the buttons only once the dialog has fully arrived
Trigger: Dialog -> FlourishCue: On open complete
  Action: YesButton -> Set enabled
  Action: NoButton -> Set enabled

// Clean up after the dialog has fully left
Trigger: Dialog -> FlourishCue: On close complete
  Action: System -> Destroy Dialog
```

### Conditions for ongoing checks

Use **Is animating**, **Is open**, and **Is in phase** when you need to gate logic every tick rather than react once.

```
// Block clicks while anything is still moving
Event: Button -> On clicked
  Condition: Button -> FlourishCue: Is animating [inverted]
    Action: ... handle the click ...
    // Ignored while the button is still animating in
```

### Expressions for syncing custom effects

`Progress` returns a value from `0` to `1` across the current animation. Drive any custom property from it to keep effects perfectly in time with the motion.

```
Event: Every tick
  Condition: Glow -> FlourishCue: Is animating
    Action: Glow -> Set opacity to (Glow.FlourishCue.Progress * 100)
    // A glow fades up in lockstep with the object's entrance
```

`Phase` tells you whether the current animation is `opening`, `closing`, or `idle`, useful inside the shared **On any complete** trigger to tell which phase just ended:

```
Trigger: Menu -> FlourishCue: On any complete
  Condition: Menu.FlourishCue.Phase = "idle"
    // Every completion lands in idle; read what you stored before play if you need direction
```

The duration expressions (`OpenDuration`, `OpenDurationMs`, `CloseDuration`, `CloseDurationMs`) let you read back the current timings, handy for scheduling follow-up logic exactly as long as the animation takes.

---

## 12. Actions Reference

### Playback

| Action | Description |
|---|---|
| **Play open** | Play the open animation, moving the object from its hidden start state to its resting state. For standalone use without UIDirector. |
| **Play close** | Play the close animation, moving the object from its resting state to its hidden end state. For standalone use without UIDirector. |
| **Snap open** | Instantly place the object at its resting state with no animation, and mark it open. |
| **Snap close** | Instantly place the object in its hidden end state with no animation. |
| **Finish animation** | Jump the current animation straight to its end state and fire the matching complete trigger immediately. |

### Config

| Action | Description |
|---|---|
| **Set open animation** `type, easing, duration` | Override the open type, easing, and duration at runtime. Duration is in **seconds**. |
| **Set close animation** `type, easing, duration` | Override the close type, easing, and duration at runtime. Duration is in **seconds**. |
| **Set delays** `openDelay, closeDelay` | Set the open and close delays, in **seconds**. Give objects incrementing open delays to stagger a page. |
| **Set slide distance** `pixels` | Override how far slide animations travel, in pixels. Set to `0` for auto (object size plus a 100 px buffer). |
| **Set mirror close** `enabled` | Turn mirror close on or off. When on, the close reverses the open animation instead of using the close settings. |
| **Recapture resting state** | Re-record the object's current position, size, and opacity as the resting target. Call after repositioning an object at runtime. |

> Remember the unit difference: the **Properties bar** uses milliseconds, but **Set open animation**, **Set close animation**, and **Set delays** use seconds.

---

## 13. Conditions Reference

| Condition | Description |
|---|---|
| **Is animating** | True while an open or close animation is currently running (the phase is not idle). |
| **Is open** | True when the object is at, or animating toward, its resting (open) state. |
| **Is in phase** `phase` | True when the current phase matches the chosen value: `Opening`, `Closing`, or `Idle`. |

All three conditions are invertible.

---

## 14. Expressions Reference

| Expression | Returns | Description |
|---|---|---|
| `Phase` | string | The current phase: `"opening"`, `"closing"`, or `"idle"`. |
| `Progress` | number | Progress of the current animation from `0` to `1`. Returns `0` while idle or waiting in a delay. |
| `OpenDuration` | number | The current open duration, in seconds. |
| `OpenDurationMs` | number | The current open duration, in milliseconds. |
| `CloseDuration` | number | The current close duration, in seconds. |
| `CloseDurationMs` | number | The current close duration, in milliseconds. |

---

## 15. Triggers Reference

| Trigger | Description |
|---|---|
| **On open started** | Fires when the open animation begins, after any open delay has elapsed. Wire audio here for frame-accurate sound. |
| **On open complete** | Fires when the open animation finishes and the object is at its resting state. |
| **On close started** | Fires when the close animation begins, after any close delay has elapsed. Wire audio here for frame-accurate sound. |
| **On close complete** | Fires when the close animation finishes and the object is in its hidden state. |
| **On any complete** | Fires when either the open or the close animation finishes. Check the `Phase` expression or track direction yourself to tell which. |

---

## 16. System Use Cases

These examples isolate one part of FlourishCue at a time so you can learn each subsystem before combining them.

### Playback System

Drives the open and close animations directly.

#### Use Case A - Open and close on button clicks

**Scenario:** A settings panel that opens and closes on demand, no UIDirector involved.

```
Event: Button "Settings" -> On clicked
  Action: SettingsPanel -> FlourishCue: Play open

Event: Button "Close" -> On clicked
  Action: SettingsPanel -> FlourishCue: Play close
```

#### Use Case B - Skip a flourish on demand

**Scenario:** Let the player tap to finish a slow intro animation instantly.

```
Event: Touch -> On any touch start
  Condition: IntroLogo -> FlourishCue: Is animating
    Action: IntroLogo -> FlourishCue: Finish animation
```

Tip: Finish animation also fires the complete trigger, so any logic chained to **On open complete** still runs.

### Config System

Changes animation settings at runtime.

#### Use Case A - Swap the animation for a theme

**Scenario:** A "reduced motion" accessibility option replaces flashy pops with simple fades.

```
Event: On "Reduced Motion" enabled
  Action: Dialog -> FlourishCue: Set open animation "Fade", "Ease Out", 0.15
  Action: Dialog -> FlourishCue: Set close animation "Fade", "Ease In", 0.1
```

#### Use Case B - Stagger a list at runtime

**Scenario:** Build a list of cards and stagger their entrance based on order.

```
Event: For each Card (ordered by Card.Y ascending)
  Action: Card -> FlourishCue: Set delays (loopindex * 0.06), 0

Event: (after the loop) Cards ready
  Action: Card -> FlourishCue: Play open
```

Tip: Delays are in seconds in the action. `loopindex * 0.06` spaces the cards 60 ms apart.

### State and Reaction System

Reads phase and progress, and reacts to lifecycle events.

#### Use Case A - Gate a button until its screen has arrived

**Scenario:** A Submit button should be clickable only after the panel it sits on has finished opening.

```
Trigger: CheckoutPanel -> FlourishCue: On open started
  Action: SubmitButton -> Set disabled

Trigger: CheckoutPanel -> FlourishCue: On open complete
  Action: SubmitButton -> Set enabled
```

#### Use Case B - Drive a progress-linked effect

**Scenario:** A drop shadow strengthens as a card slides in.

```
Event: Every tick
  Condition: Card -> FlourishCue: Is animating
  Condition: Card.FlourishCue.Phase = "opening"
    Action: Shadow -> Set opacity to (Card.FlourishCue.Progress * 60)
```

### UIDirector Integration System

Lets UIDirector drive per-object motion during page transitions.

#### Use Case A - Per-object entrance on a managed screen

**Scenario:** Opening the main menu animates each element independently.

```
Event: On start of layout
  Action: UIDirector -> Set up layer "Main Menu" as Screen
  Action: UIDirector -> Go to screen "Main Menu" (Open on top)
  // Title, Play button, and Settings button each play their own FlourishCue open
```

#### Use Case B - Clean instant reset before a layout change

**Scenario:** Tear everything down without leaving half-finished animations.

```
Event: On "Quit to Title" -> On clicked
  Action: UIDirector -> Skip animation of ""
  Action: System -> Go to layout "Title"
```

Tip: **Skip animation** with a blank layer name reaches every FlourishCue object on every managed layer and snaps each to its finished state.

---

## 17. Game Use Cases

Twenty standalone scenarios you can translate directly into events.

### Use Case 1 - Simplest possible entrance

**Scenario:** A logo fades in when the title screen loads.

```
Event: On start of layout
  Action: Logo -> FlourishCue: Play open
  // Logo's Open Animation is set to Fade in the Properties bar
```

---

### Use Case 2 - Pop-in confirmation dialog

**Scenario:** A "Delete save?" dialog pops in with an overshoot and closes by shrinking away.

```
// ConfirmDialog has Start Hidden = true in the Properties bar, so it waits off screen
Event: Button "Delete Save" -> On clicked
  Action: ConfirmDialog -> FlourishCue: Set open animation "Pop", "Back Out", 0.3
  Action: ConfirmDialog -> FlourishCue: Play open

Event: Button "Cancel" -> On clicked
  Action: ConfirmDialog -> FlourishCue: Play close
```

Tip: Use **On open complete** to enable the dialog's buttons so they cannot be clicked mid-pop.

---

### Use Case 3 - Staggered main menu

**Scenario:** Four menu buttons cascade into view from the bottom.

```
Event: On start of layout
  Action: MenuButton (for each) -> FlourishCue: Set open animation "Slide Up", "Back Out", 0.35
  Action: MenuButton (for each) -> FlourishCue: Set delays (MenuButton.IID * 0.09), 0
  Action: MenuButton -> FlourishCue: Play open
  // Buttons rise into place 90 ms apart
```

---

### Use Case 4 - Toast notification (standalone, self-closing)

**Scenario:** A "Game saved" banner slides in, holds briefly, then slides out on its own.

```
// Toast has Start Hidden = true, so it is invisible until the save happens
Event: On save complete
  Action: Toast -> FlourishCue: Set open animation "Slide Down", "Ease Out", 0.25
  Action: Toast -> FlourishCue: Set close animation "Slide Up", "Ease In", 0.25
  Action: Toast -> FlourishCue: Play open

Trigger: Toast -> FlourishCue: On open complete
  Action: System -> Wait 1.5 seconds
  Action: Toast -> FlourishCue: Play close
```

Tip: Chaining **Play close** off **On open complete** plus a Wait gives a self-dismissing toast with no UIDirector. Because it opens on a save event rather than on start of layout, Start Hidden is required so it does not sit visible beforehand.

---

### Use Case 5 - Side drawer with mirror close

**Scenario:** A drawer slides in from the left and slides back out the same way.

```
// Drawer has Start Hidden = true so it stays parked off screen until opened
Event: On start of layout
  Action: Drawer -> FlourishCue: Set open animation "Slide Right", "Ease Out", 0.4
  Action: Drawer -> FlourishCue: Set mirror close: true

Event: Button "Menu" -> On clicked
  Action: Drawer -> FlourishCue: Play open

Event: Button "MenuClose" -> On clicked
  Action: Drawer -> FlourishCue: Play close
  // Mirror close retraces the slide back out to the left
```

---

### Use Case 6 - Frame-accurate sound on each card

**Scenario:** A hand of cards deals out with a sound on every card.

```
Event: On deal pressed
  Action: Card (for each) -> FlourishCue: Set delays (Card.IID * 0.12), 0
  Action: Card -> FlourishCue: Play open

Trigger: Card -> FlourishCue: On open started
  Action: Audio -> Play "card_flip" not looping
  // One sound per card, exactly when it starts moving
```

---

### Use Case 7 - Per-object screen with UIDirector

**Scenario:** Opening the shop screen animates its header, grid, and footer with different motions.

#### Layer structure
```
[UI]
    [Shop]
        Header  (FlourishCue: Slide Down)
        Grid    (FlourishCue: Scale Up, open delay 0.1)
        Footer  (FlourishCue: Slide Up,  open delay 0.2)
    [Main Menu]
```

#### Event sheet
```
Event: On start of layout
  Action: UIDirector -> Set up layer "Shop" as Screen
  Action: UIDirector -> Set up layer "Main Menu" as Screen
  Action: UIDirector -> Go to screen "Main Menu" (Open on top)

Event: Button "Open Shop" -> On clicked
  Action: UIDirector -> Go to screen "Shop" (Open on top)
  // Header drops in, grid pops a beat later, footer rises last
```

---

### Use Case 8 - Gate interaction until fully open

**Scenario:** A purchase button must not be clickable while its panel is still animating in.

```
Event: PurchaseButton -> On clicked
  Condition: BuyPanel -> FlourishCue: Is open
  Condition: BuyPanel -> FlourishCue: Is animating [inverted]
    Action: ... process the purchase ...
```

Tip: Combining **Is open** with an inverted **Is animating** means "fully open and settled."

---

### Use Case 9 - Skippable intro sequence

**Scenario:** A studio logo plays a long elastic entrance; pressing any key skips to the end.

```
Event: On start of layout
  Action: StudioLogo -> FlourishCue: Set open animation "Scale Up", "Elastic Out", 1.2
  Action: StudioLogo -> FlourishCue: Play open

Event: Keyboard -> On any key pressed
  Condition: StudioLogo -> FlourishCue: Is animating
    Action: StudioLogo -> FlourishCue: Finish animation
```

---

### Use Case 10 - Reduced-motion accessibility toggle

**Scenario:** When the player enables reduced motion, all flourishes become quick fades.

```
Event: On "Reduced Motion" toggled on
  Action: UIElement (for each) -> FlourishCue: Set open animation "Fade", "Linear", 0.12
  Action: UIElement (for each) -> FlourishCue: Set close animation "Fade", "Linear", 0.1
  Action: UIElement (for each) -> FlourishCue: Set delays 0, 0
  // No stagger, no scale, no slide; just a fast fade
```

---

### Use Case 11 - Responsive reposition

**Scenario:** A panel re-centers when the window resizes and must animate around its new spot.

```
Event: On window resized
  Action: Panel -> Set position to (ViewportWidth / 2, ViewportHeight / 2)
  Action: Panel -> FlourishCue: Recapture resting state
  // Future opens and closes use the new centered position
```

---

### Use Case 12 - Snap to a known state on load

**Scenario:** When returning to a layout, the HUD should already be present with no entrance animation.

```
Event: On start of layout
  Action: HUD -> FlourishCue: Snap open
  // HUD is visible immediately; its entrance animation is skipped this time
```

---

### Use Case 13 - Sequential reveal (one after the previous finishes)

**Scenario:** A tutorial reveals three hints, each only after the previous one has fully appeared.

```
Event: On start of tutorial
  Action: Hint1 -> FlourishCue: Play open

Trigger: Hint1 -> FlourishCue: On open complete
  Action: Hint2 -> FlourishCue: Play open

Trigger: Hint2 -> FlourishCue: On open complete
  Action: Hint3 -> FlourishCue: Play open
```

Tip: Chaining on **On open complete** gives strict sequencing without timers.

---

### Use Case 14 - Progress-linked particle burst

**Scenario:** A reward icon emits more particles the further along its pop is.

```
Event: Every tick
  Condition: Reward -> FlourishCue: Is animating
  Condition: Reward.FlourishCue.Phase = "opening"
    Action: Particles -> Set rate to (Reward.FlourishCue.Progress * 200)
```

---

### Use Case 15 - Standalone close that actually disappears

**Scenario:** A popup used without UIDirector must vanish on close, not linger at double size.

```
// Popup has Start Hidden = true so it is invisible until opened
Event: On start of layout
  Action: Popup -> FlourishCue: Set close animation "Scale Up", "Ease In", 0.2
  // Scale Up close shrinks AND fades, unlike the default Scale Down which stays visible

Event: Button "Open" -> On clicked
  Action: Popup -> FlourishCue: Play open

Event: Button "X" -> On clicked
  Action: Popup -> FlourishCue: Play close
```

Tip: In standalone mode avoid `Scale Down` as a close type unless you hide the object another way, and remember to turn on Start Hidden for popups that open later.

---

### Use Case 16 - Pause menu that stops the game with UIDirector

**Scenario:** A pause menu pops in while the game freezes, using UIDirector for the layer and FlourishCue for the panel.

```
Event: On start of layout
  Action: UIDirector -> Set up layer "Pause" as Screen
  Action: UIDirector -> Set game time scale to 0 while "Pause" is open
  // PausePanel carries FlourishCue: Scale Up, Back Out

Event: Key "Escape" -> On pressed
  Action: UIDirector -> Go to screen "Pause" (Open on top)
  // Game freezes; PausePanel still pops in because UIDirector plays it on real time
```

Tip: Animations that UIDirector starts run on real time, so FlourishCue motion still plays while the game is paused. An animation you start yourself with **Play open** or **Play close** follows game time and waits until the game resumes.

---

### Use Case 17 - Different open and close personalities

**Scenario:** A reward chest bounces in dramatically but closes quietly.

```
Event: On start of layout
  Action: Chest -> FlourishCue: Set open animation "Pop", "Bounce Out", 0.6
  Action: Chest -> FlourishCue: Set close animation "Fade", "Ease In", 0.15
  Action: Chest -> FlourishCue: Set mirror close: false
```

---

### Use Case 18 - Cleanup on close complete

**Scenario:** A floating damage number animates in, then destroys itself once its close finishes.

```
Event: On enemy hit
  Action: System -> Create DamageText at (Enemy.X, Enemy.Y)
  Action: DamageText -> FlourishCue: Play open

Trigger: DamageText -> FlourishCue: On open complete
  Action: DamageText -> FlourishCue: Play close

Trigger: DamageText -> FlourishCue: On close complete
  Action: DamageText -> Destroy
```

Tip: Destroying on **On close complete** guarantees the object is fully off screen before it is removed.

---

### Use Case 19 - Mixed cascade direction

**Scenario:** A results screen where stats slide in from the left and the total slides up last.

```
Event: On results shown
  Action: StatRow (for each) -> FlourishCue: Set open animation "Slide Right", "Quartic Out", 0.3
  Action: StatRow (for each) -> FlourishCue: Set delays (StatRow.IID * 0.1), 0
  Action: StatRow -> FlourishCue: Play open
  Action: TotalRow -> FlourishCue: Set open animation "Slide Up", "Back Out", 0.4
  Action: TotalRow -> FlourishCue: Set delays 0.6, 0
  Action: TotalRow -> FlourishCue: Play open
```

---

### Use Case 20 - Read timings to schedule follow-up logic

**Scenario:** After a banner finishes opening, wait exactly as long as its own open took before auto-advancing.

```
Trigger: Banner -> FlourishCue: On open complete
  Action: System -> Wait (Banner.FlourishCue.OpenDuration) seconds
  Action: System -> Go to next scene
```

Tip: Reading `OpenDuration` keeps follow-up timing in sync even if you change the animation length later.

---

### Other game use cases

**Platformer:** Pop level-start banners in with Bounce Out and slide the HUD up from the bottom on spawn.

**Metroidvania:** Slide the map panel in from the side with mirror close, and fade ability-unlock cards in with a stagger.

**Top-down shooter:** Scale up wave-warning popups and use frame-accurate started triggers to sync alarm sounds.

**Roguelike:** Cascade the item-reward grid with incrementing delays and pop the run-summary numbers in one by one.

**JRPG:** Slide battle command menus up into place and pop damage numbers with Elastic Out for impact.

**Visual novel:** Fade character name plates in and slide the dialogue box up, gating text advance until On open complete.

**Puzzle game:** Pop the level-complete stars in sequentially using chained On open complete triggers.

**Survival crafting:** Slide the crafting drawer in with mirror close and fade recipe tooltips on hover.

**City builder:** Stagger building-info panels in and use Progress to fade a backing scrim alongside them.

**Auto battler:** Pop shop cards in with a stagger each round and snap them closed instantly between rounds with Finish animation.

**Deckbuilder:** Deal cards with a per-instance delay cascade and a flip sound on each On open started.

**Tactics game:** Slide ability popups up and scale unit-detail panels in while gameplay is paused with UIDirector's **Set game time scale while open**.

**Stealth game:** Fade alert indicators in fast with Linear easing and out just as quickly, no overshoot to distract.

**Racing game:** Slide the countdown banner down, pop the position indicator, and skip all flourishes instantly on rematch.

**Idle game:** Pop reward popups in with Back Out and let them self-close as toasts using the On open complete chain.

**Farm sim:** Slide the inventory and calendar panels in from opposite sides, each with its own easing personality.

**Rhythm game:** Keep gameplay flourishes to fast fades and reserve Elastic Out scale pops for song-select and results.

**Party game:** Pop multiple prompts in at once with staggered delays and clear them with a single Finish animation per object.

**Educational game:** Reveal lesson steps sequentially with chained On open complete triggers so each appears after the last.

**Narrative adventure:** Fade journal entries in with a gentle stagger and mirror-close the menu drawers for a tactile feel.

---

## 18. Scripting (C3 Script / JavaScript)

Every FlourishCue action, condition, and expression is exposed to script, so you can drive animations and read state from JavaScript exactly as you would from the event sheet. The five triggers are the only members not exposed (triggers are caught in the event sheet).

### Accessing the behavior

Get the instance you want, then reach its FlourishCue behavior through the behaviors map. The behavior name comes from how it appears in your project (by default `FlourishCue`), not from the addon ID.

```js
// Assume "Panel" is an object type with the FlourishCue behavior
const panel = runtime.objects.Panel.getFirstInstance();
const fc = panel.behaviors.FlourishCue;

fc.PlayOpen();
```

For a behavior on a Sprite or any world object, the same pattern applies: `instance.behaviors.FlourishCue`.

### Calling actions from script

Because the actions are exposed, the runtime copies each action function directly onto the behavior instance under a **PascalCase** name derived from its file. Calling the method has exactly the same effect as running the event sheet action. Parameter order matches the action.

| Method | Parameters |
|---|---|
| `PlayOpen` | none |
| `PlayClose` | none |
| `SnapOpen` | none |
| `SnapClose` | none |
| `FinishAnimation` | none |
| `SetOpenAnimation` | `type, easing, duration` (duration in seconds) |
| `SetCloseAnimation` | `type, easing, duration` (duration in seconds) |
| `SetDelays` | `openDelay, closeDelay` (seconds) |
| `SetSlideDistance` | `pixels` |
| `SetMirrorClose` | `enabled` (boolean) |
| `RecaptureRestingState` | none |

The `type` and `easing` arguments are the lowercase option identifiers used throughout the behavior. They are:

- **Animation type:** `"fade"`, `"scale_up"`, `"scale_down"`, `"slide_left"`, `"slide_right"`, `"slide_up"`, `"slide_down"`, `"pop"`, `"none"`.
- **Easing:** `"linear"`, `"ease_in"`, `"ease_out"`, `"ease_in_out"`, `"quadratic_out"`, `"quartic_out"`, `"exponential_out"`, `"circular_out"`, `"back_out"`, `"elastic_out"`, `"bounce_out"`.

```js
const fc = runtime.objects.Dialog.getFirstInstance().behaviors.FlourishCue;
fc.SetOpenAnimation("pop", "back_out", 0.3);
fc.SetMirrorClose(true);
fc.PlayOpen();
```

### Reading state from script

The conditions and expressions are exposed too, so you can read state by calling them as methods. Conditions return booleans; expressions return their value.

| Method | Returns | Notes |
|---|---|---|
| `IsAnimating()` | boolean | True while opening or closing. |
| `IsOpen()` | boolean | True at or animating toward the resting state. |
| `IsInPhase(phase)` | boolean | Pass `"opening"`, `"closing"`, or `"idle"`. |
| `Phase()` | string | `"opening"`, `"closing"`, or `"idle"`. |
| `Progress()` | number | `0` to `1`; `0` while idle or in a delay. |
| `OpenDuration()` | number | Open duration in seconds. |
| `OpenDurationMs()` | number | Open duration in milliseconds. |
| `CloseDuration()` | number | Close duration in seconds. |
| `CloseDurationMs()` | number | Close duration in milliseconds. |

```js
const fc = runtime.objects.Card.getFirstInstance().behaviors.FlourishCue;
if (fc.IsAnimating() && fc.Phase() === "opening") {
  console.log("Card entrance is", Math.round(fc.Progress() * 100), "% done");
}
```

### Reacting to lifecycle events from script

FlourishCue's triggers are event-sheet conditions, not DOM-style listeners. To run script when an animation completes, catch the trigger in the event sheet and call a script function from there:

```
Trigger: Panel -> FlourishCue: On open complete
  Action: (Script) onPanelOpened()
```

```js
function onPanelOpened() {
  // Safe to enable input or start dependent logic here
}
```

### Looping over instances

To animate many instances from script, iterate the object type's instances and call the exposed methods on each:

```js
export function staggerOpen(runtime) {
  const cards = runtime.objects.Card.getAllInstances();
  cards.forEach((card, i) => {
    const fc = card.behaviors.FlourishCue;
    fc.SetDelays(i * 0.08, 0); // cascade 80 ms apart
    fc.PlayOpen();
  });
}
```

### Complete example

```js
export function showDialog(runtime) {
  const dialog = runtime.objects.Dialog.getFirstInstance();
  if (!dialog) return;

  const fc = dialog.behaviors.FlourishCue;

  // Configure a playful entrance and a quick exit
  fc.SetOpenAnimation("pop", "back_out", 0.3);
  fc.SetCloseAnimation("fade", "ease_in", 0.15);
  fc.SetMirrorClose(false);

  // Play, then poll progress for a custom effect elsewhere
  fc.PlayOpen();
  return fc; // caller can read fc.Progress() / fc.IsAnimating() each tick
}
```

---

## 19. Save and Load

FlourishCue fully supports Construct 3's built-in **Save** and **Load** system. When you save the game, every FlourishCue behavior writes out its complete configuration and current open state, so a loaded game looks and behaves exactly as it did when saved.

### What gets saved

| Saved data | Why it matters |
|---|---|
| Start Hidden | Restores the configured starting mode. |
| Open and close type, easing, duration, and delay | Restores any runtime overrides made with the Set actions, not just the editor defaults. |
| Slide distance and mirror close | Restores both runtime-only settings. |
| Open state | Records whether the object was open, so it can be restored to the right state. |
| Resting position, size, and opacity | Restores the correct animation targets even if the object had been repositioned before saving. |

Because the resting state is saved, an object that was moved at runtime (for a responsive layout, say) still opens and closes around its correct on-screen position after a load, with no need to recapture.

### What is not preserved across a load

In-flight animation timing is not resumed mid-tween. After a load, snap the object to the state you want and replay if needed, rather than expecting a half-finished animation to continue from where it was.

```
Event: On load complete
  Action: Panel -> FlourishCue: Snap open
  // Put the panel into a clean, known state after loading
```

---

## 20. Tips and Common Mistakes

- **Properties are milliseconds, actions are seconds.** The Properties bar fields (Open Duration, Open Delay, etc.) are in milliseconds. The **Set open animation**, **Set close animation**, and **Set delays** actions take seconds. `300` ms equals `0.3` s.

- **Objects start visible by default; use Start Hidden for popups.** With **Start Hidden** off (the default) an object is on screen at its resting state from layout start, which is what you want for HUDs and always-present UI. Turn **Start Hidden** on for popups and dialogs so they begin closed and wait for **Play open**. If a popup is visible when it should be hidden, you most likely forgot to tick Start Hidden (or to **Snap close** it on start of layout). Note that with Start Hidden on, the `Scale Down` and `None` open types still show the object, because their start pose is not actually hidden.

- **Scale Down as a close does not hide the object.** It grows the object to double size at full opacity and relies on something else hiding it (UIDirector hides the layer for you). In standalone use, pick `Fade`, `Scale Up`, `Pop`, a `Slide`, or `None` for closes that must disappear.

- **Do not call Play open yourself on UIDirector layers.** When UIDirector owns the layer, it drives every FlourishCue object's open and close and waits for them. Calling Play open manually fights that coordination. Configure the animation and let UIDirector trigger it.

- **Recapture after moving an object.** If you reposition or resize an object at runtime, call **Recapture resting state** while it is settled at its new spot, or it will animate back to its old position. Do not recapture while the object is mid-animation or hidden.

- **Stagger with incrementing open delays.** A cascade is just each object having a slightly larger open delay than the previous one. Use the instance index (`self.IID` or `loopindex`) to set them in one action.

- **Wire sound to the started triggers.** **On open started** and **On close started** fire after any delay, on the exact frame motion begins. They are the correct place for audio so it stays in sync with a staggered entrance.

- **Pop ignores your easing for the scale.** The `Pop` type always overshoots the scale with its own curve; your chosen easing only affects the opacity fade. For a tunable overshoot, use `Scale Up` with `Back Out` or `Elastic Out`.

- **One FlourishCue per object.** The behavior allows only one instance per object. To give an object more than one motion, change its settings at runtime with the Set actions between plays.

- **Finish animation is your skip button.** It snaps the current animation to its end and fires the complete trigger, keeping any chained logic intact. UIDirector's **Skip animation** with a blank layer name does the same for every managed object at once.
