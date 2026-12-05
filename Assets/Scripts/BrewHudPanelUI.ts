// BrewHudPanelUI.ts
// Owns: the compact HUD bar (14 x 5 cm) shown while brewing and at Finished -
//       phase headline, elapsed/target + water, Pause/Resume (Brew Again at Finished), Reset, 1x/5x, Next Phase.
// Expects @input: panelRoot (authored "HudPanel" host).
// Must not: run the timer or move the station. All actions go through the BrewState singleton.

import {TextAlignment} from "UIKit.lspkg/Scripts/Components/Content/ElementContent"
import {BrewPhase, BrewState} from "./BrewState"
import {BrewButton, UI_COLORS, createBacking, createButton, createColumn, createLabel, createRow, makePanelDraggable, syncPanelPose} from "./BrewUIKitHelpers"

@component
export class BrewHudPanelUI extends BaseScriptComponent {
  @input
  @hint("Authored HudPanel host SceneObject. Backing and controls are built under it.")
  panelRoot!: SceneObject

  @input
  @hint("HUD width in cm.")
  panelWidthCm: number = 14.5

  @input
  @hint("HUD height in cm.")
  panelHeightCm: number = 5.5

  private state: BrewState = BrewState.get()
  private headline: ReturnType<typeof createLabel> | null = null
  private detail: ReturnType<typeof createLabel> | null = null
  private pauseButton: BrewButton | null = null
  private speedButton: BrewButton | null = null
  private nextButton: BrewButton | null = null
  private resetButton: BrewButton | null = null
  private built: boolean = false
  private shownAtS: number = -10
  private lastActionAtS: number = -10

  onAwake() {
    if (!this.panelRoot) {
      print("BrewHudPanelUI: panelRoot not wired. Check scene wiring.")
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
    const col = createColumn(this.panelRoot, w, h, 0.2, 0.3, 0.35)
    const root = col.getSceneObject()
    const innerW = w - 0.6

    const headRow = createRow(root, "HeadlineRow", 1.2, 0)
    this.headline = createLabel(headRow, "PhaseLabel", "Ready", innerW, 1.2, 32, UI_COLORS.amber, TextAlignment.Center, 1)

    const detailRow = createRow(root, "DetailRow", 1.0, 0)
    this.detail = createLabel(detailRow, "DetailLabel", "", innerW, 1.0, 26, UI_COLORS.cream, TextAlignment.Center, 1)

    const buttonRow = createRow(root, "ButtonRow", 2.0, 0.25)
    this.pauseButton = createButton(buttonRow, "PauseResumeButton", "Pause", "Secondary", 3.9, 2.0, 24, 1.45, UI_COLORS.cream)
    this.pauseButton.button.onTriggerUp.add(() => this.act(() => this.onPauseOrAgain()))
    this.resetButton = createButton(buttonRow, "ResetButton", "Reset", "Secondary", 3.0, 2.0, 24, 1.1, UI_COLORS.cream)
    this.resetButton.button.onTriggerUp.add(() => this.act(() => this.state.reset()))
    this.speedButton = createButton(buttonRow, "SpeedButton", "1x", "Secondary", 2.2, 2.0, 24, 0.8, UI_COLORS.cream)
    this.speedButton.button.onTriggerUp.add(() => this.act(() => this.state.toggleSpeed()))
    this.nextButton = createButton(buttonRow, "NextPhaseButton", "Next >>", "Secondary", 3.5, 2.0, 24, 1.25, UI_COLORS.cream)
    this.nextButton.button.onTriggerUp.add(() => this.act(() => this.state.nextPhase()))

    col.refreshChildren()
    this.state.onChanged(() => this.sync())
    this.sync()
  }

  private onPauseOrAgain(): void {
    if (this.state.phase === BrewPhase.Finished) this.state.reset()
    else this.state.togglePause()
  }

  private sync(): void {
    if (!this.built) return
    syncPanelPose(this.panelRoot, this.state.panelLocalPos, this.state.panelLocalRot)
    const showing = this.state.phase !== BrewPhase.Setup
    if (this.panelRoot.enabled !== showing) {
      this.panelRoot.enabled = showing
      if (showing) this.shownAtS = getTime()
    }
    if (!showing) return
    const finished = this.state.phase === BrewPhase.Finished
    if (this.headline) this.headline.text = this.state.phaseHeadline
    if (this.detail) this.detail.text = this.state.phaseDetail
    if (this.pauseButton) {
      this.pauseButton.content.text = finished ? "Brew Again" : this.state.paused ? "Resume" : "Pause"
    }
    if (this.speedButton) this.speedButton.content.text = this.state.speed === 1 ? "1x" : "5x"
    if (this.nextButton) this.nextButton.button.inactive = finished
    if (this.speedButton) this.speedButton.button.inactive = finished
  }
}
