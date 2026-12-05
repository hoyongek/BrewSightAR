// BrewUIKitHelpers.ts
// Owns: small UIKit 4.0 composition helpers (backing, rows, labels, buttons) shared by the two panel UI modules.
// Project-local on purpose: written from references/uikit-4.0.md and the installed UIKit 4.0.0 declarations.
// Must not: hold brew logic or touch BrewState.

import {Interactable} from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {InteractableManipulation} from "InteractionKit.lspkg/Components/Interaction/InteractableManipulation/InteractableManipulation"
import {Button} from "UIKit.lspkg/Scripts/Components/Button/Button"
import {addContentToElement} from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory"
import {ElementContent, TextAlignment} from "UIKit.lspkg/Scripts/Components/Content/ElementContent"
import {FlexItem} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexItem"
import {FlexLayout} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexLayout"
import {FlexAlign, FlexDirection, FlexJustify} from "UIKit.lspkg/Scripts/Components/Layout2D/Flex/FlexTypes"
import {RoundedRectangle} from "UIKit.lspkg/Scripts/Visuals/RoundedRectangle/RoundedRectangle"
import {CanvasController} from "UIKit.lspkg/Scripts/Utility/CanvasController"
import {createChildSceneObjectWithParentLayer} from "UIKit.lspkg/Scripts/Utility/SceneUtilities"

export const UI_COLORS = {
  cream: new vec4(1.0, 0.93, 0.8, 1),
  terracotta: new vec4(0.95, 0.5, 0.3, 1),
  amber: new vec4(1.0, 0.76, 0.28, 1),
  backing: new vec4(0.14, 0.08, 0.05, 0.82)
}

/** Ensure a governing Canvas and create a frosted dark tint behind a panel, offset in -Z. */
export function createBacking(parent: SceneObject, width: number, height: number): RoundedRectangle {
  new CanvasController(parent).ensure(new vec2(width, height))
  const obj = createChildSceneObjectWithParentLayer("Backing", parent)
  obj.getTransform().setLocalPosition(new vec3(0, 0, -0.1))
  const rr = obj.createComponent(RoundedRectangle.getTypeName()) as RoundedRectangle
  rr.size = new vec2(width, height)
  rr.cornerRadius = 0.9
  rr.backgroundColor = UI_COLORS.backing
  rr.border = true
  rr.borderSize = 0.08
  rr.borderColor = new vec4(1.0, 0.72, 0.25, 0.45)
  rr.initialize()
  return rr
}

/** Attach collider + Interactable + InteractableManipulation to a panel's Backing so users can pinch-and-drag it in 3D. */
export function makePanelDraggable(
  panelRoot: SceneObject,
  backingObj: SceneObject,
  width: number,
  height: number,
  onMoved?: (pos: vec3, rot: quat) => void
): InteractableManipulation {
  const collider = backingObj.createComponent("Physics.ColliderComponent") as ColliderComponent
  const shape = Shape.createBoxShape()
  shape.size = new vec3(width, height, 0.2)
  collider.shape = shape
  collider.fitVisual = false

  backingObj.createComponent(Interactable.getTypeName())
  const manipulation = backingObj.createComponent(InteractableManipulation.getTypeName()) as InteractableManipulation
  manipulation.setManipulateRoot(panelRoot.getTransform())
  manipulation.setCanRotate(false)
  manipulation.setCanScale(false)
  manipulation.setCanTranslate(true)
  if (onMoved) {
    manipulation.onManipulationEnd.add(() => {
      const t = panelRoot.getTransform()
      onMoved(t.getLocalPosition(), t.getLocalRotation())
    })
  }
  return manipulation
}

/** Apply a target local pose to a panel root only when it differs, avoiding redundant transform writes. */
export function syncPanelPose(panelRoot: SceneObject, pos: vec3, rot: quat): void {
  const t = panelRoot.getTransform()
  if (t.getLocalPosition().distance(pos) > 0.001) {
    t.setLocalPosition(pos)
  }
  if (Math.abs(t.getLocalRotation().dot(rot)) < 0.9999) {
    t.setLocalRotation(rot)
  }
}

/** Column container that fills the panel; placed slightly forward (+Z) of Backing to prevent z-fighting. */
export function createColumn(parent: SceneObject, width: number, height: number, gap: number, padX: number, padY: number): FlexLayout {
  const obj = createChildSceneObjectWithParentLayer("Content", parent)
  obj.getTransform().setLocalPosition(new vec3(0, 0, 0.1))
  const col = obj.createComponent(FlexLayout.getTypeName()) as FlexLayout
  col.direction = FlexDirection.Column
  col.width = width
  col.height = height
  col.justifyContent = FlexJustify.Start
  col.alignItems = FlexAlign.Stretch
  col.rowGap = gap
  col.paddingLeft = padX
  col.paddingRight = padX
  col.paddingTop = padY
  col.paddingBottom = padY
  return col
}

/** A horizontal row with a fixed height; children added to it share the width. */
export function createRow(parent: SceneObject, name: string, height: number, gap: number): SceneObject {
  const obj = createChildSceneObjectWithParentLayer(name, parent)
  const item = obj.createComponent(FlexItem.getTypeName()) as FlexItem
  item.overrideHeight = height
  item.flexShrink = 0
  const row = obj.createComponent(FlexLayout.getTypeName()) as FlexLayout
  row.direction = FlexDirection.Row
  row.alignItems = FlexAlign.Stretch
  row.justifyContent = FlexJustify.Start
  row.columnGap = gap
  return obj
}

/** A text-only label. Standalone ElementContent needs an explicit sizeOverride. */
export function createLabel(
  parent: SceneObject,
  name: string,
  text: string,
  width: number,
  height: number,
  textSize: number,
  color: vec4,
  align: TextAlignment,
  grow: number
): ElementContent {
  const obj = createChildSceneObjectWithParentLayer(name, parent)
  const item = obj.createComponent(FlexItem.getTypeName()) as FlexItem
  item.flexGrow = grow
  item.flexShrink = 1
  const content = addContentToElement(obj, {
    text: text,
    textSize: textSize,
    textAlignment: align,
    sizeOverride: new vec2(width, height)
  })
  content.useTextColorOverride = true
  content.textColorOverride = color
  return content
}

export interface BrewButton {
  object: SceneObject
  button: Button
  content: ElementContent
}

/** A UIKit 4.0 Button with a text label, sized by its flex row. */
export function createButton(
  parent: SceneObject,
  name: string,
  text: string,
  style: string,
  width: number,
  height: number,
  textSize: number,
  grow: number,
  textColor: vec4,
  toggleable: boolean = false
): BrewButton {
  const obj = createChildSceneObjectWithParentLayer(name, parent)
  const item = obj.createComponent(FlexItem.getTypeName()) as FlexItem
  item.flexGrow = grow
  item.flexShrink = 1
  const button = obj.createComponent(Button.getTypeName()) as Button
  button.setVariant({theme: "System3", shape: "Rectangle", style: style})
  if (toggleable) {
    button.setIsToggleable(true)
  }
  button.size = new vec3(width, height, 1)
  button.initialize()
  const content = addContentToElement(obj, {text: text, textSize: textSize})
  content.padding = {top: 0.2, right: 0.15, bottom: 0.2, left: 0.15}
  content.useTextColorOverride = true
  content.textColorOverride = textColor
  return {object: obj, button: button, content: content}
}
