# FlourishCue Guide

FlourishCue gives any object an open and a close animation. Add the behavior to a popup, panel, button, card or label, pick how it should appear and disappear in the Properties bar, and use two actions: **Open** and **Close**. FlourishCue does the fading, scaling and sliding, hides the object when it is closed, and tells your events when it has finished. Together with **UIDirector** you do not even need those two actions: when a screen opens or closes, every object on it plays its own animation, and UIDirector waits for the slowest one.

**See it working:** open one of the example projects. Each layout shows one thing and has its own short event sheet, so you can copy the part you need.

| Example | Addons you need |
|---|---|
| `examples/FlourishCue Examples.c3p` | FlourishCue only |
| `examples/FlourishCue with UI Addons Examples.c3p` | FlourishCue, UIDirector, ButtonKit, Menu Navigator and Virtual Cursor |

| FlourishCue Examples | FlourishCue with UI Addons Examples |
|---|---|
| ![Contents page with nine numbered buttons, one for each feature](examples/screenshots/contents.png) | ![Contents page with buttons for screens, pause menu, keyboard and gamepad, and virtual cursor](examples/screenshots/ui-contents.png) |

**Updating from 1.0?** Several actions have plainer names now. See [Coming from an Earlier Version](#22-coming-from-an-earlier-version).

## Table of Contents

1. [Scenarios Where This Addon Excels](#1-scenarios-where-this-addon-excels)
2. [Core Concepts](#2-core-concepts)
3. [Project Setup](#3-project-setup)
4. [Behavior Properties](#4-behavior-properties)
5. [Opening and Closing](#5-opening-and-closing)
6. [Choosing an Animation](#6-choosing-an-animation)
7. [Choosing an Easing](#7-choosing-an-easing)
8. [Opening Objects One After Another](#8-opening-objects-one-after-another)
9. [Slides and Drawers](#9-slides-and-drawers)
10. [Moving or Resizing the Object](#10-moving-or-resizing-the-object)
11. [Reacting to Animations](#11-reacting-to-animations)
12. [Working with UIDirector, ButtonKit, Menu Navigator and Virtual Cursor](#12-working-with-uidirector-buttonkit-menu-navigator-and-virtual-cursor)
13. [Actions Reference](#13-actions-reference)
14. [Conditions Reference](#14-conditions-reference)
15. [Expressions Reference](#15-expressions-reference)
16. [Triggers Reference](#16-triggers-reference)
17. [System Use Cases](#17-system-use-cases)
18. [Game Use Cases](#18-game-use-cases)
19. [Scripting](#19-scripting)
20. [Saving and Loading](#20-saving-and-loading)
21. [Tips and Common Mistakes](#21-tips-and-common-mistakes)
22. [Coming from an Earlier Version](#22-coming-from-an-earlier-version)

---

## 1. Scenarios Where This Addon Excels

- **Popups and dialogs.** A window pops in when it is needed and shrinks away when the player closes it.
- **Menus that build up.** Buttons, cards or list rows appear one after another with a single action.
- **Messages that hide themselves.** "Game saved" slides in, waits a second, slides out and is destroyed.
- **Drawers.** An inventory slides in from the edge and goes back the way it came, with its handle still on screen.
- **Whole screens with UIDirector.** The title slides down, the buttons pop in and the artwork fades, each with its own timing, without any Open or Close events.
- **Sounds that match the movement.** Every card in a hand plays its sound at the moment it starts to move.

---

## 2. Core Concepts

### The problem this addon solves

To animate a popup by hand you need tweens for its size, position and opacity, a second set for closing, a variable that remembers whether it is open, events that hide it at the end, and extra care for the player who closes it while it is still opening. Then you need all of that again for the next object.

With FlourishCue, a complete popup is this:

```
// Popup has Start Hidden turned on in the Properties bar
Event: OpenButton -> On clicked
  Action: Popup -> FlourishCue: Open

Event: CloseButton -> On clicked
  Action: Popup -> FlourishCue: Close
```

### Key design decisions

- **You design the open look.** Place the object in the layout exactly as it should look when it is open. FlourishCue works out the closed look from the animation you pick.
- **FlourishCue owns the movement.** While an animation plays, it sets the object's position, size and opacity. Do not tween the same object at the same time.
- **A closed object is invisible, not destroyed.** It keeps its variables and can be opened again.
- **It works alone.** The other UI addons are optional. If they are there, they find FlourishCue by themselves.

### Key concepts at a glance

| Term | Meaning |
|---|---|
| **Open** | The object is shown the way you placed it in the layout. |
| **Closed** | The object has been animated away and is invisible. |
| **Open position** | The position, size and opacity the object has when it is open. Taken from the layout when the object is created. |
| **Easing** | How an animation speeds up and slows down. |
| **Delay** | How long the object waits before its animation starts. |

---

## 3. Project Setup

### Step 1: Install the addon

In Construct 3, open **Menu > View > Addon manager**, choose **Install new addon** and pick the `.c3addon` file. Restart Construct when it asks.

### Step 2: Add the behavior

Select the object, click **Behaviors** in the Properties bar, and add **FlourishCue**. Each object can have it once.

### Step 3: Set it up

Place the object where it should be when it is open. Then choose an **Open Animation** and a **Close Animation** in the Properties bar.

- For something you open later, such as a popup, turn on **Start Hidden**.
- For something that is on screen from the start, leave it off.

### Step 4: Open and close it

```
Event: Keyboard -> On I pressed
  Action: Inventory -> FlourishCue: Toggle open
  // Opens the inventory if it is closed, closes it if it is open
```

If the object is on a UIDirector layer, skip this step. UIDirector opens and closes it for you, see [section 12](#12-working-with-uidirector-buttonkit-menu-navigator-and-virtual-cursor).

---

## 4. Behavior Properties

The properties use **milliseconds** (1000 = 1 second). The actions use **seconds**.

| Property | Type | Default | Description |
|---|---|---|---|
| **Start Hidden** | Check | Off | Start closed, for things you open later such as a popup. |
| **Open Animation** | Combo | Scale from small | How the object appears. See [section 6](#6-choosing-an-animation). |
| **Open Easing** | Combo | Back Out | How the open animation speeds up and slows down. See [section 7](#7-choosing-an-easing). |
| **Open Duration (ms)** | Integer | 300 | Length of the open animation. |
| **Open Delay (ms)** | Integer | 0 | Wait before the open animation starts. |
| **Close Animation** | Combo | Scale to small | How the object disappears. Has one extra choice, **Reverse of opening**. |
| **Close Easing** | Combo | Ease In | How the close animation speeds up and slows down. |
| **Close Duration (ms)** | Integer | 200 | Length of the close animation. |
| **Close Delay (ms)** | Integer | 0 | Wait before the close animation starts. |
| **Slide Distance (px)** | Integer | 0 | How far the slide animations move the object. 0 = automatic: its size plus 100 pixels. |
| **Hide When Closed** | Check | On | Make the object invisible once it is closed. Turn off for a drawer that should stay partly on screen. |

---

## 5. Opening and Closing

### Open, Close and Toggle open

**Open** shows the object with its open animation. **Close** hides it with its close animation. **Toggle open** does whichever is needed, so one button or key can do both.

![A card with buttons for Open, Close, Toggle open and Skip](examples/screenshots/open-and-close.png)

*Layout "1. Open and close" in `FlourishCue Examples.c3p`*

```
Event: MapButton -> On clicked
  Action: Map -> FlourishCue: Toggle open
```

You can use these actions at any moment:

| If the object is... | Open | Close |
|---|---|---|
| closed | opens | does nothing |
| opening | carries on | turns back from where it is |
| open | plays the open animation again | closes |
| closing | turns back from where it is | carries on |

To avoid replaying the animation of an object that is already open, add an inverted **Is open** condition.

### Set open or closed

**Set open or closed** shows or hides the object at once, without an animation and without triggers. Use it to put things in place at the start of a layout.

```
Event: System -> On start of layout
  Action: Hud -> FlourishCue: Set open (no animation)
```

### Skip animation

**Skip animation** jumps to the end of the animation that is playing, including its delay. **On opened** or **On closed** still triggers, so nothing that waits for it gets stuck.

```
Event: Keyboard -> On any key pressed
  Action: Logo -> FlourishCue: Skip animation
```

### While the game is paused

At time scale 0 everything in Construct stops, and that includes animations you start with **Open** or **Close**. Give the objects of the menu their own time scale to keep them moving:

![A pause window that opened while the ball behind it stands still](examples/screenshots/pause-menu.png)

*Layout "8. Pause menu" in `FlourishCue Examples.c3p`*

```
Event: System -> On start of layout
  Action: System -> Set object time scale of PausePanel to 1

Event: PauseButton -> On clicked
  Action: System -> Set time scale to 0
  Action: PausePanel -> FlourishCue: Open
```

You do not need this with UIDirector. Animations that UIDirector starts run on real time.

---

## 6. Choosing an Animation

The layout **Animations** in the example project shows them side by side.

![Eight cards caught halfway through eight different open animations](examples/screenshots/animations.png)

| Animation | Opening | Closing | Good for |
|---|---|---|---|
| **Fade** | Fades in | Fades out | Text, dark backgrounds, quiet elements |
| **Scale from small** / **Scale to small** | Grows from nothing and fades in | Shrinks to nothing and fades out | Buttons, cards, panels |
| **Scale from large** / **Scale to large** | Shrinks from double size | Grows to double size, then disappears | Stamps, titles, impact |
| **Slide left** | Enters moving left | Leaves moving left | Pages, side panels |
| **Slide right** | Enters moving right | Leaves moving right | Pages, side panels |
| **Slide up** | Enters moving up | Leaves moving up | Messages, bottom bars |
| **Slide down** | Enters moving down | Leaves moving down | Banners, top bars |
| **Pop** | Grows a little too big, then settles | Same as Scale to small | Rewards, dialogs |
| **None (instant)** | Appears at once | Disappears at once | Objects that only need a delay or the triggers |
| **Reverse of opening** | (closing only) | Plays the open animation backwards | Drawers, anything that should go back the way it came |

Things to know:

- A slide is named after the **direction of movement**. **Slide right** enters from the left. When closing it keeps going right. To send it back to the left, use **Reverse of opening**.
- Slides and **Scale from large** do not fade.
- **Pop** always grows with its own overshoot. The easing only changes its fade. For an overshoot you can choose, use **Scale from small** with Back Out or Elastic Out.
- Use **Fade** or a slide for Text objects. Scaling a Text object changes its box, not its letters.

### Changing the animation in events

**Set animation** changes how the object opens, closes or both, together with the easing and the length. It is used from the next time the object opens or closes.

```
Event: System -> On start of layout
  Action: Chest -> FlourishCue: Set opening animation to Pop (Back Out, 0.4 seconds)
  Action: Chest -> FlourishCue: Set closing animation to Fade (Linear, 0.15 seconds)
```

Changes made with actions belong to that instance. When a layout starts again, its objects start with their properties again.

---

## 7. Choosing an Easing

An **easing** decides how an animation speeds up and slows down. The layout **Easings** in the example project shows them side by side.

![Eleven dots at the same moment of the same slide, each at a different place because of its easing](examples/screenshots/easings.png)

| Easing | Feels like |
|---|---|
| **Linear** | The same speed all the way. Best for fades. |
| **Ease In** | Starts slowly, ends fast. The usual choice for closing. |
| **Ease Out** | Starts fast, ends slowly. A safe choice for opening. |
| **Ease In/Out** | Slow at both ends. |
| **Quadratic Out**, **Quartic Out**, **Exponential Out**, **Circular Out** | Like Ease Out, from gentle (Quadratic) to very sharp (Exponential). |
| **Back Out** | Goes a little too far, then settles. |
| **Elastic Out** | Swings around the end like a spring. Give it 0.6 seconds or more. |
| **Bounce Out** | Bounces at the end like a ball. Give it 0.5 seconds or more. |

```
Event: System -> On start of layout
  Action: Trophy -> FlourishCue: Set opening animation to Scale from small (Elastic Out, 0.9 seconds)
```

A good starting point for menus is 0.2 to 0.35 seconds for opening and a little less for closing.

---

## 8. Opening Objects One After Another

Give each object a slightly longer **delay** and open them all at once. One action does this for a whole group, because `Self.IID` is 0 for the first instance, 1 for the second, and so on.

![Ten cards appearing in turn, the last ones still on their way](examples/screenshots/one-after-another.png)

*Layout "4. One after another" in `FlourishCue Examples.c3p`*

```
Event: System -> On start of layout
  Action: Card -> FlourishCue: Set opening delay to Self.IID * 0.08 seconds
  Action: Card -> FlourishCue: Open
  // The cards open 0.08 seconds apart
```

For different objects, set **Open Delay (ms)** in the Properties bar instead: 0 for the panel, 150 for the title, 300 for the button.

During the delay:

- the object stays invisible (if **Hide When Closed** is on)
- **On opening** has not triggered yet. It triggers when the object starts to move
- **Is animating** is already true, and `Progress` is 0

For closing, use a short delay or none. Players want a menu to go away quickly.

```
Event: CloseButton -> On clicked
  Action: Card -> FlourishCue: Set closing delay to Self.IID * 0.03 seconds
  Action: Card -> FlourishCue: Close
```

---

## 9. Slides and Drawers

**Slide Distance** is how far a slide moves the object. At 0 it is automatic: the width or height of the object plus 100 pixels. That is enough for an object near the edge of the screen. For an object in the middle, enter a longer distance if it should come from outside the screen.

```
Event: System -> On start of layout
  Action: Banner -> FlourishCue: Set slide distance to 400 pixels
```

### A drawer with a handle

| Closed | Open |
|---|---|
| ![Closed drawer with only its handle on screen](examples/screenshots/drawer-closed.png) | ![Open drawer with an inventory](examples/screenshots/drawer-open.png) |

*Layout "7. Drawer" in `FlourishCue Examples.c3p`*

A drawer that stays partly on screen needs four properties and one event. This one is 260 pixels wide and stands at the left edge:

| Property | Value | Why |
|---|---|---|
| **Start Hidden** | On | It starts closed. |
| **Open Animation** | Slide right | It comes in from the left. |
| **Close Animation** | Reverse of opening | It goes back to the left. |
| **Slide Distance (px)** | 220 | 40 pixels less than its width, so 40 pixels stay on screen. |
| **Hide When Closed** | Off | Those 40 pixels stay visible. |

```
Event: Touch -> On touched Drawer
  Action: Drawer -> FlourishCue: Toggle open
```

---

## 10. Moving or Resizing the Object

FlourishCue remembers the **open position** when the object is created. If your events move or resize the object later, use **Update open position** right after. Otherwise the next animation takes the object back to where it was.

![A card that opened where the player clicked](examples/screenshots/moving.png)

*Layout "9. Moving an object" in `FlourishCue Examples.c3p`*

```
Event: Touch -> On any touch start
  Action: Tooltip -> FlourishCue: Set closed (no animation)
  Action: Tooltip -> Set position to (Touch.X, Touch.Y)
  Action: Tooltip -> FlourishCue: Update open position
  Action: Tooltip -> FlourishCue: Open
```

- In the event sheet the action reads "Use the current position and size when open".
- It works while the object is open and while it is closed. Only what you changed is taken over, so a closed object does not become a tiny or transparent open one.
- Avoid it while an animation is playing.
- An object made with **Create object** does not need it. Its open position is where you create it.
- A **child in a hierarchy** remembers its place relative to its parent. If the parent moves, the child follows and nothing needs updating.

---

## 11. Reacting to Animations

### Triggers

| Trigger | When | Use it for |
|---|---|---|
| **On opening** | The open animation starts, after its delay | Sounds |
| **On opened** | The open animation has finished | The next step, a timer |
| **On closing** | The close animation starts, after its delay | Sounds |
| **On closed** | The close animation has finished and the object is hidden | Destroying the object, going to another layout |

```
Event: Card -> FlourishCue: On opening
  Action: Audio -> Play "card" not looping
  // One sound per card, exactly when it starts to move
```

### Conditions

**Is open** is true while the object is open or opening. Invert it for closed or closing. **Is animating** checks for opening, closing, either of them, or neither.

```
Event: BuyButton -> On clicked
  Condition: Shop -> FlourishCue: Is open
  Condition: Shop -> FlourishCue: Is not animating
    Action: System -> Subtract 100 from Coins
```

### Animating something else along

`Progress` goes from 0 to 1 during an animation. It is 0 when nothing is playing.

```
Event: Panel -> FlourishCue: Is opening
  Action: Glow -> Set opacity to Panel.FlourishCue.Progress * 100
```

---

## 12. Working with UIDirector, ButtonKit, Menu Navigator and Virtual Cursor

There is nothing to connect. Put the behaviors on your objects and the addons find each other.

| Addon | What happens |
|---|---|
| **UIDirector** | Opens and closes the FlourishCue objects of a screen or popup and waits for them. |
| **ButtonKit** | Waits while FlourishCue animates a button, so hover and press effects do not fight with it. |
| **Menu Navigator** (called UIForge before version 1.4) | Moves the focus to the buttons of the screen that opened. Works with FlourishCue on the buttons. |
| **Virtual Cursor** | Can press the buttons once they have opened. |

### UIDirector: how it works

UIDirector manages whole layers, FlourishCue manages single objects. When UIDirector opens a layer:

1. It makes the layer visible.
2. It opens every FlourishCue object on the layer at the same moment.
3. Each object waits for its own delay and plays its own animation.
4. Only once every object has finished does UIDirector consider the screen open and fire its own **On opened** trigger.

Closing works the same way. The layer is hidden after the slowest object has closed.

| Main menu | Settings |
|---|---|
| ![Main menu screen with two buttons](examples/screenshots/ui-screens-main.png) | ![Settings screen with a Go back button](examples/screenshots/ui-screens-settings.png) |

*Layout "1. Screens with UIDirector" in `FlourishCue with UI Addons Examples.c3p`*

```
Event: System -> On start of layout
  Action: UIDirector -> Set up layer "Main Menu" as Screen
  Action: UIDirector -> Go to screen "Main Menu" (Open on top)
  // Every FlourishCue object on "Main Menu" plays its open animation.
  // UIDirector's "On opened" fires only after the slowest one finishes.
```

**Do not use Open or Close yourself on objects UIDirector manages.** Choose their animations, and let UIDirector play them. **Start Hidden** makes no difference there, because the whole layer is hidden until it opens.

### UIDirector: layer and object animations together

- **Layer does nothing, objects do everything.** Pick *None (instant)* as the animation in UIDirector's **Set up layer** action. Each object's FlourishCue animation provides all the motion. This gives the cleanest result when objects open one after another.
- **Layer fades, objects move.** Pick *Fade* in **Set up layer** (or a shorter one with **Set animation**) and give objects slides or pops. The screen fades in as a whole while individual elements also animate.

When UIDirector slides or scales a layer, it moves the objects without FlourishCue. An object with FlourishCue is moved only by FlourishCue, so the two never fight.

### UIDirector: skipping

UIDirector's **Skip animation** action also skips the FlourishCue objects. Naming one layer finishes that layer; leaving the layer name blank finishes everything. **On opened** and **On closed** still trigger.

```
Event: SkipButton -> On clicked
  Action: UIDirector -> Skip animation of ""      // blank name = every running animation
```

### UIDirector: a pause menu

![A pause popup with a Continue button over a stopped game](examples/screenshots/ui-pause-menu.png)

*Layout "2. Pause menu with UIDirector" in `FlourishCue with UI Addons Examples.c3p`*

```
Event: System -> On start of layout
  Action: UIDirector -> Set up layer "Paused" as Popup
  Action: UIDirector -> Set game time scale to 0 while "Paused" is open

Event: PauseButton -> On clicked
  Action: UIDirector -> Show popup "Paused" for 0 seconds
  // 0 = until hidden. The game stops, the popup still animates.

Event: ContinueButton -> On clicked
  Action: UIDirector -> Hide popup "Paused"
```

Animations that UIDirector starts run on real time, so FlourishCue motion still plays while the game is paused. An animation you start yourself with **Open** or **Close** follows game time and waits until the game resumes, unless you give the object its own time scale.

### ButtonKit: put it first

On an object with both behaviors, add **ButtonKit before FlourishCue**. In ButtonKit 1.2 and earlier, changing to another layout can stop the game with an error if another behavior is listed above ButtonKit. If you already have them the other way round, remove FlourishCue and add it again, and note its properties first.

### ButtonKit: a button that leaves when it is clicked

ButtonKit plays its hover and press effects, FlourishCue shows and hides the button. Both can be used in the same event.

```
Event: CollectButton -> ButtonKit: On clicked
  Action: System -> Add 100 to Coins
  Action: CollectButton -> FlourishCue: Close
```

### Menu Navigator without UIDirector

Open the menu in Menu Navigator and the buttons with FlourishCue in the same event.

![Six item buttons, one of them focused, and the message You chose a button](examples/screenshots/ui-gamepad.png)

*Layout "3. Keyboard and gamepad with Menu Navigator" in `FlourishCue with UI Addons Examples.c3p`*

```
Event: System -> On start of layout
  Action: MenuButton -> FlourishCue: Set opening delay to Self.IID * 0.07 seconds
  Action: MenuButton -> FlourishCue: Open
  Action: MenuNavigator -> Open menu "Menu"
```

### Virtual Cursor

There is nothing extra to do. The cursor presses ButtonKit buttons, and the same event works for the mouse, touch and the cursor.

![A cursor on a button that opened the panel above it](examples/screenshots/ui-virtual-cursor.png)

*Layout "4. Virtual cursor" in `FlourishCue with UI Addons Examples.c3p`*

```
Event: ToggleButton -> ButtonKit: On clicked
  Action: Panel -> FlourishCue: Toggle open
```

---

## 13. Actions Reference

### Open and close

| Action | Description |
|---|---|
| **Open** | Show the object with its open animation. An object that is already open plays the animation again. |
| **Close** | Hide the object with its close animation. Does nothing if it is already closed. |
| **Toggle open** | Close the object if it is open, open it if it is closed. |
| **Set open or closed** | Show or hide the object at once, without an animation and without triggers. |
| **Skip animation** | Jump to the end of the animation that is playing. **On opened** or **On closed** still triggers. |

### Animation settings

| Action | Description |
|---|---|
| **Set animation** | Change the animation, easing and length in seconds for opening, closing or both. Used from the next time it opens or closes. |
| **Set delay** | Set how many seconds to wait before opening, closing or both. |
| **Set slide distance** | Set how many pixels the slide animations move the object. 0 = automatic. |
| **Update open position** | Use the current position and size when open. Call it after your events move or resize the object. |

---

## 14. Conditions Reference

| Condition | Description |
|---|---|
| **Is open** | True while the object is open or opening. Invert it for closed or closing. |
| **Is animating** | Choose what to check for: opening, closing, opening or closing, or not animating. |

---

## 15. Expressions Reference

| Expression | Returns | Description |
|---|---|---|
| `Phase` | String | `"opening"`, `"closing"`, or `"idle"` when nothing is playing. |
| `Progress` | Number | How far the current animation is, from 0 to 1. 0 when nothing is playing or during the delay. |
| `OpenDuration` | Number | Length of the open animation in seconds, without its delay. |
| `CloseDuration` | Number | Length of the close animation in seconds, without its delay. |

Write them with the name of the object and the behavior: `Panel.FlourishCue.Progress`.

---

## 16. Triggers Reference

| Trigger | Description |
|---|---|
| **On opening** | The open animation starts, after its delay. |
| **On opened** | The open animation has finished. |
| **On closing** | The close animation starts, after its delay. |
| **On closed** | The close animation has finished and the object is hidden. |

Each trigger picks the instance it happened to, so its actions only affect that one.

---

## 17. System Use Cases

Small examples that each show one part of the addon. For complete game situations, see [section 18](#18-game-use-cases).

### Opening and closing

Shows and hides the object, with or without its animation.

**Scenario:** The Escape key closes the settings if they are open, and opens the pause menu if they are not.

```
Event: Keyboard -> On Escape pressed
  Condition: Settings -> FlourishCue: Is open
    Action: Settings -> FlourishCue: Close
  Condition: System -> Else
    Action: PauseMenu -> FlourishCue: Open
```

**Scenario:** Only one of three tab panels is visible at a time.

```
Event: TabButton -> On clicked
  Condition: TabPanel -> TabName ≠ TabButton.TabName
    Action: TabPanel -> FlourishCue: Set closed (no animation)
  Condition: TabPanel -> TabName = TabButton.TabName
    Action: TabPanel -> FlourishCue: Open
```

**Scenario:** A second click on a reward skips the rest of its entrance.

```
Event: Touch -> On touched Reward
  Condition: Reward -> FlourishCue: Is opening
    Action: Reward -> FlourishCue: Skip animation
```

### Animation settings

Changes how an object opens and closes while the game runs.

**Scenario:** The same panel opens calmly in the menu and dramatically after a win.

```
Event: Function -> On "ShowPanel"
  Action: Panel -> FlourishCue: Set opening animation to Fade (Linear, 0.2 seconds)
  Action: Panel -> FlourishCue: Open

Event: Function -> On "ShowWinPanel"
  Action: Panel -> FlourishCue: Set opening animation to Pop (Back Out, 0.6 seconds)
  Action: Panel -> FlourishCue: Open
```

**Scenario:** Pages slide left when going forward and right when going back.

```
Event: NextButton -> On clicked
  Action: Page -> FlourishCue: Set opening and closing animation to Slide left (Ease Out, 0.3 seconds)

Event: PreviousButton -> On clicked
  Action: Page -> FlourishCue: Set opening and closing animation to Slide right (Ease Out, 0.3 seconds)
```

Tip: Change the animation first, then use **Close** on the old page and **Open** on the new one.

### Delays

Makes an object wait before it starts to move.

**Scenario:** The rows of a list open from the bottom to the top.

```
Event: System -> On start of layout
  Action: Row -> FlourishCue: Set opening delay to (Row.Count - 1 - Self.IID) * 0.05 seconds
  Action: Row -> FlourishCue: Open
```

**Scenario:** The tiles of a board open in a diagonal wave, five tiles to a row.

```
Event: System -> On start of layout
  Action: Tile -> FlourishCue: Set opening delay to (Self.IID % 5 + floor(Self.IID / 5)) * 0.06 seconds
  Action: Tile -> FlourishCue: Open
```

### Open position

Remembers where the object belongs when it is open.

**Scenario:** A panel gets wider when the player buys more slots, and keeps that size from then on.

```
Event: BuySlotButton -> On clicked
  Action: Bag -> Set width to Self.Width + 64
  Action: Bag -> FlourishCue: Update open position
```

**Scenario:** A context menu opens where the player right-clicked.

```
Event: Mouse -> On Right button clicked
  Action: ContextMenu -> FlourishCue: Set closed (no animation)
  Action: ContextMenu -> Set position to (Mouse.X, Mouse.Y)
  Action: ContextMenu -> FlourishCue: Update open position
  Action: ContextMenu -> FlourishCue: Open
```

### Reactions

Tells your events when an animation starts, runs and ends.

**Scenario:** The game goes to the next layout only after the curtain has covered the screen.

```
// Curtain covers the screen when it is open, and has Start Hidden turned on
Event: PlayButton -> On clicked
  Action: Curtain -> FlourishCue: Open

Event: Curtain -> FlourishCue: On opened
  Action: System -> Go to layout "Game"
```

**Scenario:** A spinner runs only while the panel is moving.

```
Event: Panel -> FlourishCue: Is opening or closing
  Action: Spinner -> Rotate 5 degrees clockwise
```

### UIDirector

Plays the animations of a whole screen together.

**Scenario:** Leaving for the title screen should not wait for running animations.

```
Event: QuitButton -> On clicked
  Action: UIDirector -> Skip animation of ""
  Action: System -> Go to layout "Title"
```

Tip: **Skip animation** with a blank layer name reaches every FlourishCue object on every managed layer and snaps each to its finished state.

**Scenario:** Music starts when the whole screen has arrived.

```
Event: UIDirector -> On "Main Menu" opened
  Action: Audio -> Play "menu" looping
  // Fires after the slowest FlourishCue object, so no Wait is needed
```

---

## 18. Game Use Cases

Thirty situations you can translate directly into events, followed by [ideas for 28 genres](#other-game-use-cases). Unless a use case says otherwise, set the animations in the Properties bar.

| Looking for | Use cases |
|---|---|
| Popups, dialogs and tooltips | [2](#use-case-2-a-confirmation-dialog), [15](#use-case-15-a-tooltip-at-the-mouse), [25](#use-case-25-press-e-near-a-door), [28](#use-case-28-a-dialogue-box-that-starts-typing-when-it-is-ready) |
| Menus and lists that build up | [3](#use-case-3-a-main-menu-that-builds-up), [6](#use-case-6-dealing-cards-with-sound), [19](#use-case-19-a-results-screen), [21](#use-case-21-the-stars-at-the-end-of-a-level) |
| Messages and things that hide themselves | [4](#use-case-4-a-message-that-hides-itself), [18](#use-case-18-damage-numbers), [24](#use-case-24-achievements-that-wait-their-turn), [26](#use-case-26-a-health-bar-that-hides-itself) |
| Replacing one thing with another | [13](#use-case-13-hints-in-order), [20](#use-case-20-going-to-another-layout-after-everything-has-closed), [22](#use-case-22-changing-tabs-in-two-steps), [23](#use-case-23-new-cards-in-a-shop) |
| UIDirector and the other UI addons | [7](#use-case-7-a-shop-screen-with-uidirector), [16](#use-case-16-a-pause-menu-that-stops-the-game-with-uidirector), [30](#use-case-30-a-settings-screen-with-all-the-ui-addons) |

### Use Case 1: The simplest entrance

**Scenario:** A logo fades in when the title screen loads.

```
// Logo: Open Animation = Fade
Event: System -> On start of layout
  Action: Logo -> FlourishCue: Open
```

### Use Case 2: A confirmation dialog

**Scenario:** "Delete save?" pops in and shrinks away.

![A reward window with a dark background, a text and an OK button](examples/screenshots/popup.png)

*Layout "5. Popup" in `FlourishCue Examples.c3p`*, a similar window with a dark background

```
// ConfirmDialog: Start Hidden = on, Open Animation = Pop
Event: DeleteButton -> On clicked
  Action: ConfirmDialog -> FlourishCue: Open

Event: CancelButton -> On clicked
  Action: ConfirmDialog -> FlourishCue: Close
```

Tip: Add FlourishCue to the text and the buttons of the dialog too, and open them in the same event.

### Use Case 3: A main menu that builds up

**Scenario:** Four menu buttons slide up one after another.

```
// MenuButton: Open Animation = Slide up
Event: System -> On start of layout
  Action: MenuButton -> FlourishCue: Set opening delay to Self.IID * 0.09 seconds
  Action: MenuButton -> FlourishCue: Open
```

### Use Case 4: A message that hides itself

**Scenario:** "Game saved" slides in, waits, slides out and is removed.

![A green Game saved message below the Save game button](examples/screenshots/message.png)

*Layout "6. Message that hides itself" in `FlourishCue Examples.c3p`*

```
// Notice: Start Hidden = on. Keep one instance outside the layout.
Event: System -> On save complete
  Action: System -> Create object Notice on layer "HUD" at (427, 60)
  Action: Notice -> FlourishCue: Open

Event: Notice -> FlourishCue: On opened
  Action: System -> Wait 1.5 seconds
  Action: Notice -> FlourishCue: Close

Event: Notice -> FlourishCue: On closed
  Action: Notice -> Destroy
```

### Use Case 5: An inventory drawer

**Scenario:** A drawer slides in from the left and goes back the same way.

```
// Drawer: Start Hidden = on, Open Animation = Slide right, Close Animation = Reverse of opening
Event: Keyboard -> On I pressed
  Action: Drawer -> FlourishCue: Toggle open
```

Tip: To keep its handle on screen, see [A drawer with a handle](#a-drawer-with-a-handle).

### Use Case 6: Dealing cards with sound

**Scenario:** A hand of cards is dealt with a sound for every card.

```
Event: DealButton -> On clicked
  Action: Card -> FlourishCue: Set opening delay to Self.IID * 0.12 seconds
  Action: Card -> FlourishCue: Open

Event: Card -> FlourishCue: On opening
  Action: Audio -> Play "card_flip" not looping
```

### Use Case 7: A shop screen with UIDirector

**Scenario:** The header, grid and footer of the shop each have their own animation.

#### Layer structure
```
[UI]
    [Shop]
        Header  (FlourishCue: Slide down)
        Grid    (FlourishCue: Scale from small, Open Delay 100)
        Footer  (FlourishCue: Slide up, Open Delay 200)
    [Main Menu]
```

#### Event sheet
```
Event: System -> On start of layout
  Action: UIDirector -> Set up layer "Shop" as Screen
  Action: UIDirector -> Set up layer "Main Menu" as Screen
  Action: UIDirector -> Go to screen "Main Menu" (Open on top)

Event: ShopButton -> On clicked
  Action: UIDirector -> Go to screen "Shop" (Open on top)
  // The header drops in, the grid follows, the footer rises last
```

### Use Case 8: No clicks before the panel is ready

**Scenario:** A purchase button must not work while its panel is still opening.

```
Event: BuyButton -> On clicked
  Condition: BuyPanel -> FlourishCue: Is open
  Condition: BuyPanel -> FlourishCue: Is not animating
    Action: System -> Subtract ItemPrice from Coins
```

### Use Case 9: A logo the player can skip

**Scenario:** A studio logo has a long entrance, and any key skips it.

```
// Logo: Open Animation = Scale from small, Open Easing = Elastic Out, Open Duration = 1200
Event: System -> On start of layout
  Action: Logo -> FlourishCue: Open

Event: Keyboard -> On any key pressed
  Action: Logo -> FlourishCue: Skip animation

Event: Logo -> FlourishCue: On opened
  Action: System -> Go to layout "Title"
  // Also triggers when the player skips
```

### Use Case 10: A reduced motion setting

**Scenario:** With reduced motion turned on, everything becomes a quick fade.

```
// UIElements is a family with the FlourishCue behavior
Event: System -> On start of layout
  Condition: System -> ReducedMotion = 1
    Action: UIElements -> FlourishCue: Set opening and closing animation to Fade (Linear, 0.1 seconds)
    Action: UIElements -> FlourishCue: Set opening and closing delay to 0 seconds
```

### Use Case 11: A panel that stays centered

**Scenario:** A panel moves to the new center when the window is resized.

```
Event: Browser -> On resized
  Action: Panel -> Set position to (ViewportMidX("HUD"), ViewportMidY("HUD"))
  Action: Panel -> FlourishCue: Update open position
```

### Use Case 12: Skip the entrance on a second visit

**Scenario:** The menu only builds up the first time it is shown.

```
Event: System -> On start of layout
  Condition: System -> MenuSeen = 0
    Action: MenuButton -> FlourishCue: Open
    Action: System -> Set MenuSeen to 1
  // Later visits do nothing: without Start Hidden the buttons are already open
```

### Use Case 13: Hints in order

**Scenario:** Each hint appears after the previous one has arrived.

```
// All hints: Start Hidden = on
Event: System -> On start of layout
  Action: Hint1 -> FlourishCue: Open

Event: Hint1 -> FlourishCue: On opened
  Action: Hint2 -> FlourishCue: Open

Event: Hint2 -> FlourishCue: On opened
  Action: Hint3 -> FlourishCue: Open
```

### Use Case 14: Particles that grow with a reward

**Scenario:** A reward icon throws out more particles the further it has opened.

```
Event: Reward -> FlourishCue: Is opening
  Action: Sparks -> Set rate to Reward.FlourishCue.Progress * 200

Event: Reward -> FlourishCue: On opened
  Action: Sparks -> Set rate to 0
```

### Use Case 15: A tooltip at the mouse

**Scenario:** A tooltip opens next to the item under the mouse.

```
// Tooltip: Start Hidden = on, Open Animation = Fade
Event: Mouse -> Cursor is over Item
  Condition: System -> Trigger once
    Action: Tooltip -> FlourishCue: Set closed (no animation)
    Action: Tooltip -> Set position to (Mouse.X + 16, Mouse.Y + 16)
    Action: Tooltip -> FlourishCue: Update open position
    Action: Tooltip -> FlourishCue: Open

Event: Mouse -> Cursor is not over Item
  Condition: System -> Trigger once
    Action: Tooltip -> FlourishCue: Close
```

### Use Case 16: A pause menu that stops the game with UIDirector

**Scenario:** A pause screen pops in while the game stands still.

```
// PausePanel: Open Animation = Scale from small, Open Easing = Back Out
Event: System -> On start of layout
  Action: UIDirector -> Set up layer "Pause" as Screen
  Action: UIDirector -> Set game time scale to 0 while "Pause" is open

Event: Keyboard -> On Escape pressed
  Action: UIDirector -> Go to screen "Pause" (Open on top)
  // The game stops; PausePanel still pops in because UIDirector plays it on real time
```

Tip: Without UIDirector, use **Set object time scale** as shown in [While the game is paused](#while-the-game-is-paused).

### Use Case 17: A loud entrance and a quiet exit

**Scenario:** A reward chest bounces in but leaves quietly.

```
Event: System -> On start of layout
  Action: Chest -> FlourishCue: Set opening animation to Scale from small (Bounce Out, 0.6 seconds)
  Action: Chest -> FlourishCue: Set closing animation to Fade (Ease In, 0.15 seconds)
```

### Use Case 18: Damage numbers

**Scenario:** A number appears over an enemy, disappears and is removed.

```
// DamageText: Start Hidden = on, Open Animation = Slide up, Slide Distance = 30, Close Animation = Fade
Event: Bullet -> On collision with Enemy
  Action: System -> Create object DamageText on layer "HUD" at (Enemy.X, Enemy.Y - 40)
  Action: DamageText -> FlourishCue: Open

Event: DamageText -> FlourishCue: On opened
  Action: DamageText -> FlourishCue: Close

Event: DamageText -> FlourishCue: On closed
  Action: DamageText -> Destroy
```

### Use Case 19: A results screen

**Scenario:** The rows slide in one after another and the total comes last.

```
Event: System -> On start of layout
  Action: StatRow -> FlourishCue: Set opening delay to Self.IID * 0.1 seconds
  Action: StatRow -> FlourishCue: Open
  Action: TotalRow -> FlourishCue: Set opening delay to StatRow.Count * 0.1 + 0.2 seconds
  Action: TotalRow -> FlourishCue: Open
```

### Use Case 20: Going to another layout after everything has closed

**Scenario:** The menu buttons leave one after another before the game starts.

```
Event: PlayButton -> On clicked
  Action: MenuButton -> FlourishCue: Set closing delay to Self.IID * 0.05 seconds
  Action: MenuButton -> FlourishCue: Close
  Action: System -> Wait (MenuButton.Count - 1) * 0.05 + MenuButton.FlourishCue.CloseDuration + 0.05 seconds
  Action: System -> Go to layout "Game"
```

Tip: **On closed** triggers for every button. Reading `CloseDuration` waits for the last one, also after you change the animation length.

### Use Case 21: The stars at the end of a level

**Scenario:** One to three stars pop in, one after another, each with a sound.

```
// Star: three instances, Start Hidden = on, Open Animation = Pop
Event: System -> On start of layout
  Condition: Star -> Pick instances where Star.IID < StarsEarned
    Action: Star -> FlourishCue: Set opening delay to 0.4 + Self.IID * 0.3 seconds
    Action: Star -> FlourishCue: Open

Event: Star -> FlourishCue: On opening
  Action: Audio -> Play "star" not looping
```

### Use Case 22: Changing tabs in two steps

**Scenario:** The old tab closes first, and only then the new one opens.

```
// TabPanel: one instance per tab with an instance variable TabName. CurrentTab is a global variable.
Event: TabButton -> On clicked
  Condition: System -> CurrentTab ≠ TabButton.TabName
    Action: System -> Set CurrentTab to TabButton.TabName
    Action: TabPanel -> FlourishCue: Close
    // Panels that are already closed ignore this

Event: TabPanel -> FlourishCue: On closed
  Condition: System -> Pick all TabPanel
  Condition: TabPanel -> TabName = CurrentTab
    Action: TabPanel -> FlourishCue: Open
```

Tip: **On closed** picks the panel that closed. **Pick all** is needed to reach the other one.

### Use Case 23: New cards in a shop

**Scenario:** The player pays for new offers. Every card shrinks away, changes, and comes back.

```
// ShopCard: Close Animation = Scale to small. Its animation has one frame per item.
Event: RerollButton -> On clicked
  Action: System -> Subtract 2 from Coins
  Action: ShopCard -> FlourishCue: Set opening and closing delay to Self.IID * 0.06 seconds
  Action: ShopCard -> FlourishCue: Close

Event: ShopCard -> FlourishCue: On closed
  Action: ShopCard -> Set animation frame to int(random(Self.AnimationFrameCount))
  Action: ShopCard -> FlourishCue: Open
  // Each card changes while it is hidden, without waiting for the others
```

### Use Case 24: Achievements that wait their turn

**Scenario:** Three achievements are unlocked at once, and their banners are shown one by one.

```
// Queue is an Array with width 0. Banner and BannerText: Start Hidden = on
Event: Function -> On "Unlock" (parameter Title)
  Action: Queue -> Push back Title on X axis

Event: Queue -> Width > 0
  Condition: Banner -> FlourishCue: Is open [inverted]
  Condition: Banner -> FlourishCue: Is not animating
    Action: BannerText -> Set text to Queue.At(0)
    Action: Queue -> Pop front on X axis
    Action: Banner -> FlourishCue: Open
    Action: BannerText -> FlourishCue: Open

Event: Banner -> FlourishCue: On opened
  Action: System -> Wait 2 seconds
  Action: Banner -> FlourishCue: Close
  Action: BannerText -> FlourishCue: Close
```

Tip: An inverted **Is open** together with **Is not animating** means "completely closed".

### Use Case 25: "Press E" near a door

**Scenario:** A prompt appears when the player comes close and goes away when they leave.

```
// Prompt: Start Hidden = on
Event: System -> distance(Player.X, Player.Y, Door.X, Door.Y) < 80
  Condition: Prompt -> FlourishCue: Is open [inverted]
    Action: Prompt -> FlourishCue: Open

Event: System -> Else
  Action: Prompt -> FlourishCue: Close
```

Tip: These events run every tick. **Close** ignores an object that is already closed, but **Open** plays the animation again on one that is already open, so it needs the inverted **Is open**.

### Use Case 26: A health bar that hides itself

**Scenario:** The health bar appears when the player is hit and hides after two seconds without damage.

```
// HealthBar: Start Hidden = on, and it also has the Timer behavior
Event: Player -> On collision with EnemyBullet
  Action: EnemyBullet -> Destroy
  Action: HealthBar -> Start timer "hide" for 2 seconds (Once)
  // Starting the timer again restarts the two seconds
  Condition: HealthBar -> FlourishCue: Is open [inverted]
    Action: HealthBar -> FlourishCue: Open

Event: HealthBar -> On timer "hide"
  Action: HealthBar -> FlourishCue: Close
```

Tip: If the player is hit while the bar is closing, **Open** turns it back from where it is.

### Use Case 27: A map while a key is held

**Scenario:** The map is on screen for as long as the player holds Tab.

```
// Map: Start Hidden = on
Event: Keyboard -> On Tab pressed
  Action: Map -> FlourishCue: Open

Event: Keyboard -> On Tab released
  Action: Map -> FlourishCue: Close
```

Tip: A quick tap looks right too, because **Close** takes over halfway instead of jumping.

### Use Case 28: A dialogue box that starts typing when it is ready

**Scenario:** The box slides up, the text is typed out, and the conversation goes on after the box has left.

```
// DialogueBox and DialogueText: Start Hidden = on. DialogueText: Open Animation = None (instant)
Event: Function -> On "Say" (parameter Line)
  Action: System -> Set NextLine to Line
  Action: DialogueBox -> FlourishCue: Open

Event: DialogueBox -> FlourishCue: On opened
  Action: DialogueText -> FlourishCue: Open
  Action: DialogueText -> Typewriter text NextLine over 1.5 seconds

Event: Keyboard -> On Space pressed
  Condition: DialogueBox -> FlourishCue: Is open
    Action: DialogueText -> FlourishCue: Set closed (no animation)
    Action: DialogueBox -> FlourishCue: Close

Event: DialogueBox -> FlourishCue: On closed
  Action: Function -> Call "NextStep"
```

### Use Case 29: A quest log that survives saving

**Scenario:** The player saves with the quest log open. After loading, it is open again and the game waits.

```
// QuestLog: Start Hidden = on
Event: Keyboard -> On Q pressed
  Action: QuestLog -> FlourishCue: Toggle open

Event: System -> On load complete
  Condition: QuestLog -> FlourishCue: Is open
    Action: System -> Set group "Player controls" deactivated

Event: QuestLog -> FlourishCue: On closed
  Action: System -> Set group "Player controls" activated
```

Tip: FlourishCue brings back the open log by itself. Loading does not fire **On opened**, so check **Is open** in **On load complete** for anything that goes with it.

### Use Case 30: A settings screen with all the UI addons

**Scenario:** The settings slide in and work with a mouse, touch, keyboard and gamepad, and one action goes back.

#### Layer structure
```
[UI]
    [Settings]
        SettingsPanel  (FlourishCue: Slide up)
        MenuButton     (ButtonKit, FlourishCue: Scale from small, Open Delay 150)
    [Main Menu]
        MenuButton     (ButtonKit, FlourishCue: Scale from small)
```

#### Event sheet
```
// Menu Navigator is in the project. MenuButton has an instance variable Action.
Event: System -> On start of layout
  Action: UIDirector -> Set up layer "Main Menu" as Screen
  Action: UIDirector -> Set up layer "Settings" as Screen
  Action: UIDirector -> Go to screen "Main Menu" (Open on top)

Event: MenuButton -> ButtonKit: On clicked
  Condition: MenuButton -> Action = "settings"
    Action: UIDirector -> Go to screen "Settings" (Open on top)
  Condition: MenuButton -> Action = "back"
    Action: UIDirector -> Go back
```

Tip: UIDirector plays the animations, and Menu Navigator moves the focus to the new screen. Pick *None (instant)* in **Set up layer** if only the objects should move.

### Other game use cases

**Platformer:** Pop the level name in at the start and slide the HUD down after it. Show the coin counter only when a coin is collected, and let it close by itself after two seconds. At the end of the level, open the stars one by one.

**Metroidvania:** Slide the map in from the side with **Reverse of opening**, so it goes back the same way. Fade in the card of a new ability, and slide the name of each area up when the player enters it.

**Top-down shooter:** Use **Scale from large** for wave warnings and play the alarm in **On opening**. Slide weapon pickups up over the player, and let the health bar hide itself between fights.

**Roguelike:** Open the choice of rewards one card at a time and close the cards that were not chosen. After a run, bring in the statistics row by row, with the total last.

**JRPG:** Slide the battle commands up when it is a character's turn, and close them after a choice. Damage numbers get a short slide and are destroyed in **On closed**.

**Visual novel:** Slide the dialogue box up and start typing in **On opened**. Fade portraits in and out with Linear, and open the answers one after another so the player reads them in order.

**Puzzle game:** Open the board in a diagonal wave at the start of a level. Pop in combo words for a moment, and use **Skip animation** when the player starts to play before the board is ready.

**Survival crafting:** Keep the handle of the crafting drawer on screen with **Hide When Closed** off. Open a recipe's tooltip at the mouse with **Update open position**, and slide in a message for every item picked up.

**City builder:** Open the panel of a building where the player clicked. Slide the build menu up from the bottom edge, and show warnings about power or water one at a time from a queue.

**Tower defense:** Pop the upgrade menu open around the selected tower and close it when another one is selected. Slide the wave counter down between waves, and use **Is not animating** to block a purchase during the animation.

**Auto battler:** Close the shop cards, change them in **On closed**, and open them again for a new offer. When the player rerolls quickly, **Skip animation** keeps up with them.

**Deckbuilder:** Deal the hand with a delay and a sound for every card. Open a large preview of a card with **Scale from small**, and slide played cards away with **Close**.

**Tactics game:** Slide ability popups up and scale unit-detail panels in while gameplay is paused with UIDirector's **Set game time scale while open**. Announce whose turn it is with a banner that enters on one side and leaves on the other.

**Stealth game:** Fade warnings in and out quickly with Linear, so they inform without distracting. Show the "Hide" prompt only close to a hiding place, with an inverted **Is open** as in Use Case 25.

**Racing game:** Use **Scale from large** for each number of the countdown and pop in the final position. **Set open or closed** puts the whole HUD back in place for a rematch.

**Sports game:** Slide the score banner down after every goal and close it when play goes on. At half time, bring in the statistics of both teams from opposite sides with **Slide left** and **Slide right**.

**Fighting game:** Use **Scale from large** for "Round 1" and start the fight in **On closed**. The combo counter opens at the first hit and closes when its timer runs out.

**Idle game:** Pop in rewards that close by themselves after a second. New upgrades slide into the list with a small delay each, and the "Welcome back" window opens after loading.

**Farm sim:** Slide the calendar in from one side and the bag from the other. At the end of the day, open the list of sold crops row by row, and set the delay of the total from the number of rows.

**Rhythm game:** Keep to quick fades during a song, so nothing distracts from the notes. Save Elastic Out for the song list, the results and a new high score.

**Party game:** Pop in one prompt per player with a small delay between them. When everybody has answered, close them all with one action and open the results in **On closed** of the last one.

**Quiz or educational game:** Show the question first and open the answers after it with a delay. Reveal each step of an explanation after the previous one has arrived.

**Narrative adventure:** Fade in journal entries one after another and slide choices up from the bottom. A long fade on a black object that covers the screen makes a simple change of scene.

**Escape room:** Use **Scale from small** when an object is examined up close and close it with a click anywhere. The inventory drawer slides in for a moment when a new item is found.

**Horror game:** Fade the interface in only when it is needed, with a long Open Duration for a slow, uneasy feel. Notes open with a fade, and a sudden message can use **None (instant)**.

**Strategy game:** Slide the technology panel in from the edge and keep its tab visible. Diplomacy messages wait in a queue, and reports open their rows one after another at the end of a turn.

**Mobile puzzle or match game:** Pop in the daily reward and slide the goal of the level down before it starts. Let the shop slide up from the bottom, where a thumb can reach its buttons.

**Local multiplayer lobby:** Slide in a player card when somebody joins and close it when they leave. When everybody is ready, play the countdown and close all cards one after another.

---

## 19. Scripting

Everything except the triggers can be called from JavaScript, and triggers have listeners.

### Getting the behavior

The name is the one in your project, `FlourishCue` by default.

```js
const popup = runtime.objects.Popup.getFirstInstance();
const cue = popup.behaviors.FlourishCue;
cue.PlayOpen();
```

### Actions

These run the same code as the actions in the event sheet, so they have the same effect and fire the same triggers. Some script names differ from the names you see in the editor, so that scripts written for version 1.0 keep working.

| Method | Action in the event sheet |
|---|---|
| `PlayOpen()` | Open |
| `PlayClose()` | Close |
| `Toggle()` | Toggle open |
| `SetInstantly(state)` | Set open or closed. `"open"` or `"closed"` |
| `FinishAnimation()` | Skip animation |
| `SetAnimation(when, type, easing, seconds)` | Set animation |
| `SetDelay(when, seconds)` | Set delay |
| `SetSlideDistance(pixels)` | Set slide distance |
| `RecaptureRestingState()` | Update open position |

The choices are written as text:

- **when:** `"opening"`, `"closing"`, `"both"`
- **type:** `"fade"`, `"scale_up"` (from or to small), `"scale_down"` (from or to large), `"slide_left"`, `"slide_right"`, `"slide_up"`, `"slide_down"`, `"pop"`, `"none"`, `"reverse_open"` (closing only)
- **easing:** `"linear"`, `"ease_in"`, `"ease_out"`, `"ease_in_out"`, `"quadratic_out"`, `"quartic_out"`, `"exponential_out"`, `"circular_out"`, `"back_out"`, `"elastic_out"`, `"bounce_out"`

The position of the choice in the list, counted from 0, works too.

### Reading the state

| Method | Returns |
|---|---|
| `IsOpen()` | `true` while open or opening |
| `IsInPhase(phase)` | Is animating. Pass `"opening"`, `"closing"`, `"any"` or `"idle"` |
| `Phase()` | `"opening"`, `"closing"` or `"idle"` |
| `Progress()` | 0 to 1 |
| `OpenDuration()`, `CloseDuration()` | Seconds |

### Listening to triggers

Use `on` and `off` with the script name of the trigger. Add `{ once: true }` to listen a single time. Construct's own `addEventListener` does not receive these triggers.

| Script name | Trigger |
|---|---|
| `"OnOpenStarted"` | On opening |
| `"OnOpenComplete"` | On opened |
| `"OnCloseStarted"` | On closing |
| `"OnCloseComplete"` | On closed |

```js
cue.on("OnCloseComplete", () => popup.destroy(), { once: true });
cue.PlayClose();
```

### Many instances

```js
export function openCards(runtime) {
  const cards = runtime.objects.Card.getAllInstances();
  for (let i = 0; i < cards.length; i++) {
    const cue = cards[i].behaviors.FlourishCue;
    cue.SetDelay("opening", i * 0.08); // the same as Self.IID * 0.08
    cue.PlayOpen();
  }
}
```

### Complete example

```js
// Resolves when the dialog has been closed again.
export function showDialog(runtime) {
  const cue = runtime.objects.Dialog.getFirstInstance().behaviors.FlourishCue;
  cue.SetAnimation("opening", "pop", "back_out", 0.3);
  cue.SetAnimation("closing", "fade", "linear", 0.15);
  cue.PlayOpen();
  return new Promise((resolve) => cue.on("OnCloseComplete", resolve, { once: true }));
}
```

---

## 20. Saving and Loading

FlourishCue works with Construct's **Save** and **Load** actions. There is nothing to set up.

| Saved | So that |
|---|---|
| Open or closed | A popup that was open is open after loading. |
| Animations, easings, lengths, delays and slide distance | Changes made by your events are kept. |
| The open position | An object you moved still opens in the right place. |

An animation that was playing during the save is not continued. After loading, the object goes straight to the end of it, without triggers.

```
Event: Keyboard -> On F5 pressed
  Action: System -> Save game to slot "quick"

Event: Keyboard -> On F9 pressed
  Action: System -> Load game from slot "quick"
  // An open inventory is open again, a closed one is closed
```

---

## 21. Tips and Common Mistakes

- **Properties are milliseconds, actions are seconds.** 300 in the Properties bar is 0.3 in an action.
- **Check Is open before a click counts.** A closed object is invisible, but Touch and Mouse can still find it.
- **Open plays again on an open object.** In events that run every tick, add an inverted **Is open** before **Open**.
- **Do not tween the same object at the same time.** FlourishCue sets its position, size and opacity on every frame of an animation. Tween its angle or color instead, or another object.
- **Use Update open position after moving an object.** Otherwise the next animation takes it back to its old place.
- **Leave UIDirector's objects to UIDirector.** Do not use **Open** or **Close** yourself on a screen it manages.
- **Play sounds in On opening and On closing.** They trigger after the delay, when the object starts to move.
- **Add FlourishCue to every part of a popup.** A fade on the panel does not fade the text on top of it. A small Open Delay on the text looks good.
- **Set open or closed does not trigger anything.** Use **Skip animation** if your events wait for **On opened** or **On closed**.
- **Close a little faster than you open.** Players have already decided to leave.

### If something does not work

| Problem | Solution |
|---|---|
| A popup is visible when the layout starts | Turn on **Start Hidden**. |
| Open does nothing visible | Check that the layer is visible and that the object is inside the screen in the layout. |
| The object jumps back to an old place | Use **Update open position** after moving it. |
| A drawer disappears completely when closed | Turn off **Hide When Closed** and set a **Slide Distance** shorter than the drawer. |
| The object leaves on the wrong side | Set **Close Animation** to **Reverse of opening**. |
| Text changes its line breaks while it opens | Use **Fade** or a slide for Text objects. |
| Nothing moves while the game is paused | Give the object its own time scale, see [While the game is paused](#while-the-game-is-paused), or let UIDirector open it. |
| An object on a UIDirector screen animates twice or at the wrong time | Remove your own **Open** and **Close** actions for it. |
| Changing the layout stops the game, and an object also has ButtonKit | Put ButtonKit above FlourishCue, see [ButtonKit: put it first](#buttonkit-put-it-first). |
| My Set animation change is gone in the next layout | Do it again in **On start of layout**. Objects start with their properties. |

---

## 22. Coming from an Earlier Version

Your events keep working. Actions with a new name are renamed by themselves. Actions that were combined are hidden from the list and still work where you already use them.

| Before 1.1 | Now |
|---|---|
| Play open, Play close | **Open**, **Close** |
| Snap open, Snap close | **Set open or closed** |
| Finish animation | **Skip animation** |
| Set open animation, Set close animation | **Set animation** |
| Set delays | **Set delay** |
| Set mirror close | Close Animation: **Reverse of opening** |
| Recapture resting state | **Update open position** |
| Is animating, Is in phase | **Is animating** |
| On open started, On open complete | **On opening**, **On opened** |
| On close started, On close complete | **On closing**, **On closed** |
| On any complete | **On opened** and **On closed** |
| OpenDurationMs, CloseDurationMs | `OpenDuration * 1000`, `CloseDuration * 1000` |
| Scale Up, Scale Down | **Scale from small** and **Scale to small**, **Scale from large** and **Scale to large** |

### Check these after updating

- **Closed objects are invisible now.** If a drawer should stay partly on screen, turn off **Hide When Closed**.
- **Triggers work now.** In 1.0 the triggers never fired. If you added a Wait to get around that, the same thing may now happen twice.
- **Repeated actions are ignored.** Using **Open** while the object is already opening no longer starts again from the beginning, and **Close** does nothing on a closed object.
