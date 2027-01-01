<img src="./src/icon.svg" width="100" /><br>
# FlourishCue
<i>Open and close animations for any object: popups, menus, buttons and messages. Works on its own or together with UIDirector screens and popups.</i> <br>
### Version 1.1.0.0

[<img src="https://placehold.co/200x50/4493f8/FFF?text=Download&font=montserrat" width="200"/>](https://github.com/SalmanShhh/C3Addon_Flourish-Cue/releases/download/salmanshh_flourishcue-1.1.0.0.c3addon/salmanshh_flourishcue-1.1.0.0.c3addon)
<br>
<sub> [See all releases](https://github.com/SalmanShhh/C3Addon_Flourish-Cue/releases) </sub> <br>

#### What's New in 1.1.0.0
- **Added:** Example projects: examples/FlourishCue Examples.c3p has a layout for each feature. examples/FlourishCue with UI Addons Examples.c3p uses UIDirector, ButtonKit, UIForge and Virtual Cursor.
- **Added:** Set animation and Set delay: one action each for opening, closing or both.
- **Added:** Toggle open: one action for a button or key that both opens and closes.
- **Added:** Reverse of opening: a close animation that plays the open animation backwards.
- **Added:** Slide Distance and Hide When Closed properties.
- **Added:** Is animating can check for opening, closing, either, or neither.
- **Added:** Opening while closing, or the other way round, continues from where the object is instead of jumping.
- **Added:** System's Set object time scale now affects the animations, so your own pause menu can open while the game is stopped.
- **Changed:** Plainer names, matching UIDirector: Open, Close, Skip animation, On opening, On opened, On closing, On closed.
- **Changed:** Replaced actions, conditions and expressions are hidden in the editor. Projects that use them keep working.
- **Changed:** A closed object is now also made invisible. If a drawer in your project should stay partly on screen, turn off Hide When Closed.
- **Changed:** New objects close with Scale to small instead of Scale to large. Objects already in your project keep their setting.
- **Changed:** Close does nothing when the object is already closed, and Open no longer restarts an open animation that is playing.
- **Fixed:** On open started, On open complete, On close started, On close complete and On any complete never triggered.
- **Fixed:** Start Hidden and Close left slides and Scale to large visible on screen.
- **Fixed:** Mirrored or flipped objects lost their width or height.
- **Fixed:** Objects with an open delay were visible while they waited, for slides and Scale from large.
- **Fixed:** The None animation ignored the delay.
- **Fixed:** Update open position (Recapture resting state) broke the object when used while it was closed or animating.
- **Fixed:** A game saved halfway through an animation left the object stuck there after loading.
- **Fixed:** Closing an object from events while UIDirector was opening its layer made UIDirector wait too long.

<sub>[View full changelog](#changelog)</sub>

---
<b><u>Author:</u></b> SalmanShh <br>
<sub>Made using [CAW](https://marketplace.visualstudio.com/items?itemName=skymen.caw) </sub><br>

## Table of Contents
- [Usage](#usage)
- [Examples Files](#examples-files)
- [Properties](#properties)
- [Actions](#actions)
- [Conditions](#conditions)
- [Expressions](#expressions)
---
## Usage
To build the addon, run the following commands:

```
npm i
npm run build
```

To run the dev server, run

```
npm i
npm run dev
```

## Examples Files
| Images | Description | Download |
| --- | --- | --- |
| <img src="./examples/FlourishCue Examples.png" width="100" /> | FlourishCue Examples | [<img src="https://placehold.co/120x30/4493f8/FFF?text=Download&font=montserrat" width="120"/>](https://github.com/SalmanShhh/C3Addon_Flourish-Cue/raw/refs/heads/main/examples/FlourishCue%20Examples.c3p) |
| <img src="./examples/FlourishCue with UI Addons Examples.png" width="100" /> | FlourishCue with UI Addons Examples | [<img src="https://placehold.co/120x30/4493f8/FFF?text=Download&font=montserrat" width="120"/>](https://github.com/SalmanShhh/C3Addon_Flourish-Cue/raw/refs/heads/main/examples/FlourishCue%20with%20UI%20Addons%20Examples.c3p) |

---
## Properties
| Property Name | Description | Type |
| --- | --- | --- |
| Start Hidden | Start closed, for things you open later such as a popup. Leave off for things that are on screen from the start. | check |
| Open Animation | How the object appears. | combo |
| Open Easing | How the open animation speeds up and slows down. Back, Elastic and Bounce overshoot or bounce. | combo |
| Open Duration (ms) | Length of the open animation in milliseconds. 1000 = 1 second. | integer |
| Open Delay (ms) | Wait this long before the open animation starts. Give each object a longer delay to open them one after another. | integer |
| Close Animation | How the object disappears. Reverse of opening plays the open animation backwards. | combo |
| Close Easing | How the close animation speeds up and slows down. | combo |
| Close Duration (ms) | Length of the close animation in milliseconds. 1000 = 1 second. | integer |
| Close Delay (ms) | Wait this long before the close animation starts. | integer |
| Slide Distance (px) | How far the slide animations move the object. 0 = automatic: its size plus 100 pixels. | integer |
| Hide When Closed | Make the object invisible once it is closed. Turn off for a drawer that should stay partly on screen. | check |


---
## Actions
| Action | Description | Params
| --- | --- | --- |
| Update open position | Call this after your events move or resize the object, so that it opens there from now on. Also works while the object is closed. |  |
| Set animation | Change how the object opens, closes or both. Used from the next time it opens or closes. | When             *(combo)* <br>Animation             *(combo)* <br>Easing             *(combo)* <br>Seconds             *(number)* <br> |
| Set close animation (deprecated) | Use Set animation instead. | Type             *(combo)* <br>Easing             *(combo)* <br>Duration             *(number)* <br>Unit             *(combo)* <br> |
| Set delay | Wait before the animation starts. To open objects one after another, use a different delay for each one, such as Self.IID * 0.1. | When             *(combo)* <br>Seconds             *(number)* <br> |
| Set delays (deprecated) | Use Set delay instead. | Open Delay             *(number)* <br>Close Delay             *(number)* <br>Unit             *(combo)* <br> |
| Set mirror close (deprecated) | Use Set animation (closing, Reverse of opening) instead. | Enabled             *(boolean)* <br> |
| Set open animation (deprecated) | Use Set animation instead. | Type             *(combo)* <br>Easing             *(combo)* <br>Duration             *(number)* <br>Unit             *(combo)* <br> |
| Set slide distance | Set how far the slide animations move the object. | Pixels             *(number)* <br> |
| Skip animation | Jump to the end of the animation that is playing. On opened or On closed still triggers. |  |
| Close | Hide the object with its close animation. Does nothing if it is already closed. On a UIDirector layer this happens by itself. |  |
| Open | Show the object with its open animation. An object that is already open plays the animation again. On a UIDirector layer this happens by itself. |  |
| Set open or closed | Show or hide the object at once, without an animation and without triggers. | State             *(combo)* <br> |
| Snap close (deprecated) | Use Set open or closed instead. |  |
| Snap open (deprecated) | Use Set open or closed instead. |  |
| Toggle open | Close the object if it is open, open it if it is closed. Useful for one button or key that does both. |  |


---
## Conditions
| Condition | Description | Params
| --- | --- | --- |
| Is animating (deprecated) | Use Is animating with a choice of opening, closing or both instead. |  |
| Is animating | Check whether the object is opening, closing or not animating. | State *(combo)* <br> |
| Is open | True while the object is open or opening. Invert it for closed or closing. |  |
| On any complete (deprecated) | Use On opened and On closed instead. |  |
| On closed | Triggered when the close animation has finished and the object is hidden. Destroy the object here if you no longer need it. |  |
| On closing | Triggered when the close animation starts, after its delay. A good place to play a sound. |  |
| On opened | Triggered when the open animation has finished. |  |
| On opening | Triggered when the open animation starts, after its delay. A good place to play a sound. |  |


---
## Expressions
| Expression | Description | Return Type | Params
| --- | --- | --- | --- |
| CloseDuration | Length of the close animation in seconds, without its delay. | number |  | 
| CloseDurationMs | Deprecated. Use CloseDuration instead. | number |  | 
| OpenDuration | Length of the open animation in seconds, without its delay. | number |  | 
| OpenDurationMs | Deprecated. Use OpenDuration instead. | number |  | 
| Phase | "opening", "closing", or "idle" when nothing is playing. | string |  | 
| Progress | How far the current animation is, from 0 to 1. 0 when nothing is playing or during the delay. | number |  | 


---
## Changelog

**1.1.0.0**
- **Added:** Example projects: examples/FlourishCue Examples.c3p has a layout for each feature. examples/FlourishCue with UI Addons Examples.c3p uses UIDirector, ButtonKit, UIForge and Virtual Cursor.
- **Added:** Set animation and Set delay: one action each for opening, closing or both.
- **Added:** Toggle open: one action for a button or key that both opens and closes.
- **Added:** Reverse of opening: a close animation that plays the open animation backwards.
- **Added:** Slide Distance and Hide When Closed properties.
- **Added:** Is animating can check for opening, closing, either, or neither.
- **Added:** Opening while closing, or the other way round, continues from where the object is instead of jumping.
- **Added:** System's Set object time scale now affects the animations, so your own pause menu can open while the game is stopped.
- **Changed:** Plainer names, matching UIDirector: Open, Close, Skip animation, On opening, On opened, On closing, On closed.
- **Changed:** Replaced actions, conditions and expressions are hidden in the editor. Projects that use them keep working.
- **Changed:** A closed object is now also made invisible. If a drawer in your project should stay partly on screen, turn off Hide When Closed.
- **Changed:** New objects close with Scale to small instead of Scale to large. Objects already in your project keep their setting.
- **Changed:** Close does nothing when the object is already closed, and Open no longer restarts an open animation that is playing.
- **Fixed:** On open started, On open complete, On close started, On close complete and On any complete never triggered.
- **Fixed:** Start Hidden and Close left slides and Scale to large visible on screen.
- **Fixed:** Mirrored or flipped objects lost their width or height.
- **Fixed:** Objects with an open delay were visible while they waited, for slides and Scale from large.
- **Fixed:** The None animation ignored the delay.
- **Fixed:** Update open position (Recapture resting state) broke the object when used while it was closed or animating.
- **Fixed:** A game saved halfway through an animation left the object stuck there after loading.
- **Fixed:** Closing an object from events while UIDirector was opening its layer made UIDirector wait too long.

**1.0.2.0**
- **Changed:** - When UIDirector plays an object ({ unscaled: true }), it animates on real time, so pause screens (timescale 0) still animate. Play open/close actions still follow game time.
- **Fixed:** - Animation and easing properties (and Set open/close animation) arrive as combo indices and silently fell back to no visible animation.
- **Fixed:** - The seconds/ms unit in Set open/close animation and Set delays was never recognised, so ms values were treated as seconds.
- **Fixed:** - Is in phase never matched, because the phase combo index was compared to a string.

**1.0.1.0**
- **Changed:** - update to take durations in seconds or ms

**1.0.0.0**

**0.0.0.0**
- **Added:** Initial release.
