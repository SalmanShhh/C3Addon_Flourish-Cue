# Construct 3 Addon Development - Plugin Interfaces Skills

Standalone reference for plugin-side scripting interfaces.

## Why This Skill Is Useful

- Gives one plugin-focused reference for runtime scripting work.
- Reduces errors by listing object-type and instance APIs together.
- Speeds up implementation by keeping valid method names and values in one place.

## Table Of Contents

- Scope
- Quick Index
- 3D Camera Object Type
- 3D Model Instance
- 3D Shape Instance
- 9-Patch Instance
- Advanced Random Object Type
- Audio Object Type
- Array Instance
- Binary Data Instance
- Dictionary Instance
- Gamepad Object Type
- JSON Instance
- Keyboard Object Type
- Multiplayer Object Type
- SpriteFont Instance
- Text Instance
- Touch Object Type
- Drawing Canvas Instance
- Sprite Instance And Sprite Object Type
- Tilemap Instance
- Tiled Background Instance
- Internationalization Object Type

## Scope

Includes plugin interfaces needed for scripting:

- I3DCameraObjectType
- I3DModelInstance
- I3DShapeInstance
- I9PatchInstance
- IAdvancedRandomObjectType
- IAudioObjectType
- IArrayInstance
- IBinaryDataInstance
- IDictionaryInstance
- IGamepadObjectType
- IJSONInstance
- IKeyboardObjectType
- IMultiplayerObjectType
- ISpriteFontInstance
- ITextInstance
- ITouchObjectType
- IDrawingCanvasInstance
- ISpriteInstance
- ISpriteObjectType
- ITilemapInstance
- ITiledBackgroundInstance
- IInternationalizationObjectType

## Quick Index

### Object-type interfaces

- I3DCameraObjectType
- IAdvancedRandomObjectType
- IAudioObjectType
- IGamepadObjectType
- IKeyboardObjectType
- IMultiplayerObjectType
- ITouchObjectType
- IInternationalizationObjectType
- ISpriteObjectType

### Instance interfaces

- I3DModelInstance
- I3DShapeInstance
- I9PatchInstance
- IArrayInstance
- IBinaryDataInstance
- IDictionaryInstance
- IJSONInstance
- IDrawingCanvasInstance
- ISpriteFontInstance
- ISpriteInstance
- ITextInstance
- ITilemapInstance
- ITiledBackgroundInstance

## 3D Camera Object Type

### I3DCameraObjectType APIs

```js
cam.lookAtPosition(camX, camY, camZ, lookX, lookY, lookZ, upX, upY, upZ)
cam.lookParallelToLayout(camX, camY, camZ, lookAngle)
cam.restore2DCamera()

cam.moveAlongLayoutAxis(distance, axis, which)
cam.moveAlongCameraAxis(distance, axis, which)
cam.rotateCamera(rotateX, rotateY, minPolar, maxPolar)

cam.getCameraPosition()
cam.getLookPosition()
cam.getLookVector()
cam.getForwardVector()
cam.getRightVector()
cam.getUpVector()

cam.zScale
cam.fieldOfView
```

Valid strings:

- axis (layout): x, y, z
- axis (camera): forward, up, right
- which: camera, look, both

## 3D Model Instance

### I3DModelInstance APIs

```js
await modelInst.loadModel(model, mesh = "", animation = "", playing = false, progress = 0)

modelInst.onLoad
modelInst.onError

modelInst.modelName
modelInst.meshNames
modelInst.animationName
modelInst.animationProgress
modelInst.isPlaying
modelInst.meshRenderMode

modelInst.offsetX
modelInst.offsetY
modelInst.offsetZ
modelInst.rotationX
modelInst.rotationY
modelInst.rotationZ
modelInst.scaleX
modelInst.scaleY
modelInst.scaleZ

modelInst.setTransform(x, y, z, type)
modelInst.addTransform(x, y, z, type)
modelInst.subTransform(x, y, z, type)
modelInst.mulTransform(x, y, z, type)
modelInst.divTransform(x, y, z, type)

modelInst.animationDuration(animation)
modelInst.getAllMeshes()
modelInst.getAllAnimations()
modelInst.setMeshEnabled(mesh, enable)
modelInst.setAllMeshesEnabled(enable)
modelInst.isMeshEnabled(mesh)
modelInst.areAllMeshesEnabled()
modelInst.meshExists(mesh)

modelInst.play(animationName = "", progress = 0)
modelInst.stop()
modelInst.pause()
modelInst.resume()
```

Valid meshRenderMode:

- hierarchy, isolate

Valid transform type:

- offset, rotation, scale

## 3D Shape Instance

### I3DShapeInstance APIs

```js
shapeInst.shape
shapeInst.setFaceVisible(face, visible)
shapeInst.isFaceVisible(face)
shapeInst.setFaceImage(face, image)
shapeInst.setFaceObject(face, objectClass)
shapeInst.isBackFaceCulling
shapeInst.zTilingFactor

shapeInst.getImagePointCount()
shapeInst.getImagePointX(nameOrIndex)
shapeInst.getImagePointY(nameOrIndex)
shapeInst.getImagePoint(nameOrIndex)

shapeInst.getFaceImagePointCount(face)
shapeInst.getFaceImagePointX(face, nameOrIndex)
shapeInst.getFaceImagePointY(face, nameOrIndex)
shapeInst.getFaceImagePointZ(face, nameOrIndex)
shapeInst.getFaceImagePoint(face, nameOrIndex)
```

Valid shape values:

- box, prism, wedge, pyramid, corner-out, corner-in

Valid face values:

- back, front, left, right, top, bottom

## 9-Patch Instance

### I9PatchInstance APIs

```js
inst9.leftMargin
inst9.rightMargin
inst9.topMargin
inst9.bottomMargin

inst9.edges
inst9.fill
inst9.seams
inst9.imageScaleX
inst9.imageScaleY

await inst9.replaceImage(blob)
```

Notes:

- Margins apply to the source image and ignore image scale.
- By default, margins are shared across instances using the same patch images.
- After `await inst9.replaceImage(blob)`, that instance uses a unique image set, so its margins can be changed independently.
- Only change per-instance margins after `replaceImage()` resolves.

Valid strings:

- edges: tile, stretch
- fill: tile, stretch, transparent
- seams: exact, overlap

## Advanced Random Object Type

### IAdvancedRandomObjectType APIs

```js
adv.seed
adv.octaves

adv.billow2d(x, y)
adv.billow3d(x, y, z)
adv.cellular2d(x, y)
adv.cellular3d(x, y, z)
adv.classic2d(x, y)
adv.classic3d(x, y, z)
adv.ridged2d(x, y)
adv.ridged3d(x, y, z)
adv.voronoi2d(x, y)
adv.voronoi3d(x, y, z)
adv.random()

adv.createGradient(name, mode)
adv.setCurrentGradient(name)
adv.addGradientStop(position, value)
adv.sampleGradient(name, position)

adv.createProbabilityTable(name)
adv.createProbabilityTableFromJSON(name, jsonStr)
adv.getProbabilityTableAsJSON()
adv.setCurrentProbabilityTable(name)
adv.addProbabilityTableEntry(weight, value)
adv.removeProbabilityTableEntry(weight, value)
adv.sampleProbabilityTable(name)

adv.createPermutationTable(length, offset)
adv.shufflePermutationTable()
adv.getPermutation(index)
```

Valid gradient modes:

- float, rgb

## Audio Object Type

Use through `runtime.objects.Audio`.

### IAudioObjectType APIs

```js
audio.audioContext
audio.destinationNode

audio.isSilent
audio.masterVolume
audio.stopAll()
```

Notes:

- `destinationNode` should be the target for custom Web Audio nodes, not always `audioContext.destination`.
- This interface is DOM-mode only (not available in worker mode).

## Array Instance

### IArrayInstance APIs

```js
arr.width
arr.height
arr.depth
arr.setSize(w, h = 1, d = 1)
arr.getAt(x, y = 0, z = 0)
arr.setAt(val, x, y = 0, z = 0)
```

## Binary Data Instance

### IBinaryDataInstance APIs

```js
bin.setArrayBufferCopy(viewOrBuffer)
bin.setArrayBufferTransfer(arrayBuffer)

bin.getArrayBufferCopy()
bin.getArrayBufferReadOnly()
```

Notes:

- `setArrayBufferTransfer()` takes ownership of the passed `ArrayBuffer`.
- `getArrayBufferReadOnly()` is efficient for read-only use.

## Dictionary Instance

### IDictionaryInstance APIs

```js
dict.getDataMap()
```

## JSON Instance

### IJSONInstance APIs

```js
jsonInst.getJsonDataCopy()
jsonInst.setJsonDataCopy(o)
jsonInst.setJsonString(str)
jsonInst.toCompactString()
jsonInst.toBeautifiedString()
```

## Keyboard Object Type

### IKeyboardObjectType APIs

```js
runtime.keyboard.isKeyDown(keyStringOrWhich)
```

Use KeyboardEvent.code string values where possible.

## Gamepad Object Type

Use through `runtime.objects.Gamepad`.

### IGamepadObjectType Events

- gamepadconnected
- gamepaddisconnected
- gamepadinputupdate

### IGamepadObjectType APIs

```js
gp.deadZone
```

Event payload for `gamepadinputupdate` includes `gamepads[]` with:

- index
- id
- axes
- buttons[] where each entry has `pressed` and `value`

Notes:

- Data is raw input (no dead zone or mapping applied).
- In worker mode, this interface provides gamepad access where browser `navigator.getGamepads()` is unavailable.

## Touch Object Type

### ITouchObjectType APIs

```js
await runtime.touch.requestPermission(type)
```

Valid type:

- orientation, motion

Permission resolves with:

- granted
- denied

## Drawing Canvas Instance

### IDrawingCanvasInstance Events

- resolutionchange

### IDrawingCanvasInstance APIs

```js
inst.clearCanvas(color)
inst.clearRect(left, top, right, bottom, color)

inst.fillRect(left, top, right, bottom, color)
inst.outlineRect(left, top, right, bottom, color, thickness)
inst.fillLinearGradient(left, top, right, bottom, color1, color2, direction = "horizontal")

inst.fillEllipse(x, y, radiusX, radiusY, color, isSmooth = true)
inst.outlineEllipse(x, y, radiusX, radiusY, color, thickness, isSmooth = true)

inst.line(x1, y1, x2, y2, color, thickness, lineCap = "butt")
inst.lineDashed(x1, y1, x2, y2, color, thickness, dashLength, lineCap = "butt")

inst.fillPoly(polyPoints, color, isConvex = false)
inst.linePoly(polyPoints, color, thickness, lineCap = "butt")
inst.lineDashedPoly(polyPoints, color, thickness, dashLength, lineCap = "butt")

inst.setDrawBlend(blendMode)
await inst.pasteInstances(instancesArr, includeEffects = true)

inst.setFixedResolutionMode(fixedWidth, fixedHeight)
inst.setAutoResolutionMode()

inst.surfaceDeviceWidth
inst.surfaceDeviceHeight
inst.getSurfaceDeviceSize()
inst.pixelScale

await inst.getImagePixelData()
inst.loadImagePixelData(imageData, premultiplyAlpha = false)
inst.saveImage(format?, quality?, areaRect?)
```

Valid direction:

- horizontal, vertical

Valid lineCap:

- butt, square

## Sprite Instance And Sprite Object Type

### ISpriteInstance Events

- framechange
- animationend

### ISpriteInstance APIs

```js
spr.animation
spr.setAnimation(name, from = "beginning")
spr.getAnimation(name)
spr.animationName
spr.startAnimation(from = "current-frame")
spr.stopAnimation()

spr.animationFrame
spr.animationFrameTag
spr.animationSpeed
spr.animationRepeatToFrame

spr.imageWidth
spr.imageHeight
spr.getImageSize()

spr.getImagePointCount()
spr.getImagePointX(nameOrIndex)
spr.getImagePointY(nameOrIndex)
spr.getImagePointZ(nameOrIndex)
spr.getImagePoint(nameOrIndex)

spr.getPolyPointCount()
spr.getPolyPointX(index)
spr.getPolyPointY(index)
spr.getPolyPoint(index)

spr.setSolidCollisionFilter(isInclusive, tags)
await spr.replaceCurrentAnimationFrame(blob)
```

Valid from values:

- beginning, current-frame

### ISpriteObjectType APIs

```js
sprObj.getAnimation(name)
sprObj.getAllAnimations()
sprObj.addAnimation(animName)
sprObj.removeAnimation(animName)
sprObj.addAnimationFrame(animName, where)
sprObj.removeAnimationFrame(animName, where)
```

## SpriteFont Instance

### ISpriteFontInstance APIs

```js
sf.text
sf.typewriterText(str, duration)
sf.typewriterFinish()

sf.characterScale
sf.characterSpacing
sf.lineHeight

sf.horizontalAlign
sf.verticalAlign
sf.wordWrapMode

sf.textWidth
sf.textHeight
sf.getTextSize()

sf.hasTagAtPosition(tag, x, y)
sf.getTagAtPosition(x, y)
sf.getTagCount(tag)
sf.getTagPositionAndSize(tag, index)
```

Valid align/wrap strings:

- horizontalAlign: left, center, right
- verticalAlign: top, center, bottom
- wordWrapMode: word, character, cjk

## Text Instance

### ITextInstance APIs

```js
txt.text
txt.typewriterText(str, duration)
txt.typewriterFinish()

txt.fontColor
txt.fontFace
txt.isBold
txt.isItalic
txt.sizePt
txt.lineHeight

txt.horizontalAlign
txt.verticalAlign
txt.readAloud
txt.textDirection
txt.wordWrapMode

txt.setFixedResolutionMode(scale)
txt.setAutoResolutionMode()

txt.textWidth
txt.textHeight
txt.getTextSize()

txt.hasTagAtPosition(tag, x, y)
txt.getTagAtPosition(x, y)
txt.getTagCount(tag)
txt.getTagPositionAndSize(tag, index)

txt.changeIconSet(objectClass)
await txt.getAsHtmlString()
```

Valid strings:

- horizontalAlign: left, center, right
- verticalAlign: top, center, bottom
- textDirection: ltr, rtl
- wordWrapMode: word, character, cjk

## Multiplayer Object Type

Use through `runtime.objects.Multiplayer`.

### IMultiplayerObjectType Main APIs

```js
mp.signalling
mp.stats

mp.isHost
mp.myId
mp.myAlias
mp.hostId
mp.hostAlias

mp.currentGame
mp.currentGameInstance
mp.currentRoom
mp.peerCount

mp.getAllPeers()
mp.getPeerById(peerId)

mp.sendPeerMessage(peerId, message, transmissionMode = "o")
mp.hostBroadcastMessage(fromId, message, transmissionMode = "o")
mp.disconnectRoom()
mp.simulateLatency(latency, pdv, loss)
```

### IMultiplayerObjectType Main Events

- peerconnect
- peerdisconnect
- message
- kicked

### IMultiplayerObjectType Signalling APIs

```js
sig.addEventListener(eventName, callback)
sig.removeEventListener(eventName, callback)

await sig.connect(url = "wss://multiplayer.construct.net")
sig.disconnect()
sig.isConnected

sig.addICEServer(url, username, credential)

await sig.login(alias)
sig.isLoggedIn

await sig.joinRoom(game, instance, room, maxPeers = 0)
await sig.autoJoinRoom(game, instance, room, maxPeers = 2, isLocking = true)
await sig.leaveRoom()

await sig.requestGameInstanceList(game)
await sig.requestRoomList(game, instance, type = "all")
```

### IMultiplayerObjectType Signalling Events

- connected
- login
- join
- leave
- disconnected
- kicked
- error

### IMultiplayerPeer APIs

```js
peer.id
peer.alias
peer.isHost
peer.isMe
peer.latency
peer.pdv
peer.send(message, transmissionMode = "o")
```

### IMultiplayerStats APIs

```js
stats.inboundBandwidth
stats.outboundBandwidth
stats.inboundDecompressedBandwidth
stats.outboundDecompressedBandwidth
stats.inboundCount
stats.outboundCount
```

Valid strings:

- transmissionMode: o, r, u
- requestRoomList type: all, unlocked, available

## Tilemap Instance

Tile number bit flags:

```js
ITilemapInstance.TILE_FLIPPED_HORIZONTAL
ITilemapInstance.TILE_FLIPPED_VERTICAL
ITilemapInstance.TILE_FLIPPED_DIAGONAL
ITilemapInstance.TILE_FLAGS_MASK
ITilemapInstance.TILE_ID_MASK
```

### ITilemapInstance APIs

```js
tm.mapWidth
tm.mapHeight
tm.getMapSize()

tm.mapDisplayWidth
tm.mapDisplayHeight
tm.getMapDisplaySize()

tm.tileWidth
tm.tileHeight
tm.getTileSize()

tm.getTileAt(x, y)
tm.setTileAt(x, y, tile)
await tm.replaceImage(blob)
```

## Tiled Background Instance

### ITiledBackgroundInstance APIs

```js
tb.imageWidth
tb.imageHeight
tb.getImageSize()

tb.imageOffsetX
tb.imageOffsetY
tb.setImageOffset(x, y)
tb.getImageOffset()

tb.imageScaleX
tb.imageScaleY
tb.setImageScale(x, y)
tb.getImageScale()

tb.imageAngle
tb.imageAngleDegrees

tb.enableTileRandomization
tb.tileXRandom
tb.tileYRandom
tb.setTileRandom(x, y)
tb.getTileRandom()
tb.tileAngleRandom

tb.tileBlendMarginX
tb.tileBlendMarginY
tb.setTileBlendMargin(x, y)
tb.getTileBlendMargin()

await tb.replaceImage(blob)
```

## Internationalization Object Type

Internationalization is often shortened to i18n.

### IInternationalizationObjectType APIs

```js
intl.locale
intl.addString(context, str)
intl.saveToJSONString()
intl.loadFromJSONString(str)

intl.setContext(context)
intl.getContext()
intl.pushContext(context)
intl.popContext()
intl.createContext(context)

intl.lookup(context, ...args)
intl.lookupPlural(context, count, ...args)
```

### I18NLookupContext APIs

```js
ctx.lookup(context, ...args)
ctx.lookupPlural(context, count, ...args)
ctx.createContext(context)
```

Example:

```js
const intl = runtime.objects.Internationalization;
const ctx = intl.createContext("forest-world.chapter-1.intro-text");
const title = ctx.lookup(".title");
const message = ctx.lookup(".message");
const start = ctx.lookup(".start");
```
