// BrewState.ts
// Owns: pure brew logic (recipes, phase timeline, timer, pause, speed, lock / stand-in flags).
// No scene access, no UI. Every other script reads/writes through the BrewState singleton.
// Timeline (full-speed seconds): Blooming 0-45 (45 ml) | Pour 1 45-90 (135 ml) | Pour 2 + drawdown 90-150 (225 ml).

export enum BrewPhase {
  Setup = "Setup",
  Blooming = "Blooming",
  Pour1 = "Pour 1",
  Pour2 = "Pour 2",
  Finished = "Finished"
}

export interface BrewRecipe {
  id: string
  label: string
  coffeeG: number
  bloomMl: number
  pour1Ml: number
  totalMl: number
}

export const RECIPES: BrewRecipe[] = [
  {id: "standard", label: "15g / 225ml  Standard V60", coffeeG: 15, bloomMl: 45, pour1Ml: 135, totalMl: 225},
  {id: "bright", label: "15g / 240ml  Bright & Sweet", coffeeG: 15, bloomMl: 45, pour1Ml: 140, totalMl: 240}
]

export const BLOOM_END_S = 45
export const POUR1_END_S = 90
export const BREW_END_S = 150

export const PANEL_LEFT_POS = new vec3(-16.8, 22.5, 6)
export const PANEL_LEFT_ROT_DEG = 24
export const PANEL_RIGHT_POS = new vec3(16.8, 22.5, 6)
export const PANEL_RIGHT_ROT_DEG = -24

function yawQuat(deg: number): quat {
  return quat.fromEulerAngles(0, deg * MathUtils.DegToRad, 0)
}

type Listener = () => void
type PhaseListener = (phase: BrewPhase, previous: BrewPhase) => void

export class BrewState {
  private static instance: BrewState | null = null

  public static get(): BrewState {
    if (BrewState.instance === null) {
      BrewState.instance = new BrewState()
    }
    return BrewState.instance
  }

  public recipeIndex: number = 0
  public phase: BrewPhase = BrewPhase.Setup
  public elapsedS: number = 0
  public paused: boolean = false
  public speed: number = 1
  public anchorLocked: boolean = false
  public standInVisible: boolean = true
  public uiOnLeft: boolean = true
  public panelLocalPos: vec3 = new vec3(PANEL_LEFT_POS.x, PANEL_LEFT_POS.y, PANEL_LEFT_POS.z)
  public panelLocalRot: quat = yawQuat(PANEL_LEFT_ROT_DEG)
  public phaseChangeCount: number = 0

  private changeListeners: Listener[] = []
  private phaseListeners: PhaseListener[] = []

  public onChanged(cb: Listener): void {
    this.changeListeners.push(cb)
  }

  public onPhaseChanged(cb: PhaseListener): void {
    this.phaseListeners.push(cb)
  }

  private notify(): void {
    for (const cb of this.changeListeners) cb()
  }

  /** Back to factory defaults and drop every listener. Called once at lens start. */
  public hardReset(): void {
    this.recipeIndex = 0
    this.phase = BrewPhase.Setup
    this.elapsedS = 0
    this.paused = false
    this.speed = 1
    this.anchorLocked = false
    this.standInVisible = true
    this.uiOnLeft = true
    this.panelLocalPos = new vec3(PANEL_LEFT_POS.x, PANEL_LEFT_POS.y, PANEL_LEFT_POS.z)
    this.panelLocalRot = yawQuat(PANEL_LEFT_ROT_DEG)
    this.phaseChangeCount = 0
    this.changeListeners = []
    this.phaseListeners = []
  }

  public get recipe(): BrewRecipe {
    return RECIPES[this.recipeIndex]
  }

  public get isBrewing(): boolean {
    return this.phase !== BrewPhase.Setup && this.phase !== BrewPhase.Finished
  }

  public selectRecipe(index: number): void {
    if (index < 0 || index >= RECIPES.length) return
    if (this.phase !== BrewPhase.Setup) return
    this.recipeIndex = index
    print("BrewState: selectRecipe=" + index)
    this.notify()
  }

  public toggleAnchorLock(): void {
    this.anchorLocked = !this.anchorLocked
    print("BrewState: anchorLocked=" + this.anchorLocked)
    this.notify()
  }

  public toggleStandIn(): void {
    this.standInVisible = !this.standInVisible
    print("BrewState: standInVisible=" + this.standInVisible)
    this.notify()
  }

  public toggleUiSide(): void {
    this.uiOnLeft = !this.uiOnLeft
    const pos = this.uiOnLeft ? PANEL_LEFT_POS : PANEL_RIGHT_POS
    const deg = this.uiOnLeft ? PANEL_LEFT_ROT_DEG : PANEL_RIGHT_ROT_DEG
    this.panelLocalPos = new vec3(pos.x, pos.y, pos.z)
    this.panelLocalRot = yawQuat(deg)
    print("BrewState: uiSide=" + (this.uiOnLeft ? "left" : "right"))
    this.notify()
  }

  public setPanelPose(pos: vec3, rot: quat): void {
    this.panelLocalPos = new vec3(pos.x, pos.y, pos.z)
    this.panelLocalRot = new quat(rot.w, rot.x, rot.y, rot.z)
    this.notify()
  }

  public start(): void {
    if (this.phase !== BrewPhase.Setup) return
    this.elapsedS = 0
    this.paused = false
    print("BrewState: start")
    this.setPhase(BrewPhase.Blooming)
    this.notify()
  }

  public pause(): void {
    if (!this.isBrewing) return
    this.paused = true
    print("BrewState: pause")
    this.notify()
  }

  public resume(): void {
    if (!this.isBrewing) return
    this.paused = false
    print("BrewState: resume")
    this.notify()
  }

  public togglePause(): void {
    if (this.paused) this.resume()
    else this.pause()
  }

  public reset(): void {
    this.elapsedS = 0
    this.paused = false
    print("BrewState: reset")
    this.setPhase(BrewPhase.Setup)
    this.notify()
  }

  public toggleSpeed(): void {
    this.speed = this.speed === 1 ? 5 : 1
    print("BrewState: speed=" + this.speed)
    this.notify()
  }

  public nextPhase(): void {
    if (!this.isBrewing) return
    if (this.phase === BrewPhase.Blooming) this.elapsedS = BLOOM_END_S
    else if (this.phase === BrewPhase.Pour1) this.elapsedS = POUR1_END_S
    else this.elapsedS = BREW_END_S
    this.paused = false
    print("BrewState: nextPhase -> " + BrewState.phaseAt(this.elapsedS))
    this.setPhase(BrewState.phaseAt(this.elapsedS))
    this.notify()
  }

  /** Advance the timer. Called once per frame by BrewSightMain. */
  public tick(dtS: number): void {
    if (!this.isBrewing || this.paused) return
    this.elapsedS = Math.min(BREW_END_S, this.elapsedS + dtS * this.speed)
    this.setPhase(BrewState.phaseAt(this.elapsedS))
    this.notify()
  }

  public static phaseAt(elapsedS: number): BrewPhase {
    if (elapsedS >= BREW_END_S) return BrewPhase.Finished
    if (elapsedS >= POUR1_END_S) return BrewPhase.Pour2
    if (elapsedS >= BLOOM_END_S) return BrewPhase.Pour1
    return BrewPhase.Blooming
  }

  private setPhase(next: BrewPhase): void {
    if (next === this.phase) return
    const previous = this.phase
    this.phase = next
    this.phaseChangeCount++
    for (const cb of this.phaseListeners) cb(next, previous)
  }

  /** Phase start and end in seconds. */
  public static phaseSpan(phase: BrewPhase): {start: number; end: number} {
    switch (phase) {
      case BrewPhase.Blooming:
        return {start: 0, end: BLOOM_END_S}
      case BrewPhase.Pour1:
        return {start: BLOOM_END_S, end: POUR1_END_S}
      case BrewPhase.Pour2:
        return {start: POUR1_END_S, end: BREW_END_S}
      default:
        return {start: 0, end: 0}
    }
  }

  /** 0..1 progress through the current phase. */
  public get phaseProgress(): number {
    const span = BrewState.phaseSpan(this.phase)
    if (span.end <= span.start) return this.phase === BrewPhase.Finished ? 1 : 0
    return Math.max(0, Math.min(1, (this.elapsedS - span.start) / (span.end - span.start)))
  }

  /** Cumulative water target (ml) at the END of the given phase. */
  public phaseTargetMl(phase: BrewPhase): number {
    const r = this.recipe
    switch (phase) {
      case BrewPhase.Blooming:
        return r.bloomMl
      case BrewPhase.Pour1:
        return r.pour1Ml
      default:
        return r.totalMl
    }
  }

  /** Water poured so far (ml), linear within each phase. */
  public get waterMl(): number {
    const r = this.recipe
    const t = this.elapsedS
    if (t <= BLOOM_END_S) return r.bloomMl * (t / BLOOM_END_S)
    if (t <= POUR1_END_S) return r.bloomMl + (r.pour1Ml - r.bloomMl) * ((t - BLOOM_END_S) / (POUR1_END_S - BLOOM_END_S))
    return r.pour1Ml + (r.totalMl - r.pour1Ml) * Math.min(1, (t - POUR1_END_S) / (BREW_END_S - POUR1_END_S))
  }

  public static formatTime(seconds: number): string {
    const s = Math.floor(seconds)
    const m = Math.floor(s / 60)
    const r = s % 60
    return m + ":" + (r < 10 ? "0" : "") + r
  }

  /** Headline for the HUD, e.g. "Blooming — 45ml". */
  public get phaseHeadline(): string {
    if (this.phase === BrewPhase.Setup) return "Ready"
    if (this.phase === BrewPhase.Finished) {
      return "Brew Complete — " + BrewState.formatTime(BREW_END_S) + " / " + this.recipe.totalMl + "ml"
    }
    return this.phase + " — " + Math.round(this.phaseTargetMl(this.phase)) + "ml"
  }

  /** Detail line for the HUD, e.g. "0:12 / 0:45 · 12ml". */
  public get phaseDetail(): string {
    if (this.phase === BrewPhase.Setup) return this.recipe.label
    if (this.phase === BrewPhase.Finished) return this.recipe.coffeeG + "g coffee · enjoy your cup"
    const span = BrewState.phaseSpan(this.phase)
    const inPhase = Math.max(0, this.elapsedS - span.start)
    const length = span.end - span.start
    const paused = this.paused ? "  (paused)" : ""
    return (
      BrewState.formatTime(inPhase) +
      " / " +
      BrewState.formatTime(length) +
      " · " +
      Math.round(this.waterMl) +
      "ml" +
      paused
    )
  }
}
