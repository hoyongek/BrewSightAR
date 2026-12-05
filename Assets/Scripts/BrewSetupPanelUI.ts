// BrewSetupPanelUI.ts
// Owns: the Setup panel (16 x 12 cm) - recipe profiles, Lock Anchor, Stand-in Toggle, Start.
// Expects @input: panelRoot (authored "SetupPanel" host, enabled at start).
// Must not: run the timer or move the station. All actions go through the BrewState singleton.
// Shown only while the phase is Setup; hides itself when Start is pressed.

import {TextAlignment} from "UIKit.lspkg/Scripts/Components/Content/ElementContent"
import {BrewPhase, BrewState, RECIPES} from "./BrewState"
import {BrewButton, UI_COLORS, createBacking, createButton, createColumn, createLabel, createRow, makePanelDraggable, syncPanelPose} from "./BrewUIKitHelpers"

@component
export class BrewSetupPanelUI extends BaseScriptComponent {
  @input
  @hint("Authored SetupPanel host SceneObject. Backing and controls are built under it.")
  panelRoot!: SceneObject

  @input
  @hint("Panel width in cm.")
  panelWidthCm: number = 16

  @input
  @hint("Panel height in cm.")
  panelHeightCm: number = 12

  private state: BrewState = BrewState.get()
  private recipeButtons: BrewButton[] = []
  private lockButton: BrewButton | null = null
  private standInButton: BrewButton | null = null
  private uiSideButton: BrewButton | null = null
  private built: boolean = false
  private shownAtS: number = -10
  private lastActionAtS: number = -10

  onAwake() {
    if (!this.panelRoot) {
      print("BrewSetupPanelUI: panelRoot not wired. Check scene wiring.")
      return
    }
    this.createEvent("OnStartEvent").bind(() => this.build())
  }

  private ready(): boolean {
    const now = getTime()
    return this.panelRoot.enabled && now - this.shownAtS >= 0.7 && now - this.lastActionAtS >= 0.7
  }

  private act(fn: () => void): void {
    if (!this.ready()) return
    this.lastActionAtS = getTime()
    fn()
  }

  private build(): void {
    if (this.built) return
    this.built = true
    const w = this.panelWidthCm
    const h = this.panelHeightCm
    const backing = createBacking(this.panelRoot, w, h)
    makePanelDraggable(this.panelRoot, backing.getSceneObject(), w, h, (pos, rot) => this.state.setPanelPose(pos, rot))
    const col = createColumn(this.panelRoot, w, h, 0.5, 0.6, 0.45)
    const root = col.getSceneObject()
    const innerW = w - 1.2

    const titleRow = createRow(root, "TitleRow", 1.0, 0)
    createLabel(titleRow, "TitleLabel", "BrewSight  ·  V60 Pour-Over", innerW, 1.0, 30, UI_COLORS.amber, TextAlignment.Center, 1)

    const recipeRow = createRow(root, "RecipeRow", 2.9, 0.45)
    const halfW = (innerW - 0.45) / 2
    const shortLabels = ["15g / 225ml\nStandard V60", "15g / 240ml\nBright & Sweet"]
    RECIPES.forEach((_, i) => {
      const name = i === 0 ? "RecipeStandardButton" : "RecipeBrightButton"
      const b = createButton(recipeRow, name, shortLabels[i], "Secondary", halfW, 2.9, 28, 1, UI_COLORS.cream, true)
      b.button.onTriggerUp.add(() => this.act(() => this.state.selectRecipe(i)))
      this.recipeButtons.push(b)
    })

    const optionsRow = createRow(root, "OptionsRow", 2.3, 0.35)
    const thirdW = (innerW - 0.7) / 3
    this.lockButton = createButton(optionsRow, "LockAnchorButton", "Lock Anchor", "Secondary", thirdW, 2.3, 24, 1, UI_COLORS.cream)
    this.lockButton.button.onTriggerUp.add(() => this.act(() => this.state.toggleAnchorLock()))
    this.standInButton = createButton(optionsRow, "StandInToggleButton", "Stand-in: On", "Secondary", thirdW, 2.3, 24, 1, UI_COLORS.cream)
    this.standInButton.button.onTriggerUp.add(() => this.act(() => this.state.toggleStandIn()))
    this.uiSideButton = createButton(optionsRow, "UiSideToggleButton", "UI: Left", "Secondary", thirdW, 2.3, 24, 1, UI_COLORS.cream)
    this.uiSideButton.button.onTriggerUp.add(() => this.act(() => this.state.toggleUiSide()))

    const startRow = createRow(root, "StartRow", 2.6, 0)
    const start = createButton(startRow, "StartButton", "Start Brew", "Primary", innerW, 2.6, 36, 1, UI_COLORS.cream)
    start.button.onTriggerUp.add(() => this.act(() => this.state.start()))

    col.refreshChildren()
    this.state.onChanged(() => this.sync())
    this.sync()
  }

  private sync(): void {
    if (!this.built) return
    const showing = this.state.phase === BrewPhase.Setup
    if (this.panelRoot.enabled !== showing) {
      this.panelRoot.enabled = showing
      if (showing) this.shownAtS = getTime()
    }
    this.recipeButtons.forEach((b, i) => {
      const on = this.state.recipeIndex === i
      if (b.button.isOn !== on) b.button.isOn = on
      b.content.textColorOverride = on ? UI_COLORS.amber : UI_COLORS.cream
    })
    if (this.lockButton) {
      this.lockButton.content.text = this.state.anchorLocked ? "Unlock Anchor" : "Lock Anchor"
      this.lockButton.content.textColorOverride = this.state.anchorLocked ? UI_COLORS.terracotta : UI_COLORS.cream
    }
    if (this.standInButton) {
      this.standInButton.content.text = this.state.standInVisible ? "Stand-in: On" : "Stand-in: Off"
    }
    if (this.uiSideButton) {
      this.uiSideButton.content.text = this.state.uiOnLeft ? "UI: Left" : "UI: Right"
    }
    syncPanelPose(this.panelRoot, this.state.panelLocalPos, this.state.panelLocalRot)
  }
}
