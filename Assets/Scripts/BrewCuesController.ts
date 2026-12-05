// BrewCuesController.ts
// Owns: the spatial pouring cues around the dripper rim - guide ring, spiral, wave, steam -
//       and which one is visible for each brew phase.
// Expects @inputs (wired in the scene): ringObject, spiralObject, waveObject, steamObject, baseMaterial.
// Must not: run the timer, build UI, or play audio. Reads the BrewState singleton every frame.
// Animation clocks use BrewState.elapsedS, so pause freezes the cues and 5x speeds them up.

import {BrewPhase, BrewState} from "./BrewState"
import {Ribbon, WARM} from "./BrewMeshKit"
import {DRIPPER_RIM_RADIUS} from "./BrewStationController"

const UP = new vec3(0, 1, 0)
const TILT = (55 * Math.PI) / 180 // ribbon tilt from horizontal so it reads from a low viewing angle

@component
export class BrewCuesController extends BaseScriptComponent {
  public static instance: BrewCuesController | null = null

  @input
  @hint("Object that carries the shrinking terracotta guide ring.")
  ringObject!: SceneObject

  @input
  @hint("Object that carries the rotating pour spiral.")
  spiralObject!: SceneObject

  @input
  @hint("Object that carries the steady pour wave.")
  waveObject!: SceneObject

  @input
  @hint("Object that carries the finishing steam wisps.")
  steamObject!: SceneObject

  @input
  @hint("Shared unlit material; cloned and tinted per cue.")
  baseMaterial!: Material

  @input
  @hint("Ring radius at the start of blooming, in cm (just outside the dripper rim).")
  ringStartRadiusCm: number = 7.2

  @input
  @hint("Ring radius at the end of blooming, in cm.")
  ringEndRadiusCm: number = 1.2

  private state: BrewState = BrewState.get()
  private ring!: Ribbon
  private spiral!: Ribbon
  private wave!: Ribbon
  private wisps: Ribbon[] = []
  private wispSeeds: {x: number; z: number; side: vec3}[] = []

  // Read by tests.
  public ringRadiusCm: number = 0
  public spiralPhaseRad: number = 0
  public wavePhaseRad: number = 0
  public activeCue: string = "none"
  private ringInSetupLook: boolean = false

  onAwake() {
    if (!this.ringObject || !this.spiralObject || !this.waveObject || !this.steamObject || !this.baseMaterial) {
      print("BrewCuesController: required @input not wired. Check scene wiring.")
      return
    }
    BrewCuesController.instance = this
    this.ring = new Ribbon(this.ringObject, 97, this.baseMaterial, WARM.terracotta, true)
    this.spiral = new Ribbon(this.spiralObject, 121, this.baseMaterial, WARM.amber, true)
    this.wave = new Ribbon(this.waveObject, 129, this.baseMaterial, WARM.amber, true)

    // Steam: four wisps, each as two crossed vertical sheets so it reads from any side.
    const seeds = [
      {x: 2.4, z: 0.6},
      {x: -2.0, z: 1.8},
      {x: 0.4, z: -2.5},
      {x: -0.8, z: 0.2}
    ]
    for (const s of seeds) {
      for (const side of [new vec3(1, 0, 0), new vec3(0, 0, 1)]) {
        this.wisps.push(new Ribbon(this.steamObject, 22, this.baseMaterial, WARM.cream, true))
        this.wispSeeds.push({x: s.x, z: s.z, side})
      }
    }
    this.createEvent("OnStartEvent").bind(() => {
      this.state.onChanged(() => this.refresh())
      this.refresh()
    })
    this.createEvent("UpdateEvent").bind(() => this.refresh())
  }

  private refresh(): void {
    const phase = this.state.phase
    this.ringObject.enabled = phase === BrewPhase.Setup || phase === BrewPhase.Blooming
    this.spiralObject.enabled = phase === BrewPhase.Pour1
    this.waveObject.enabled = phase === BrewPhase.Pour2
    this.steamObject.enabled = phase === BrewPhase.Finished
    switch (phase) {
      case BrewPhase.Setup:
        this.activeCue = "ring-setup"
        this.updateRing(1)
        break
      case BrewPhase.Blooming:
        this.activeCue = "ring"
        this.updateRing(this.state.phaseProgress)
        break
      case BrewPhase.Pour1:
        this.activeCue = "spiral"
        this.updateSpiral()
        break
      case BrewPhase.Pour2:
        this.activeCue = "wave"
        this.updateWave()
        break
      case BrewPhase.Finished:
        this.activeCue = "steam"
        this.updateSteam()
        break
    }
  }

  private radialSide(angle: number): vec3 {
    const radial = new vec3(Math.cos(angle), 0, Math.sin(angle))
    return radial.uniformScale(Math.cos(TILT)).add(UP.uniformScale(Math.sin(TILT)))
  }

  /** Blooming countdown. progress 0 = full ring at the rim, 1 = collapsed to the centre. */
  private updateRing(progress: number): void {
    const setup = this.state.phase === BrewPhase.Setup
    const radius = setup ? Math.max(this.ringStartRadiusCm, DRIPPER_RIM_RADIUS + 0.8) : this.ringStartRadiusCm + (this.ringEndRadiusCm - this.ringStartRadiusCm) * progress
    if (Math.abs(radius - this.ringRadiusCm) < 0.0005 && setup === this.ringInSetupLook) return
    this.ringInSetupLook = setup
    this.ringRadiusCm = radius
    const n = this.ring.sampleCount
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1)) * Math.PI * 2
      const centre = new vec3(radius * Math.cos(a), 0, radius * Math.sin(a))
      this.ring.setSample(i, centre, this.radialSide(a), 0.55, UP)
    }
    this.ring.flush()
    this.ring.setColor(setup ? new vec4(WARM.terracotta.x, WARM.terracotta.y, WARM.terracotta.z, 0.78) : WARM.terracotta)
  }

  /** Pour 1: a soft spiral that winds from the centre outward and slowly rotates. */
  private updateSpiral(): void {
    this.spiralPhaseRad = this.state.elapsedS * 1.4
    const n = this.spiral.sampleCount
    const turns = 2.5
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1)
      const a = t * turns * Math.PI * 2 + this.spiralPhaseRad
      const r = 0.9 + (DRIPPER_RIM_RADIUS - 0.4 - 0.9) * t
      const centre = new vec3(r * Math.cos(a), 0.6, r * Math.sin(a))
      this.spiral.setSample(i, centre, this.radialSide(a), 0.4, UP)
    }
    this.spiral.flush()
  }

  /** Pour 2 and drawdown: a steady wave ring that calms in the last 15 s. */
  private updateWave(): void {
    this.wavePhaseRad = this.state.elapsedS * 2.2
    const calm = Math.max(0, Math.min(1, (this.state.elapsedS - 135) / 15))
    const amp = 0.55 - 0.3 * calm
    const n = this.wave.sampleCount
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1)) * Math.PI * 2
      const ripple = Math.sin(a * 8 - this.wavePhaseRad)
      const r = DRIPPER_RIM_RADIUS + 0.4 + 0.4 * ripple * (1 - calm * 0.6)
      const centre = new vec3(r * Math.cos(a), 0.45 * ripple * (amp / 0.55) + 0.5, r * Math.sin(a))
      this.wave.setSample(i, centre, this.radialSide(a), 0.45, UP)
    }
    this.wave.flush()
  }

  /** Finished: warm steam wisps rising and swaying above the bed. */
  private updateSteam(): void {
    const t = getTime()
    for (let w = 0; w < this.wisps.length; w++) {
      const seed = this.wispSeeds[w]
      const ribbon = this.wisps[w]
      const n = ribbon.sampleCount
      const phase = t * 0.9 + w * 0.7
      for (let i = 0; i < n; i++) {
        const h = i / (n - 1)
        const sway = Math.sin(h * 4.0 + phase * 2.0) * (0.5 + 1.2 * h)
        const centre = new vec3(seed.x + sway, 0.5 + h * 10, seed.z)
        const width = 0.35 + 0.9 * Math.sin(Math.PI * Math.min(1, h * 1.1)) * (1 - 0.3 * h)
        ribbon.setSample(i, centre, seed.side, width * 0.5, UP)
      }
      ribbon.flush()
      const alpha = 0.35 + 0.25 * Math.sin(phase * 1.7)
      ribbon.setColor(new vec4(WARM.cream.x, WARM.cream.y * 0.95, WARM.cream.z * 0.9, alpha))
    }
  }
}
