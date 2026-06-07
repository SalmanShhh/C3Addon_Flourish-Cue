---
name: c3-addon-spec
description: >
  Design detailed, professional plugin/addon specifications for Construct 3 (C3) game engine.
  Use this skill whenever a user wants to spec out, plan, or document a C3 plugin, addon, behavior,
  or extension — even if they just say "design a C3 addon for X", "I want a plugin that does Y",
  "spec out a C3 behavior for Z", or "plan a Construct 3 system for [game mechanic]". Also triggers
  when the user asks to expand, refine, or reformat an existing C3 addon idea into a full spec.
  Produces publication-ready Markdown files with evocative plugin names, full Properties/Actions/
  Conditions/Expressions tables, data structure schemas, multiple real-world game use cases, and
  detailed architecture notes. Always creates downloadable .md files as output.
---

# C3 Addon Spec Skill

Design and document professional, developer-ready plugin specifications for Construct 3. This skill produces structured, comprehensive Markdown spec files — the kind a C3 addon developer could pick up and build from directly.

## Output Philosophy

Every spec produced by this skill follows the "headless plugin" philosophy pioneered in Construct 3's best community addons:

- **No rendering code.** The plugin is a pure state/logic machine. Sprites, animations, and UI are the developer's responsibility, driven by the plugin's events.
- **Developer owns effects.** Card effects, AI actions, combat results — the plugin exposes hooks; the developer implements the *what happens* in event sheets.
- **Data-driven.** Content (enemies, cards, attacks, actions) is defined as JSON and registered at runtime. The plugin never needs updating when new game content is added.
- **Event-first API.** Every meaningful state change fires a C3 trigger. Developers wire their visuals to events, not to polling.

---

## Addon SDK v2 — Current Standard

All specs produced by this skill target the **Addon SDK v2**, which is the only supported SDK as of Construct 3 r450+ (2025). Key structural facts every spec writer and developer must know:

### File structure (official SDK v2)

The canonical `.c3addon` package layout (not CAW-specific):
```
addon.json          ← addon identity, sdk-version, file-list, metadata
aces.json           ← all ACE declarations (actions, conditions, expressions)
lang/en-US.json     ← all display strings (ACE names, property labels, etc.)
icon.svg            ← addon icon
plugin.js           ← editor plugin class (IPluginBase, sets up properties/info)
type.js             ← editor type class
instance.js         ← editor instance class (property change handlers)

c3runtime/
├── plugin.js       ← runtime plugin class (rarely modified)
├── type.js         ← runtime type class (rarely modified)
└── instance.js     ← all runtime logic lives here
```
CAW (Construct Addon Wizard) is a community build tool that wraps this structure using `config.caw.js`, file-per-ACE in `src/aces/`, and `src/runtime/instance.js`. CAW specs and official SDK specs are logically identical — only the file organisation differs.

### addon.json required fields (SDK v2)

Every spec should note these in its Architecture Notes:

```json
{
  "is-c3-addon": true,
  "sdk-version": 2,
  "type": "plugin",
  "id": "author_pluginname",
  "version": "1.0.0.0",
  "supports-worker-mode": true,
  "min-construct-version": "r450"
}
```

- **`sdk-version: 2`** — mandatory. Omitting it or leaving it at `1` causes Construct to reject the addon from r450+.
- **`supports-worker-mode: true`** — strongly recommended. False forces all projects using the addon into slower DOM mode. Only set `false` if the plugin requires direct DOM access without a DOM-side script.
- **`min-construct-version`** — declare when using APIs introduced after r399. Prevents installation on older builds.

### SDK v2 base classes

The base class names changed completely between v1 and v2. Use v2 names in all Architecture Notes:

| Role | SDK v1 (obsolete) | SDK v2 (current) |
|---|---|---|
| Plugin instance | `C3.SDKInstanceBase` | `globalThis.ISDKInstanceBase` |
| World plugin instance | `C3.SDKWorldInstanceBase` | `globalThis.ISDKWorldInstanceBase` |
| Behavior instance | `C3.SDKBehaviorInstanceBase` | `globalThis.ISDKBehaviorInstanceBase` |
| DOM plugin | `C3.SDKDOMPluginBase` | `globalThis.ISDKDOMPluginBase` |
| DOM instance | `C3.SDKDOMInstanceBase` | `globalThis.ISDKDOMInstanceBase` |

### Constructor — no parameters in SDK v2

```js
// SDK v1 (obsolete)
constructor(inst, properties) {
  super(inst);
  if (properties) { /* read props */ }
}

// SDK v2 (current)
constructor() {
  super();
  const properties = this._getInitProperties();
  if (properties) { /* read props */ }
}
```

### Script interface eliminated in SDK v2

In SDK v2 the main instance class **is** the script interface. Every public method and property on the class is automatically accessible from Construct's scripting feature. There is no `GetScriptInterfaceClass()` — delete it if porting from v1.

Recommended architecture: implement core logic as methods/getters on the instance class, then have ACE handlers call those same methods. This means event sheets, the debugger, and runtime scripting all share one implementation.

### TypeScript support

The official SDK ships `.ts` equivalents of every sample file and `ts-defs/` type definitions. Enable via Developer Mode → "Set up TypeScript for addon". TypeScript is optional but recommended for complex addons — it provides autocomplete on all SDK interfaces and catches type errors at compile time.

### ES Modules in runtime scripts

SDK v2 supports `import`/`export` in runtime scripts. To enable:
1. Call `this._info.SetRuntimeModuleMainScript("c3runtime/main.js")` in the editor plugin constructor.
2. All other runtime scripts are `import`-ed from `main.js`.

Specs describing multi-file runtime architectures should use module imports, not script concatenation.

### Timeline integration (properties that animate)

Properties can participate in Construct's timeline system. If a spec includes properties that game designers may want to keyframe (position offsets, blend weights, opacity values, etc.), note:
- Add `interpolatable: true` to the property definition
- Implement `GetPropertyValueByIndex(index)` — returns the current value for that property index
- Implement `SetPropertyValueByIndex(index, value)` — applies a value (absolute, no delta math needed)

Color properties return/receive `[r, g, b]` arrays. Angle properties must convert to/from degrees (the editor always works in degrees).

---

## Step 1 — Name the Plugin

Generate an **evocative, punchy one- or two-word name** that communicates the plugin's domain. Then create a tagline subtitle. Examples from the established naming convention:

| Domain | Name | Tagline |
|---|---|---|
| Match-3 board | **GridForge** | Headless Match-3 Board Engine |
| Card combat | **CardCrypt** | Data-Driven Card Combat Engine |
| Chain-path grid | **ChainReaper** | Grid Chain-Path Combat Engine |
| Utility AI | **MindForge** | Modular Utility AI Engine |
| Wave encounters | **HordeDirector** | Scripted Wave Encounter Engine |
| Combo/fighting | **StrikeChain** | Fighting Game Combo & Attack State Engine |

The name should feel like a developer tool — strong, memorable, and specific. Avoid generic names like "GridManager" or "AISystem". Think of the plugin as a product with a brand.

**Plugin ID format:** `author_pluginname` — all lowercase, underscores only, globally unique. In the **Addon SDK v2** (the current standard as of Construct r450+, 2025), the ID is declared as `PLUGIN_ID = "author_pluginname"` in `plugin.js`/`behavior.js` and must exactly match the `"id"` field in `addon.json`. It cannot be changed after release.

> **SDK v1 → v2:** Legacy addons used `C3.SDKInstanceBase` and `self.C3.Plugins["author_pluginname"]`. The current SDK v2 convention uses `globalThis.ISDKInstanceBase` and `SDK.Plugins.Author_PluginName`. Specs should target v2 — v1 support ends in 2026 (LTS extension only).

---

## Naming Conventions

Every name in a C3 addon spec maps to something a developer types. Correct naming conventions mean the spec is immediately buildable — wrong ones mean the developer has to second-guess every identifier. Follow these rules for all names in every table and architecture note.

---

### Plugin / Behavior ID

```
Format:   author_addonname
Examples: scirra_sprite, myname_cardsystem, studio_pathfinder
Rules:
  - All lowercase
  - Underscores as separators — no hyphens, no spaces, no camelCase
  - Globally unique — prefix with author name to avoid collisions
  - Never change after release — existing projects reference this string
```

---

### ACE Method Names (Actions, Conditions, Expressions)

ACE names are `PascalCase`. They appear in the event sheet, so they must be readable at a glance.

**Actions — verb phrases:**
```
Format:   PascalCase verb phrase describing what the action does
Good:     RegisterCard, SetActiveItem, ResetBoard, SpawnWave, ApplyDamage
Bad:      card_register, setactive, RESET, boardReset, doSomething
```

**Conditions (state checks) — noun/adjective phrases with `Is`, `Has`, `Can`:**
```
Format:   PascalCase — starts with Is / Has / Can / InRange / etc.
Good:     IsItemActive, HasTag, CanActivate, IsBoardFull, IsOnCooldown
Bad:      itemActive, check_item, ItemIsActive (ambiguous — Is prefix is idiomatic)
```

**Conditions (triggers) — `On` + past-tense event:**
```
Format:   PascalCase — always starts with On
Good:     OnItemActivated, OnMatchFound, OnWaveComplete, OnDamageTaken
Bad:      ItemActivated, WhenItemActivates, item_activated, Activate
```

**Expressions — noun phrases or `Get` + noun:**
```
Format:   PascalCase noun or GetNoun — describes the value returned
Good:     ItemCount, ActiveItem, GetItemByIndex, BoardWidth, MatchScore
Bad:      getCount, item_count, COUNT, returnItem
```

**Namespace collision rule:** Conditions and expressions share the same ACE ID namespace in CAW. A condition named `IsReady` and an expression named `IsReady` will collide — one silently overwrites the other. Use distinct names:
```
✓  condition: IsItemReady       expression: ItemIsActive
✗  condition: IsItemActive      expression: IsItemActive  ← collision
```

---

### ACE Category Names

Categories appear as section headers in the Add Action / Add Condition / Add Expression dialogs.

```
Format:   PascalCase_With_Underscores (folder name in CAW)
          Display name overridden in config.caw.js aceCategories (CAW)
          — or — defined in aces.json under "categories" (official SDK v2)

Examples:
  Folder:  Focus_Stack     → Display: "Focus Stack"
  Folder:  Wave_Control    → Display: "Wave Control"
  Folder:  Ability_Tags    → Display: "Ability Tags"

Rules:
  - No spaces in folder/category IDs (spaces break file system mapping)
  - 2–5 categories per plugin is typical
  - Group by feature domain, not by ACE type (not "Actions", "Conditions", "Expressions")
```

> **Official SDK v2 note:** In the raw SDK (not CAW), ACE categories are declared in `aces.json` and display strings go in `lang/en-US.json`. CAW wraps this with its `aceCategories` map in `config.caw.js`. The category ID rules (no spaces, underscore separators) apply in both workflows.

---

### Property IDs

Property IDs are the string keys used with `_getInitProperties()` and `GetPropertyValue()` / `SetPropertyValue()` in editor code.

```
Format:   camelCase
Examples: debugMode, containerLayer, maxItems, initialSpeed, targetObject

Rules:
  - camelCase — no underscores, no spaces
  - Descriptive but concise
  - Stable — changing an ID breaks existing projects that reference it
```

---

### ACE Parameter IDs and Names

Parameter `id` is used internally. Parameter `name` appears in the event sheet as the label.

```
id format:    camelCase — single word or short phrase
name format:  Title Case — what the developer sees in the event sheet
desc:         Sentence-style — what the tooltip says, ends with a period

Examples:
  id: "targetLayer"   name: "Layer"       desc: "The layer to apply the effect to."
  id: "itemId"        name: "Item ID"     desc: "The unique string ID of the item."
  id: "amount"        name: "Amount"      desc: "Value to add. Can be negative."
  id: "strategy"      name: "Strategy"    desc: "Path-finding strategy to use."
```

---

### Event Naming in Spec Tables

The `listName` shown in the event picker and the `displayText` shown in the event sheet row are different strings — both should be specced.

```
Action listName:      Short verb phrase, fits in a narrow picker list
                      "Register card", "Set active item", "Reset board"

Action displayText:   Full sentence with {0} placeholders for parameters
                      "Register card {0}", "Set {0} as active item", "Damage {0} by {1}"

Condition listName:   Short state description or "On X" for triggers
                      "Is item active", "On item activated"

Condition displayText: Complete readable sentence
                      "Item {0} is active", "On item {0} activated"

Expression name:      The expression identifier — PascalCase, no spaces
                      ItemCount, ActiveItem, GetItemByIndex
```

---

### Trigger Names — The `On` Convention

All trigger conditions must start with `On`. This is the universal C3 convention and developers rely on it to distinguish triggers from state-check conditions at a glance.

```
Pattern:  On + [Subject] + [PastTenseVerb]

Good:
  OnMatchFound         OnWaveStarted        OnDamageTaken
  OnItemActivated      OnBoardReset         OnPathComplete
  OnAbilityTriggered   OnCooldownExpired    OnStateChanged

Bad (do not use):
  MatchFound           WhenMatchFound       Match_Found
  ItemActivated        ItemActivate         on_item_activated
```

When a trigger has a filter parameter, the parameter name in the condition should clearly describe what it filters:
```
OnLayerStateChanged(layerName: String)  ← filter: only fires for the named layer
OnAbilityActivated(abilityId: String)   ← filter: only fires for the named ability
```

---

### Count + Index Expression Pair Names

When exposing a variable-length list, the two expressions follow a consistent naming pattern:

```
Count expression:     Count[Noun] or [Noun]Count
  CountItems          AbilityCount        TagCount

Index expression:     Get[Noun]ByIndex or [Noun]AtIndex
  GetItemByIndex      GetAbilityByIndex   GetTagAtIndex

Filtered variants (include the filter param in the name):
  CountAbilitiesByTag(tag: String)
  GetAbilityByTagIndex(tag: String, index: Number)
```

Both expressions in a pair must be in the same ACE category.

---

### Internal Variable Naming (for Architecture Notes)

When describing internal state in Architecture Notes, use these conventions so the spec reads consistently with real CAW code:

```
Private instance vars:   _camelCase (underscore prefix)
  _items                 _activeItem         _cooldownTimer

Plugin ID constant:      lowercase_underscores (matches addon.json "id" field / config.caw.js id)
  "author_pluginname"

Module-scope vars (SPOT): _camelCase at module scope
  _sharedManagers        _sharedNavGraph

Trigger string literals:  PascalCase matching the condition method name exactly
  this._trigger("OnItemActivated")   ← matches c.OnItemActivated.js
```

---

### Anti-Patterns Table

| Anti-pattern | Wrong | Correct |
|---|---|---|
| Inconsistent casing in ACE names | `setActiveItem`, `SetActiveItem`, `set_active_item` | `SetActiveItem` (PascalCase throughout) |
| Trigger missing `On` prefix | `ItemActivated`, `WhenItemActivates` | `OnItemActivated` |
| State check starting with `On` | `OnItemIsActive` (looks like a trigger) | `IsItemActive` |
| Condition/expression same name | condition `IsReady` + expression `IsReady` | `IsItemReady` + `ItemIsActive` |
| Hyphenated combo key | `one-way` | `one_way` |
| Uppercase or space in plugin ID | `Author_PluginName`, `author plugin` | `author_pluginname` |
| Space in category folder | `Focus Stack/` | `Focus_Stack/` |
| Property ID with underscores | `debug_mode` | `debugMode` |
| Expression returning list as string | `GetAllItems` → `"a,b,c"` | `CountItems()` + `GetItemByIndex(i)` |
| Generic action names | `DoAction`, `Execute`, `Run` | `RegisterCard`, `ActivateAbility` |

---

## Step 2 — Write the Overview

Two to three paragraphs covering:
1. What the plugin does and what genre/mechanic it serves
2. What it explicitly does **not** do (rendering, movement, collision — always the developer's job)
3. The design philosophy and why that approach is powerful

---

## Step 3 — The Problem This Addon Solves

Write 2–3 paragraphs explaining **what manual work the plugin replaces**. This is the most persuasive section of the spec for external readers and the clearest framing device for developers deciding whether the plugin fits their project.

Each paragraph should answer one of these questions:
1. What does a developer currently do by hand, and why does it compound? Name the specific tedium: nested event-sheet conditions, per-item boolean variables, timer objects parked on invisible sprites, copy-pasted logic per content entry.
2. What contract does the plugin offer instead? Be specific: "you describe X as data; the plugin handles Y and Z."
3. What becomes possible at scale that wasn't practical before?

**Do not** use marketing language ("powerful", "easy", "seamless"). Describe the concrete replacement. A developer who has felt the pain should recognise themselves in paragraph one.

---

## Step 4 — Key Design Decisions

Write a bullet list (4–7 items) of **ownership, constraint, and responsibility boundaries** a developer must understand before using the plugin. Each item is a named principle formatted as a bold heading followed by 2–4 sentences.

These are the things a developer will discover by accident if you don't tell them upfront. They answer questions like:
- Who owns what? ("The plugin holds the graph; you own the visual.")
- What is deliberately not automatic? ("Evaluation is on-demand, not reactive.")
- What is the one-at-a-time or singleton constraint?
- What does the plugin never do (consequences, rendering, side effects)?
- What must the developer keep in sync manually?
- What breaks if you misunderstand the lifecycle?

**Format:**
```markdown
**You own X — the plugin reads it.** Explanation of the ownership boundary...
**Evaluation is on-demand, not automatic.** Explanation of why...
**One active [thing] at a time.** What happens if you violate this...
**Consequences are yours to implement.** What the plugin fires vs what the developer must do...
```

---

## Step 5 — Key Concepts at a Glance

Write a **3–6 row table** defining the most important domain terms for the plugin. This table is for orientation — someone reading the spec cold should be able to understand the ACE surface after reading it.

Format:
```markdown
| Term | What it means |
|---|---|
| **Storylet** | A single self-contained narrative beat... |
| **World State** | The flat key-value dictionary... |
```

Rules:
- Each definition is one plain sentence, no jargon loops (don't define "match" using the word "match")
- Terms should be the exact words used in the ACE surface (actions, conditions, expressions)
- 3 rows minimum, 6 rows maximum — this is a quick-reference table, not a glossary

---

## Step 6 — Scenarios Where This Addon Excels

Write **4–7 bullet points**, each with a **bolded scenario name** followed by 1–3 sentences describing the concrete fit. These are not full use cases — they are named capability claims.

Each bullet answers: "When is this plugin the obviously right tool?" Focus on the problem type, not the genre. A scenario like "Large content libraries with complex unlock conditions" applies to RPGs, tutorials, procedural generators, and commentary systems equally.

Format:
```markdown
- **Large content libraries with complex unlock conditions.** When you have dozens or hundreds of fragments...
- **Any system that needs "show this exactly once."** Tutorials, first-meeting cutscenes, milestone reactions...
```

Rules:
- At least one scenario should describe scale ("hundreds of entries", "thousands of nodes")
- At least one should name a non-obvious genre or use that surprises the reader
- Do not repeat the use cases from Step 7 verbatim — these are higher-abstraction capability claims

---

## Step 7 — Write the Use Cases (6–8 minimum)

This is the most important section for communicating value. Each use case must:

- Be a **distinct, named game type** with a recognisable reference (e.g. "Slay the Spire Style", "Vampire Survivors Style")
- Describe **concretely** which plugin features make that use case work
- Be 3–6 sentences — enough to paint a clear picture, short enough to scan
- Demonstrate breadth: show the plugin works for multiple genres, not just the obvious one
- Include at least one "unexpected" use case that surprises the reader (a cosy game using a combat system, a rhythm game using frame data, etc.)

**Format each use case as a numbered `###` heading:**
```markdown
### 3. Tower Defence with Board Resource Generation
A game where players match tiles...
```

---

## Step 8 — Properties Panel Table

All configurable properties shown in C3's Properties Panel. Use this table format exactly:

```markdown
| Property | Type | Default | Description |
|---|---|---|---|
| Columns | Integer | 8 | Number of columns in the grid |
```

**Full property type reference:**

| Spec type | Notes |
|---|---|
| `Integer` | Whole number. Supports `minValue` / `maxValue`. |
| `Float` | Decimal number. |
| `Percent` | Stored as 0–1 internally, shown as 0–100% in the Properties Bar. |
| `Boolean` | Checkbox. |
| `String` | Single-line text. |
| `Long String` | Multi-line text. |
| `Dropdown` | List the option keys in the Description field: `` `option_a`, `option_b` `` — use underscores, **not hyphens**. |
| `Color` | Color picker. Default expressed as `[r, g, b]` (0–1 each). |
| `Object` | Object reference picker. **Stores a SID, not a name.** In editor code resolve via `IProject.GetObjectClassBySID(sid)`. Do not use `GetObjectTypeByName()` with the property value — it will fail. |
| `Project File` | File picker from the Project Bar. **Stores a SID, not a filename.** In editor code resolve via `IProject.GetProjectFileBySID(sid)`. The resolved `IProjectFile.GetPath()` gives the export path (e.g. `"media/music.webm"`), not the Project Bar display path. |
| `Font` | Font picker. |
| `Link` | Clickable link that invokes a callback when clicked in the Properties Bar. No stored value. |
| `Info` | Read-only text label. No stored value — used to display status or hints to the user. |
| `Group` | Section header — no value, just visual grouping in the Properties Bar. |

**Three Dropdown gotchas every spec must note:**
1. Option keys must use underscores, not hyphens (`one_way` not `one-way`). Hyphenated keys always fail comparison at runtime.
2. At runtime, Dropdown parameters arrive as a **0-based integer index**, not the key string. Addon code must map it: `const mode = ["one_way", "two_way"][comboValue]`.
3. The same rule applies to Dropdown *properties* from `_getInitProperties()` — they also arrive as indices.

**Property declaration order is fixed.** Properties are read at runtime by index position, not by name. Reordering properties in the config breaks all existing index references. Note in the spec if any properties are order-sensitive.

---

## Step 9 — Data Structures (if applicable)

For plugins that consume JSON data (card definitions, enemy types, wave layouts, etc.), document each data structure as a **named JSON block** with inline comments explaining each field. Use this format:

````markdown
### Card Definition
Registered via `Register Card` action:
```json
{
  "id":         "strike",
  "cost":       1,
  "type":       "Attack",
  "baseValues": { "damage": 6 },
  "tags":       ["basic"]
}
```
````

---

## Step 10 — Actions Table

Group actions into logical subsections (Setup, Gameplay, Combat, etc.). Each action entry:

```markdown
| Action | Parameters | Description |
|---|---|---|
| `Create Board` | — | Initialises the internal grid... |
| `Set Cell` | col (Number), row (Number), pieceType (Number) | Directly assigns a piece type... |
```

**Rules for actions:**
- Parameter names are lowercase and descriptive, with their type noted in parentheses
- `—` for actions with no parameters
- Descriptions start with a verb and explain *what happens*, including which event fires as a result
- Group count: 2–5 subsections per plugin

**ACE parameter types** (use these exact type names in specs):

| Type | Widget | Notes |
|---|---|---|
| `String` | Text input | |
| `Number` | Number input | |
| `Any` | Expression (string or number) | |
| `Boolean` | Checkbox | |
| `Dropdown` | Options list | Keys must use underscores. Value arrives as 0-based index at runtime, not the key string. |
| `Object` | Object picker | |
| `Layer` | Layer picker | |
| `Layout` | Layout picker | |
| `Key` | Keyboard key picker | |

**Two ACE rules that affect spec design:**
- **Async actions** — if an action needs to wait for a result (file load, network call), mark it `[Async]` in the spec. C3 awaits the Promise before continuing event sheet execution.
- **Condition/expression namespace** — in CAW, condition and expression ACE IDs share the same namespace. A condition and expression cannot have the same name. Use distinct names: e.g. `IsAbilityReady` (condition) vs `AbilityIsActive` (expression).

---

## Step 11 — Conditions Table

Two subsection types: **Events** (things that fire) and **State Checks** (boolean queries).

**Events format:**
```markdown
| Condition | Notes |
|---|---|
| `On Match Found` | Fires once per distinct match group. Use `MatchType` expression inside this trigger. |
```

**State Checks format:**
```markdown
| Condition | Parameters | Description |
|---|---|---|
| `Is Cell Empty` | col (Number), row (Number) | True if the cell holds no piece. |
```

Always note which **expressions are available** inside event triggers — this is critical information for developers.

**Trigger accuracy rules:**
- Triggers have `isTrigger: true` and are **not invertible**. State-check conditions are invertible.
- If a trigger has a parameter (e.g. a layer name to filter on), the condition's return value acts as a **filter** — C3 only fires the event where the function returns `true`. The "current" value must be stored in an instance variable *before* calling `_trigger()`. Make this clear in the Notes column.
- A trigger fired with a filter parameter should document: "Fires when X. Filter by [param] — only fires for listeners where [param] matches."

---

## Step 12 — Expressions Table

Full table of every readable value the plugin exposes:

```markdown
| Expression | Returns | Description |
|---|---|---|
| `PieceType(col, row)` | Number | Piece type ID at the given cell. Returns -1 if empty. |
| `MatchCount` | Number | Pieces in the current match group (inside On Match Found). |
```

**Returns types:** `Number`, `String`, `Any`

Note context-sensitivity: if an expression is only meaningful inside a specific event trigger, say so in the Description column.

**Expression parameter rule:** Expression parameters do **not** support default values. Never spec an expression parameter with a default — it is not supported and causes build errors.

**Variable-length lists — always use Count + Index, not strings.** When the plugin exposes a list of items (abilities, waypoints, tags, inventory), the C3-idiomatic API is a pair of expressions:
- `CountItems()` — returns the number of items
- `GetItemByIndex(index)` — returns the item at a 0-based index

Event sheet usage via C3's built-in `loopindex`:
```
Repeat MyPlugin.CountItems() times
  → action using MyPlugin.GetItemByIndex(loopindex)
```

Do **not** spec a comma-separated string with `tokencount`/`tokenat`. It is non-idiomatic, O(n²) on large lists, and breaks for item IDs containing commas.

---

## Step 13 — Architecture & Design Notes

Minimum 4–6 named notes explaining the non-obvious design decisions. Each note should:
- Have a **bold title** (2–4 words)
- Be 2–5 sentences
- Explain *why* the design is this way, not just *what* it does
- Address common developer questions (timing, multi-instance support, serialisation, integration with other plugins)

Standard architecture notes to always consider including:

- **Headless Philosophy** — no rendering, why that's powerful
- **Timing/Frame Model** — how the plugin's clock works. Note that per-frame logic runs via `_tick()` and reads `this.runtime.dt` (seconds since last frame) — delta time is not passed as a parameter.
- **Initialisation Order** — data structures are always initialised in `constructor()`. C3 can call ACE actions before `onCreate()` fires (e.g. on Start of Layout), so Maps, Sets, and arrays must exist before `onCreate()` runs.
- **Multiple Instances** — whether and how multiple copies coexist on the same layout
- **Data-Driven Content** — how to add new content without touching the plugin
- **Serialisation** — save/load via `_saveToJson()` / `_loadFromJson()`, and rollback netcode compatibility
- **Cross-Plugin Compatibility** — how this plugin plays with others in this suite
- **IsSingleGlobal / Shared State** — if applicable: call out the singleton pattern. Note that `onCreate()` fires once for `IsSingleGlobal` plugins. Layer refs cached there go stale after a layout change — always resolve fresh from `this.runtime.layout` inside actions.
- **Collection Iteration** — if the plugin exposes lists, note the Count + Index expression pair and why comma-separated strings are not used
- **Rendering Model** — world-type plugins only: describe the editor `Draw()` approach. Note that runtime rendering uses C3's standard pipeline — the plugin does not issue draw commands at runtime. State setup order: blend mode → fill mode → colour → texture → draw quad.
- **Dynamic Textures** — world plugins with procedural or video rendering: describe the create/update/delete lifecycle. Note that `UpdateTexture()` cannot resize — delete and recreate if dimensions change. Note that DOM types (`HTMLImageElement`, etc.) are unavailable in worker-mode exports.
- **Editor Integration** — editor-integrated plugins (those using IProject APIs): list which actions modify the project, state the undo requirement (`UndoPointChangeObjectInstancesProperty` before any property change), and flag async operations (`CreateObjectType()`, `AddAnimation()`, `AddFrame()` are all async and must be awaited).
- **Cross-Addon Dependencies** — if the spec calls for reading another addon's editor class via `GetExternalSdkInstance()`, note that only documented, stable APIs of that class should be used; Scirra does not support crashes from third-party inter-addon coupling, and the dependency may break on future updates of the other addon.
- **Worker Mode Compatibility** — if the plugin sets `supports-worker-mode: false` in `addon.json`, explain why (DOM API dependency that cannot be moved to a DOM-side script). If it's compatible, note whether a DOM-side script is used for any browser API calls.
- **Module Architecture** — for plugins with significant runtime logic split across multiple files: describe the import graph (`main.js` → `instance.js` → `state.js` etc.) so developers understand where to extend the plugin.
- **Timeline-Animatable Properties** — if any properties are marked `interpolatable: true`, note which ones, and confirm that `GetPropertyValueByIndex` / `SetPropertyValueByIndex` are implemented. Note any caching that must be invalidated when `SetPropertyValueByIndex` fires.

---

## Step 14 — Document Footer

Always end with:
```markdown
---
*PluginName v1.0.0 — Plugin Specification*
```

---

## Full Document Structure (Template)

Use the correct header for the plugin type being specced:

**Object plugin (invisible logic):**
```markdown
# PluginName — C3 Plugin Specification
### [Tagline]

**Plugin ID:** `author_pluginname`
**Type:** Plugin — Object (`IsSingleGlobal: false`)
**Category:** [Category]
**Version:** 1.0.0
```

**Object plugin (single global manager):**
```markdown
**Type:** Plugin — Object (`IsSingleGlobal: true`)
```

**World plugin (visible on canvas):**
```markdown
**Type:** Plugin — World
**Rendering:** [image-based / procedural / placeholder rect]
```

**Behavior:**
```markdown
**Type:** Behavior
**Attaches to:** [Any world object / Sprite only / etc.]
```

**Full structure:**
```markdown
# PluginName — C3 Plugin Specification
### [Tagline]

**Plugin ID:** `author_pluginname`
**Type:** [from above]
**Category:** [Category]
**Version:** 1.0.0

---

## Overview
[3 paragraphs: what it does, what it does NOT do, design philosophy]

---

## The Problem This Addon Solves
[2–3 paragraphs: what manual work it replaces, the compounding pain, the contract it offers instead]

---

## Key Design Decisions
[4–7 bold-named bullets: ownership boundaries, what is deliberately not automatic, one-at-a-time constraints, what the plugin never does]

---

## Key Concepts at a Glance
[Table: Term | What it means — 3–6 rows, one plain sentence per term]

---

## Scenarios Where This Addon Excels
[4–7 bolded bullet points: named capability claims, at least one at scale, at least one surprising genre]

---

## Example Game Use Cases
### 1. [Name (Reference Style)]
### 2. ...
[6–8 use cases]

---

## Core Concepts   ← optional, include for complex plugins
[Named concept definitions]

---

## Properties Panel
[Table: Property | Type | Default | Description]

---

## Data Structures   ← omit if not applicable
[JSON blocks per structure, all fields explained]

---

## Built-in [X] Types   ← omit if not applicable
[Table of enum values]

---

## Actions
### [Group 1 — e.g. Setup]
[Table: Action | Parameters | Description]
### [Group 2 — e.g. Gameplay]
[Table]

---

## Conditions
### Events
[Table: Condition | Notes — include which expressions are available inside each trigger]
### State Checks
[Table: Condition | Parameters | Description]

---

## Expressions
[Table: Expression | Returns | Description]

---

## Debugger Support   ← include if plugin exposes runtime state worth inspecting
[Describe what the _getDebuggerProperties() sections expose and why]

---

## Architecture & Design Notes
[4–6 bold-titled paragraphs, each explaining *why* not just *what*]

---
*PluginName v1.0.0 — Plugin Specification*
```

---

## Plugin Type Reference

Every spec must declare the correct plugin type in its header. Use this to choose:

| Use case | `addonType` | `type` | SDK v2 base class | Notes |
|---|---|---|---|---|
| Invisible logic / manager | `PLUGIN` | `OBJECT` | `globalThis.ISDKInstanceBase` | Most common. No canvas presence. |
| Visible on-canvas object | `PLUGIN` | `WORLD` | `globalThis.ISDKWorldInstanceBase` | Has `Draw()`, position, size, angle. |
| Attaches to existing objects | `BEHAVIOR` | — | `globalThis.ISDKBehaviorInstanceBase` | `this` = behavior; `this.instance` = the attached object |
| One global instance | `PLUGIN` | `OBJECT` + `IsSingleGlobal: true` | `globalThis.ISDKInstanceBase` | Best for audio managers, save systems, UI controllers |
| DOM-access plugin | `PLUGIN` | `OBJECT` | `globalThis.ISDKDOMInstanceBase` | Requires DOM-side script; `supports-worker-mode` may still be `true` |

**`IsSingleGlobal: true`** — one instance exists globally. `onCreate()` fires once. Any layer refs cached there go stale after a layout change — the spec's Architecture Notes must flag this if the plugin resolves layers.

**Behavior specs** require calling out the `this` vs `this.instance` distinction in Architecture Notes. `this.instance` is the C3 object the behavior is attached to. `this.instance.behaviors` is an **object** (not an array) — iterate with `Object.values()`.

---

## Behavior Addon Specs

When writing a spec for a behavior (not a plugin), apply these additional rules:

**In the spec header**, use `**Type:** Behavior` and note the expected host object type (e.g. "Attach to any world object", "Designed for Sprite objects").

**In the Properties Panel section**, note that behavior properties appear in the Properties Bar when the behavior is selected on its host object — same table format applies.

**In Architecture Notes**, always include:
- **`this` vs `this.instance`** — clarify that `this` is the behavior instance (where ACEs and `_tick` run), and `this.instance` is the C3 object it is attached to.
- **Initialization** — `this.instance` is `null` in the behavior `constructor()`. Any code that accesses `this.instance` must be deferred to `_tick()` or `onCreate()`.
- **Sibling behaviors** — if the behavior reads from another behavior on the same object (e.g. Platform), note that `this.instance.behaviors` is keyed by internal name. Use `behaviorType.name` to identify sibling behaviors reliably (known names: `"Platform"`, `"Solid"`, `"Jumpthru"`, `"Physics"`, `"Bullet"`, `"Pathfinding"`).

---

## World Plugin Specs

When writing a spec for a **world-type plugin** (`PLUGIN_TYPE.WORLD`) — one that has a visible canvas presence — apply these additional rules:

**In the spec header**, use `**Type:** Plugin (World)` and note whether the plugin uses its own image, renders procedurally, or is a pure bounding-box overlay.

**The Draw interface** — world plugins implement `Draw(iRenderer, iDrawParams)` in their editor instance. The spec's Architecture Notes should describe the rendering approach at a high level:

```
**Rendering Model** — This plugin draws [describe: its image / procedurally / a placeholder rect]
in the editor Layout View using the IWebGLRenderer interface. At runtime, the standard C3 rendering
pipeline handles the visual; the plugin does not issue draw commands at runtime.
```

**IWebGLRenderer state model** — the renderer uses a 4-step persistent state: blend mode → fill mode → colour → texture. All four must be set before drawing. The correct standard pattern for image-based world plugins is:

```
1. SetAlphaBlendMode()          ← always first
2. if texture null: SetColorFillMode() + SetColorRgba() → Rect() → return
3. SetTextureFillMode()         ← after texture confirmed loaded
4. SetTexture(texture)
5. ResetColor()                 ← full opacity white tint
6. Quad3(inst.GetQuad(), GetTexRect())   ← GetTexRect() gives correct UV — never hardcode 0,0,1,1
```

**Always use `GetTexRect()`** when drawing a texture. Construct spritesheets images onto atlases; the correct UV sub-region comes from `GetTexRect()`, not a hardcoded full-rect.

**Dynamic textures** — if the plugin renders procedurally (video, canvas, programmatic graphics), the spec's Architecture Notes should describe the dynamic texture lifecycle:
- Created once via `CreateDynamicTexture(w, h, opts)` with pixel format, wrap mode, and sampling
- Updated each frame with `UpdateTexture(data, tex)` — data can be `HTMLImageElement`, `HTMLVideoElement`, `HTMLCanvasElement`, `ImageBitmap`, `OffscreenCanvas`, or `ImageData`
- **Cannot be resized** — if dimensions need to change, delete and recreate the texture
- Must be explicitly released via `DeleteTexture(tex)` in `Release()` to avoid GPU memory leaks
- In worker-mode exports: only `ImageBitmap`, `OffscreenCanvas`, and `ImageData` are safe — DOM types (`HTMLImageElement`, etc.) will fail

**In Properties Panel**, world plugins have access to additional standard properties if enabled in config (via `AddCommonACEs`): Position, Size, Angle, Appearance, Z-order. Note which of these the plugin exposes.

**Sampling modes** — if the plugin renders a texture, it inherits a `Sampling` property from `IWorldInstance`. Note in the spec whether the plugin respects sampling or uses a fixed mode. Use `GetActiveSampling()` (not `GetSampling()`) to get the resolved mode — these differ when sampling is set to `"auto"`, which inherits from the layer/layout/project.

**`iDrawParams.GetDt()`** — the delta-time in `IDrawParams` is only reliable when the Layout View is continuously animating (e.g. user dragging near the edge). At all other times it holds a dummy non-zero value. Specs should not describe per-frame editor animation that depends on accurate `GetDt()` values.

**`ILayoutView.Refresh()`** — schedules a Layout View redraw. Specs must not suggest calling this on a timer or at a fixed interval — it wastes battery and CPU. Only call it in response to a meaningful state change (e.g. a property changing, an async load completing).

**Geometry types** — world plugin specs reference the SDK geometry classes. Use these names precisely:
- `SDK.Rect` — axis-aligned bounding box. Methods use getter/setter style (`getLeft()`, not `.left`). `width()` / `height()` can be negative if sides are inverted — call `normalize()` to fix. Constructor: `new SDK.Rect(left, top, right, bottom)`.
- `SDK.Quad` — rotated bounding quad (four corners: `tl`, `tr`, `br`, `bl`). The main primitive passed to renderer draw calls. Constructor top-right Y parameter is `try_` (with underscore — `try` is a reserved JS word). Use `setFromRotatedRect(rect, angleRadians)` to build from a rotated layout rect. `getBoundingBox(rect)` writes the AABB into a passed `SDK.Rect` (avoids allocation).
- `SDK.Color` — premultiplied RGBA (0–1 per channel). The renderer requires premultiplied alpha. `IWorldInstance.GetColor()` returns premultiplied. Do not call `unpremultiply()` unless specifically needed — it is lossy.

---

## Editor-Integrated Plugin Specs

Some addons modify the project from the editor — importers, setup wizards, configuration tools. These are distinct from headless runtime logic plugins. When writing a spec for an editor-integrated plugin, apply these rules:

**In the spec header**, use `**Type:** Plugin (Object)` and add a note: `**Editor Integration:** Yes — uses IProject API to modify the project model`.

**The entry point is `IProject`**, accessed from any editor instance method via `this._inst.GetProject()` (or `GetBehaviorInstance().GetProject()` for behaviors). Key IProject capabilities to reference in specs:

| IProject method | Purpose |
|---|---|
| `GetObjectTypeByName(name)` | Look up an existing object type by name (case-insensitive) |
| `GetObjectClassBySID(sid)` | Resolve an "Object" property value to an IObjectType or IFamily |
| `GetProjectFileBySID(sid)` | Resolve a "Project File" property value to an IProjectFile |
| `await CreateObjectType(pluginId, name)` | Add a new object type. Name may be adjusted — always call `GetName()` on the result. |
| `CreateFamily(null, members)` | Create a family from an array of IObjectType (all must use the same plugin) |
| `GetInstanceByUID(uid)` | Look up an instance by its stable editor UID |
| `AddOrReplaceProjectFile(blob, path, kind?)` | Import a file into the project. kind: `"general"`, `"sound"`, `"music"`, `"video"`, `"font"`, `"icon"` |
| `ShowImportAudioDialog(fileList)` | Open Construct's audio import dialog with transcoding. Prefer PCM WAV input. |
| `EnsureFontLoaded(fontName)` | Required before any font rendering in a world plugin's `Draw()` |
| `UndoPointChangeObjectInstancesProperty(instances, propertyId)` | **Call before changing an instance property** to make the change undoable |

**Undo is mandatory for property changes.** Any spec that describes an editor action modifying instance properties must include a note that `UndoPointChangeObjectInstancesProperty(instance, propertyId)` must be called first. Omitting it makes the change irreversible to the user.

**`ILayout.GetEventSheet()` can return null.** Layouts are not required to have an event sheet. Any spec that reads the event sheet of a layout must null-check the result.

**`IObjectType.GetAllInstances()` returns instances across all layouts.** If the spec only needs instances on the current layout, filter by `inst.GetLayout()`.

**`IObjectType.CreateWorldInstance(layer)` requires a model-layer** (`ILayer` from `ILayout.GetAllLayers()`), not a runtime layer. These are different objects.

**Architecture Notes for editor-integrated plugins** should always include:
- **Editor vs Runtime** — clarify which features run in the editor and which at game runtime
- **Undo Support** — note which actions are undoable and what calling pattern makes them so
- **Async Operations** — `CreateObjectType()` and `AddAnimation()` are async; the editor instance code must await them

---

## ACE Authoring Field Reference

Each ACE file exports a `config` object. When writing specs, use these field names precisely — they map directly to what developers fill in.

### Action config fields

```js
export const config = {
  listName:    "Do Something",         // shown in the Add Action picker list
  displayText: "Do {0} with {1}",      // shown in the event sheet ({0} = first param)
  description: "What it does. Use for X.", // tooltip — keep beginner-friendly
  isAsync:     false,                  // true = returns a Promise; C3 awaits it
  highlight:   false,
  deprecated:  false,
  params: [
    { id: "target", name: "Target", desc: "...", type: "string", initialValue: '""' }
  ],
};
export const expose = false;  // true = copies the function onto the instance prototype
                              //        allowing this.actionName() calls from other ACEs
```

### Condition config fields

```js
export const config = {
  listName:    "Is something true",
  displayText: "Is {0} true",
  description: "True when X.",
  isTrigger:   false,     // true = trigger (fired by code), false = polled state check
  isInvertible: true,     // false for triggers — triggers cannot be inverted
  highlight:   false,
  deprecated:  false,
  params: [],
};
```

### Expression config fields

```js
export const config = {
  returnType:  "string",   // "string", "number", or "any"
  description: "Returns X.",
  highlight:   false,
  deprecated:  false,
  params: [
    {
      id:   "layerName",
      name: "Layer name",
      desc: "The layer to query.",
      type: "string",
      // ⚠ DO NOT add initialValue to expression params — unsupported
    },
  ],
};
```

### The `expose` flag

`expose: true` copies the ACE function onto the instance prototype so it can be called as `this.actionName()` from other ACEs. Use `expose: false` for actions that only need to run from the event sheet.

### Spec implications

When naming ACEs in a spec, use the same two-part naming convention developers will use in file names:
- `c.IsAbilityReady.js` → condition method `IsAbilityReady`
- `e.AbilityIsActive.js` → expression method `AbilityIsActive`
- Condition and expression method names must be distinct (they share a namespace in CAW)

---

## Runtime API Reference for Spec Writers

When describing how a plugin works internally in Architecture Notes, use these precise API references. Developers will rely on this to understand how to implement the spec.

### Accessing objects and instances

```js
this.runtime.objects              // iterable of all IObjectType in the project
this.runtime.objects.SpriteName   // access a specific object type by name
inst.getAllInstances()             // array of all instances of that type (across all layouts)
inst.getFirstInstance()           // first instance or null

// Iterate all instances of all types:
for (const objType of this.runtime.objects) {
  for (const instance of objType.getAllInstances()) { ... }
}
```

### Timing

```js
this.runtime.dt          // delta time in seconds (read inside _tick())
this.runtime.dt * 1000   // delta time in milliseconds
```

### Layout and layers (runtime)

```js
this.runtime.layout            // current ILayout
this.runtime.layout.name       // string
this.runtime.layout.width      // px
this.runtime.layout.height     // px
this.runtime.layout.getLayer("LayerName")  // ILayer | null — searches all depths
```

### Runtime ILayer properties

These are the layer properties available *at runtime* (not the editor-model ILayer from Section 21):

```js
layer.name                     // string (read-only)
layer.index                    // number — Z-order index, bottom = 0 (read-only)
layer.isVisible                // boolean get/set — this layer's own visibility
layer.isSelfAndParentsVisible  // boolean read-only — true only if layer AND all parents visible
layer.isInteractive            // boolean get/set
layer.isSelfAndParentsInteractive  // boolean read-only
layer.opacity                  // number 0–1 get/set
layer.scrollX / layer.scrollY  // number get/set — scroll offset in px
layer.backgroundColor          // [r, g, b] (0–1 each) get/set
layer.isTransparent            // boolean get/set
layer.parentLayer              // ILayer | null
layer.subLayers()              // Iterator<ILayer> — direct children only
layer.allSubLayers()           // Iterator<ILayer> — all descendants, recursive
layer.parentLayers()           // Iterator<ILayer> — walks up the parent chain
```

> **`isSelfAndParentsVisible` vs `isVisible`** — a layer can be `isVisible = true` but still not draw because a parent group is hidden. Use `isSelfAndParentsVisible` when you need to know whether the layer is actually rendered.

> **`groupRef.getLayer("name")` only searches direct children** — it misses nested layers. Use `allSubLayers()` with a name check, or `this.runtime.layout.getLayer()` which searches all depths.

### Instance properties (runtime)

```js
instance.x / instance.y        // position in layout coords
instance.width / instance.height
instance.angle                  // radians
instance.layer                  // runtime ILayer
instance.timeScale = 1.0        // per-instance time scale override
instance.restoreTimeScale()     // revert to following the global time scale
```

### Getting an instance by UID

```js
const inst = this.runtime.getInstanceByUid(uid);
if (inst === null) { /* destroyed — remove from any tracking structures */ }
```

### Collision queries (runtime)

```js
// Broadphase spatial query — much faster than getAllInstances() + manual checks
const candidates = this.runtime.collisions.getCollisionCandidates(
  [objectTypeA, objectTypeB],   // IObjectType references
  { left: x, top: y, right: x + w, bottom: y + h }
);
const unique = new Set(candidates);  // may return duplicates
```

---

## Layer API for Spec Writers

When designing plugins that manipulate layers — focus managers, UI systems, transition engines — use these patterns in the spec's Architecture Notes to describe correct implementation:

**Resolving a layer safely:**

Always null-check. Layer names can change; always use `getLayer()` rather than caching a reference across layouts.

```js
const layer = this.runtime.layout.getLayer(this._getProperty("targetLayer"));
if (!layer) return;  // named layer doesn't exist
```

**`IsSingleGlobal` plugins must never cache layer refs across layouts:**

```js
// ✗ WRONG — cached ref becomes invalid after layout change
onCreate() { this._uiLayer = this.runtime.layout.getLayer("UI"); }

// ✓ CORRECT — resolve fresh inside each action
_getUiLayer() { return this.runtime.layout.getLayer(this._getProperty("uiLayer")) ?? null; }
```

**Moving layers (Z-order reordering):**

```js
// Feature-detect before calling — not available on all C3 builds
if (typeof this.runtime.layout.moveLayerToIndex === "function") {
  this.runtime.layout.moveLayerToIndex(layerRef, index);
}
```

**Iterating nested layers (group containers):**

```js
// allSubLayers() walks all descendants recursively
for (const layer of containerLayer.allSubLayers()) {
  if (layer.name === targetName) return layer;
}
```

---

## C3 Debugger Support Spec Section

For plugins with significant internal state, include a **Debugger Support** section in the spec. This tells developers to implement `_getDebuggerProperties()` — available in the C3 editor (F12 during preview) to inspect live state.

**What to include in the spec's Debugger Support section:**
- Which internal state variables are worth exposing (active item, stack depth, timer values, mode flags)
- How to group them (one collapsible section per major subsystem)
- The translation string rule: all `title` and `name` strings must be prefixed with `$` to mark them as literal — otherwise C3 tries to look them up as translation keys and logs an error every frame

**Example spec text:**

```markdown
## Debugger Support

The plugin exposes live state via `_getDebuggerProperties()` in the C3 Debugger panel.

Sections:
- **$[PluginName] — State**: current mode, active item, total registered items
- **$[PluginName] — Per-Item**: one collapsible section per registered item showing its id, state, and value

All title and name strings use a `$` prefix to bypass C3's translation key lookup. Omitting this prefix causes a logged error every frame.
```

---

## DOM Plugin Spec Guidance

For plugins that require DOM access (browser APIs unavailable in C3's runtime sandbox), spec them as DOM-side plugins. This is the correct pattern — not a workaround.

**In the spec header:** add `**DOM-side:** Yes — requires \`hasDomside: true\`` 

**In Architecture Notes**, include a **DOM Communication** note:

```markdown
**DOM Communication** — This plugin uses a DOM-side script (`src/domside/index.js`) to
access [browser API — e.g. Web Audio, WebRTC, clipboard]. The runtime instance sends
messages to the DOM side via `this._sendToDOM("message-id", data)` and registers reply
handlers via `this._addDOMMessageHandler("reply-id", callback)`. Async operations use
`this._sendToDOMAsync("message-id", data)` which returns a Promise the action can await.
```

**DOM plugin limitations to note in specs:**
- DOM-side code runs in a separate context from C3's runtime sandbox
- No direct access to C3 runtime objects or event sheets from the DOM side
- All data must be passed via the message channel (serialisable values only)
- In worker mode (C3's default), the DOM side and runtime side run on separate threads — do not assume synchronous coordination

---

Use this section to verify every spec is technically accurate and immediately buildable. Cross-check all API names, parameter types, and lifecycle claims against these facts before finalising.

### Plugin type flags

```js
// config.caw.js
IsSingleGlobal:    true   // Only one instance. Use for manager-type plugins.
CanBeBundled:      true   // Standard — always include
IsDeprecated:      false

// World plugins only:
IsResizable / IsRotatable / HasImage / SupportsZElevation
SupportsColor / SupportsEffects

// Behaviors only:
IsOnlyOneAllowed:  false   // Prevent adding more than one of this behavior per object
```

### Instance lifecycle — what belongs where

| Method | `this.runtime` available | Rule |
|---|---|---|
| `constructor()` | ❌ | Data structures (Maps, Sets, arrays), `_setTicking(true)`, `_getInitProperties()` |
| `onCreate()` | ✅ | Layer resolution, runtime events, anything needing `this.runtime` |
| `_tick()` | ✅ | Per-frame logic. Delta time = `this.runtime.dt` (seconds) — **not** passed as a parameter |
| `_release()` | ✅ | Cleanup. Must call `super._release()`. |
| `_saveToJson()` / `_loadFromJson(o)` | ✅ | Serialisation for savegames and `persistAcrossLayouts` |

**Critical:** C3 can call ACE actions before `onCreate()` fires (e.g. if a user places an action at "Start of Layout"). All Maps, Sets, and arrays that actions touch must be initialised in `constructor()`, not `onCreate()`. Specs must not suggest initialising data in `onCreate()`.

### ACE file naming (CAW)

- Actions: `a.ActionName.js` or `act.ActionName.js`
- Conditions: `c.ConditionName.js` or `cnd.ConditionName.js`
- Expressions: `e.ExpressionName.js` or `exp.ExpressionName.js`
- Category folders: `PascalCase_With_Underscores`. No spaces. Override display names via `aceCategories` in config.
- **Namespace rule:** Condition and expression IDs share the same namespace in CAW. A condition and an expression cannot have the same name — one silently wins. Always use distinct names.

### Parameter type accuracy

| Type | Widget | Runtime value |
|---|---|---|
| `string` | Text | string |
| `number` | Number | number |
| `any` | Expression | string or number |
| `boolean` | Checkbox | boolean |
| `combo` | Dropdown | **0-based integer** (not the key string) |
| `object` | Object picker | object reference |
| `layer` | Layer picker | layer reference |
| `layout` | Layout picker | layout reference |
| `keyb` | Key picker | key code |

Combo `initialValue` must match an item **key** (not display label). Keys must use underscores, not hyphens. Expression params must **not** have `initialValue`.

### Trigger pattern

```
// Before calling _trigger(), store the current value:
this._lastItem = itemId;
this._trigger("OnItemChanged");

// The condition function acts as a filter:
export default function(itemId) {
  return this._lastItem === itemId;
}
```

### Common gotchas to flag in Architecture Notes

Flag any of these that apply to the spec being written:

| Gotcha | What to note |
|---|---|
| **Stale layer refs** | `IsSingleGlobal` plugins: `onCreate()` fires once. Layer refs cached there are invalid after layout changes. Always resolve from `this.runtime.layout` inside actions. |
| **ACE before `onCreate()`** | All data structures must be in `constructor()`. |
| **`_tick()` delta time** | `this.runtime.dt` is seconds. Not a parameter. |
| **Combo is an index** | Runtime receives `0`, `1`, `2`… map to keys before comparing. |
| **No hyphens in combo keys** | `one_way` not `one-way` — hyphenated keys always fail comparison. |
| **Condition/expression namespace** | Same ACE ID space in CAW — use distinct names. |
| **Behavior `this.instance` null** | Available in `_tick()` / `onCreate()`, not `constructor()`. |
| **`behaviors` is an object** | `Object.values(this.instance.behaviors)` to iterate. Use `behaviorType.name` to identify. |
| **`moveLayerToIndex` availability** | Not on all C3 builds. Feature-detect before calling. |
| **`try_` in Quad** | Top-right Y is `try_` (JS reserved word). |
| **Premultiplied alpha** | Renderer requires premultiplied. `GetColor()` returns premultiplied. `unpremultiply()` is lossy. |
| **Rect getter/setter style** | `rect.getLeft()`, not `rect.left`. `width()` / `height()` can be negative — `normalize()` fixes. |
| **`Object` property stores SID** | Use `IProject.GetObjectClassBySID(sid)` in editor code. `GetObjectTypeByName()` with the raw property value will fail. |
| **`Project File` property stores SID** | Use `IProject.GetProjectFileBySID(sid)`. `GetProjectFileByName()` takes a filename string, not the property value. |
| **`IProjectFile.GetPath()` is the export path** | Not the Project Bar path. `media/music.webm`, not `Music/music.webm`. |
| **`ILayout.GetEventSheet()` can be null** | Layouts don't require an event sheet. Always null-check before use. |
| **`IObjectType.GetAllInstances()` spans all layouts** | Filter by `inst.GetLayout()` if only the current layout is needed. |
| **Editor `ILayer` vs runtime layer** | `ILayout.GetAllLayers()` returns editor model layers — not the same as runtime `this.runtime.layout.getLayer()`. They have different APIs. |
| **`CreateObjectType()` name may change** | If the requested name is taken, Construct picks a different one. Always call `GetName()` on the returned `IObjectType`. |
| **Property change undo** | `UndoPointChangeObjectInstancesProperty(instance, propertyId)` must be called **before** any programmatic property change, or the change cannot be undone by the user. |
| **Dynamic texture no-resize** | `UpdateTexture()` cannot resize. If dimensions change, delete and recreate the texture with `CreateDynamicTexture()`. |
| **Dynamic texture worker mode** | In worker-mode exports, `HTMLImageElement`, `HTMLVideoElement`, and `HTMLCanvasElement` are unavailable. Use `ImageBitmap`, `OffscreenCanvas`, or `ImageData` instead. |
| **`iDrawParams.GetDt()` is unreliable** | Only valid during continuous Layout View animation (e.g. edge-drag scroll). Elsewhere it holds a dummy non-zero value. Don't use it for frame-accurate editor animation. |
| **`ILayoutView.Refresh()` battery cost** | Don't call on a timer. Call only in response to a meaningful state change. |
| **`GetTexRect()` not 0,0,1,1** | Always use `GetTexRect()` for UV source rect when drawing textures. Construct spritesheets images — the UV region is almost never the full 0–1 range. |
| **`IFamily.SetMembers()` homogeneity** | All members must use the same plugin. Adding a Sprite and a Tiled Background to the same family is not allowed. |
| **`IContainer` minimum members** | A container becomes inactive (effectively deleted) if it drops below 2 members. Check `IsActive()` after `RemoveObjectType()`. |
| **Font rendering requires EnsureFontLoaded** | Call `IProject.EnsureFontLoaded(fontName)` before any text rendering in a world plugin's `Draw()`, or the font may not be available. |

### IsSingleGlobal vs SPOT vs Multi-Plugin Split

When a plugin needs to share state across instances, or when complexity makes one plugin feel overloaded, there are three architectural options. Choose based on the specific problem — not habit.

---

**Option 1 — `IsSingleGlobal: true`**

The right answer for most shared-state needs: audio managers, save systems, narrative engines, UI controllers, game mode managers. One instance exists globally, C3 handles visibility, and no module-scope Maps are needed.

Use when:
- All ACE operations are driven from the event sheet (not from per-instance `_tick`)
- There is no meaningful concept of "multiple independent copies" of this system
- The plugin manages a library, registry, or global queue

Gotcha: `onCreate()` fires once. Layer refs cached there go stale after layout changes — always resolve fresh from `this.runtime.layout` inside actions, never cache in `onCreate()`.

---

**Option 2 — SPOT (Shared Per-Object-Type)**

A last resort. Use only when a behavior simultaneously needs per-instance `_tick` + ACE context AND expensive shared data that would be wasteful to duplicate (e.g. a navigation graph shared across all pathfinding agents on a layout). Implemented as a module-scope Map keyed by layout UID, with stale-key detection on layout restart.

Use when:
- The addon is a **behavior** (not a plugin) — it must attach to instances and tick per-instance
- Shared data is large or expensive to recompute (graph, spatial index, asset cache)
- `IsSingleGlobal` would require an impractical synchronous coupling between a plugin and every behavior instance on every tick

Do not use SPOT when:
- A second plugin would express the boundary more cleanly (see Option 3)
- The "shared" data is small enough to duplicate per instance without measurable cost
- The behavior doesn't actually need per-instance tick — consider a plugin instead

---

**Option 3 — Multi-Plugin Split**

When a single addon is doing two conceptually distinct jobs — one managing shared state, one attaching per-instance behaviour — split it into two addons. This is almost always cleaner than SPOT and significantly improves maintainability, testability, and reliability.

**The canonical split:**

| Plugin | Type | Role |
|---|---|---|
| `author_systemname` | `OBJECT` / `IsSingleGlobal: true` | Owns the shared state: registers content, runs evaluation, fires global triggers, exposes query expressions |
| `author_systemname_agent` | `BEHAVIOR` | Attaches to individual instances: reads from the manager plugin via `this.runtime.objects`, ticks per-instance, exposes per-agent ACEs |

**When a split is the right call:**

- The single plugin needs both a shared registry/library and per-instance tick — these are fundamentally different lifecycles
- The shared-state plugin is already complex enough on its own; adding per-instance logic makes it unnavigable
- You want the behavior to be optionally attachable (not all objects of a type need it)
- You need the shared state to persist across layouts while the per-instance behavior resets on layout change
- You want independent versioning — the manager can update without breaking existing behavior attachments

**How the agent behavior talks to the manager plugin:**

```js
// In the behavior's _tick() or action, reach the manager through the runtime:
const manager = this.runtime.objects["author_systemname"]?.getFirstInstance();
if (!manager) return;
// Call an exposed method on the manager:
manager._doSomething(this.instance.uid, deltaTime);
```

The manager plugin marks shared methods with `expose: true` in their ACE config (or as plain prototype methods) so the behavior can call them without going through the event sheet. Document this interface in both specs under a **Cross-Plugin Interface** section in Architecture Notes.

**In the spec:** when recommending a multi-plugin split, write both specs (one `.md` file per plugin). In each spec's Architecture Notes, include a **Cross-Plugin Interface** section listing every method the behavior calls on the manager, with parameter types and return values. This interface is the contract between the two addons and must be explicit.

**Prefer a split over SPOT whenever:**
- The system has a natural "library/registry" concept (things are registered, evaluated, selected) — that's a plugin
- The per-instance behaviour is optional or varied (some instances behave differently) — that's a behavior
- You are writing Architecture Notes for a SPOT implementation and it takes more than one paragraph to explain the stale-key detection, layout-UID scheme, and teardown logic — that complexity is the smell that a split would eliminate

---

## Quality Bar

Before finalising any spec, verify against this checklist:

**Naming Conventions**
- [ ] Plugin ID is `author_pluginname` format — lowercase, underscores only
- [ ] All action names are PascalCase verb phrases (`RegisterCard`, not `register_card`)
- [ ] All trigger names start with `On` + past-tense verb (`OnMatchFound`, not `MatchFound`)
- [ ] All state-check condition names start with `Is`, `Has`, or `Can` (not `On`)
- [ ] All expression names are PascalCase nouns or `Get` + noun (`ItemCount`, `GetItemByIndex`)
- [ ] No condition and expression share the same ACE name (namespace collision)
- [ ] All property IDs are camelCase (`debugMode`, not `debug_mode`)
- [ ] All ACE parameter `id`s are camelCase; `name`s are Title Case; `desc`s are sentence-style
- [ ] ACE category folder names use `PascalCase_With_Underscores` (no spaces)
- [ ] Combo/Dropdown option keys use underscores, not hyphens (`one_way` not `one-way`)

**Content & Philosophy**
- [ ] Plugin name is evocative and memorable — not generic
- [ ] Plugin type (`OBJECT`, `WORLD`, `BEHAVIOR`, `IsSingleGlobal`) is correctly declared in the header
- [ ] Overview makes clear what the plugin does NOT do (no rendering, no movement, no collision)
- [ ] "The Problem This Addon Solves" section names specific manual work replaced (variables, event conditions, timers, copy-paste) — no marketing language
- [ ] "Key Design Decisions" section has 4–7 named bullets covering ownership, what is not automatic, constraints, and consequence boundaries
- [ ] "Key Concepts at a Glance" table has 3–6 rows; every term appears verbatim in the ACE surface; definitions contain no jargon loops
- [ ] "Scenarios Where This Excels" has 4–7 bolded bullets; at least one addresses scale; at least one is a surprising or non-obvious genre
- [ ] At least 6 use cases; at least 1 is an unexpected/surprising genre
- [ ] Every action description starts with a verb
- [ ] Every event trigger notes which expressions are available inside it
- [ ] Data structures have every field explained
- [ ] Architecture notes explain the *why*, not just the *what*
- [ ] If the plugin needs both shared state AND per-instance tick, Architecture Notes document the chosen architecture (IsSingleGlobal, SPOT, or multi-plugin split) and why it was chosen over the alternatives

**SDK v2 Compliance**
- [ ] `sdk-version: 2` declared in `addon.json`
- [ ] Base classes use `globalThis.ISDKInstanceBase` / `globalThis.ISDKWorldInstanceBase` / `globalThis.ISDKBehaviorInstanceBase` (not `C3.SDKInstanceBase` etc.)
- [ ] Constructor takes no parameters — properties accessed via `this._getInitProperties()`
- [ ] No `GetScriptInterfaceClass()` — main instance class IS the script interface in SDK v2
- [ ] `supports-worker-mode` status noted in Architecture Notes (true unless DOM access unavoidable)
- [ ] If `supports-worker-mode: false`, Architecture Notes explain why and whether a DOM-side script could resolve it
- [ ] Timeline-animatable properties (if any) have `interpolatable: true` and paired `GetPropertyValueByIndex` / `SetPropertyValueByIndex` methods noted in Architecture Notes

**Technical Accuracy**
- [ ] All property types use the correct names from the property type reference
- [ ] Dropdown keys use underscores, not hyphens
- [ ] Any Dropdown parameter notes that the value arrives as a 0-based index at runtime (not the key string)
- [ ] Expression parameters are not given default values
- [ ] Any variable-length list uses Count + Index expression pair, not comma-separated strings
- [ ] Condition and expression IDs are distinct (no namespace collision)
- [ ] ACE `listName`, `displayText`, and `description` are distinct and correctly described
- [ ] Async actions are marked `[Async]` where the implementation must `await` a result
- [ ] If `IsSingleGlobal`, Architecture Notes flag the stale-layer-ref gotcha on layout change
- [ ] If a Behavior, Architecture Notes cover `this` vs `this.instance` and the null-in-constructor rule
- [ ] If a World plugin, Architecture Notes describe the rendering model and the 4-step renderer state setup
- [ ] If a World plugin drawing textures, spec uses `GetTexRect()` — never hardcoded `0, 0, 1, 1` UV
- [ ] If a World plugin with dynamic textures, Architecture Notes note the no-resize constraint and worker-mode data type limits
- [ ] If an Editor-Integrated plugin, Architecture Notes cover undo requirement and async IProject operations
- [ ] Any `Object` type property notes that it stores a SID resolved via `GetObjectClassBySID()`
- [ ] Any `Project File` type property notes that it stores a SID resolved via `GetProjectFileBySID()`
- [ ] If the plugin reads from sibling behaviors, it uses `behaviorType.name` identification (not hardcoded string keys)
- [ ] If a DOM plugin, Architecture Notes include the DOM Communication note and worker-mode caveat
- [ ] If the plugin has significant state, a Debugger Support section is included with `$`-prefix note
- [ ] Trigger filter params note that state must be stored before `_trigger()` is called
- [ ] Architecture Notes cover initialisation order (data in `constructor()`, runtime refs in `onCreate()`)
- [ ] Layer access uses `this.runtime.layout.getLayer()` (full-depth search), not `groupRef.getLayer()` (direct children only)
- [ ] The spec is complete enough that a C3 addon developer could begin building from it immediately
- [ ] If a multi-plugin split is used, both specs exist, each has a **Cross-Plugin Interface** section in Architecture Notes listing every method the behavior calls on the manager plugin
- [ ] If SPOT is used, Architecture Notes justify why a multi-plugin split was rejected
- [ ] Output is saved as a `.md` file and presented to the user for download

---

## Multiple Plugins in One Request

When the user requests specs for multiple plugins at once (e.g. "design three addons for X, Y, and Z"):
- Create **one `.md` file per plugin**
- Give each its own name, identity, and use case set — do not cross-contaminate
- In the Architecture Notes of each, include a **Cross-Plugin Compatibility** note describing how the plugins interoperate
- Present all files together at the end

---

## Reference Files

- `references/naming-examples.md` — Extended naming convention examples and anti-patterns
- `references/c3-api-conventions.md` — C3-specific API design patterns, parameter conventions, and event naming rules

Read these when you need extra guidance on naming or API style. They are not required for straightforward requests.
