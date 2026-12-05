// BrewStationController.ts
// Owns: the Brew Station stand-in (tabletop, glass server, ribbed V60 dripper, coffee bed),
//       the pinch-and-drag anchor handle, anchor lock, and stand-in show/hide.
// Expects @inputs (wired in the scene): standIn, tabletop, server, dripper, coffeeBed, anchorHandle, baseMaterial.
// Must not: build UI, run the timer, or touch cues. State comes from the BrewState singleton.

import {Interactable} from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {InteractableManipulation} from "InteractionKit.lspkg/Components/Interaction/InteractableManipulation/InteractableManipulation"
import {BrewState} from "./BrewState"
import {MeshAccumulator, WARM} from "./BrewMeshKit"

// Local-space layout (cm). y = 0 is the tabletop surface.
export const TABLE_SIZE = new vec3(50, 2, 40)
export const SERVER_HEIGHT = 14
export const DRIPPER_BOTTOM_Y = 14.2
export const DRIPPER_RIM_Y = 23.6
export const DRIPPER_RIM_RADIUS = 6.1
export const HANDLE_LOCAL_POS = new vec3(0, -0.4, 7.6)

@component
export class BrewStationController extends BaseScriptComponent {
  @input
  @hint("Parent of the tabletop, server, dripper and coffee bed. Toggled by the Stand-in Toggle.")
  standIn!: SceneObject

  @input
  @hint("Slot that receives the wood tabletop mesh.")
  tabletop!: SceneObject

  @input
  @hint("Slot that receives the glass server mesh.")
  server!: SceneObject

  @input
  @hint("Slot that receives the ribbed ceramic V60 dripper mesh.")
  dripper!: SceneObject

  @input
  @hint("Slot that receives the dark coffee bed disc.")
  coffeeBed!: SceneObject

  @input
  @hint("Pinch-and-drag handle at the station base. Moves the whole station until locked.")
  anchorHandle!: SceneObject

  @input
  @hint("Shared unlit material; cloned and tinted per mesh.")
  baseMaterial!: Material

  @input
  @hint("Handle collider radius in cm (target size for pinch).")
  handleRadiusCm: number = 3.2

  private state: BrewState = BrewState.get()
  private manipulation: InteractableManipulation | null = null
  private handleVisual: RenderMeshVisual | null = null
  private started: boolean = false

  onAwake() {
    if (!this.standIn || !this.tabletop || !this.server || !this.dripper || !this.coffeeBed || !this.anchorHandle || !this.baseMaterial) {
      print("BrewStationController: required @input not wired. Check scene wiring.")
      return
    }
    this.buildStandIn()
    this.createEvent("OnStartEvent").bind(() => this.onStart())
  }

  private buildStandIn(): void {
    // Tabletop: warm wood, 50 x 40 cm, top face at y = 0.
    const table = new MeshAccumulator()
    table.box(new vec3(0, -TABLE_SIZE.y / 2, 0), TABLE_SIZE)
    table.bake(this.tabletop, this.baseMaterial, WARM.wood, false)

    // Server: clear glass cylinder, 14 cm tall.
    const server = new MeshAccumulator()
    server.lathe(
      [
        {r: 5.2, y: 0},
        {r: 5.6, y: 1.5},
        {r: 5.6, y: 9},
        {r: 4.4, y: 12.5},
        {r: 3.4, y: SERVER_HEIGHT}
      ],
      40
    )
    server.bake(this.server, this.baseMaterial, WARM.glass, true)

    // Dripper: ribbed cone, 12 cm across at the rim, with a lip.
    const cone = new MeshAccumulator()
    cone.lathe(
      [
        {r: 1.6, y: DRIPPER_BOTTOM_Y},
        {r: 2.6, y: DRIPPER_BOTTOM_Y + 2.2},
        {r: 4.2, y: DRIPPER_BOTTOM_Y + 5.2},
        {r: DRIPPER_RIM_RADIUS - 0.2, y: DRIPPER_RIM_Y - 0.4},
        {r: DRIPPER_RIM_RADIUS + 0.45, y: DRIPPER_RIM_Y},
        {r: DRIPPER_RIM_RADIUS + 0.45, y: DRIPPER_RIM_Y + 0.5}
      ],
      48,
      16,
      0.035
    )
    cone.bake(this.dripper, this.baseMaterial, WARM.ceramic, false)

    // Coffee bed: dark brown disc inside the upper cone so it reads clearly from above.
    const bed = new MeshAccumulator()
    bed.disc(4.6, DRIPPER_BOTTOM_Y + 6.2, 32)
    bed.bake(this.coffeeBed, this.baseMaterial, WARM.coffee, false)

    // Anchor handle visual: amber dome.
    const handle = new MeshAccumulator()
    handle.lathe(
      [
        {r: 2.4, y: 0},
        {r: 2.4, y: 0.6},
        {r: 2.0, y: 1.4},
        {r: 1.2, y: 2.0},
        {r: 0.01, y: 2.3}
      ],
      28
    )
    this.handleVisual = handle.bake(this.anchorHandle, this.baseMaterial, WARM.amber, false)
    this.anchorHandle.getTransform().setLocalPosition(HANDLE_LOCAL_POS)
  }

  private onStart(): void {
    if (this.started) return
    this.started = true

    // Collider + Interactable + manipulation, all on the handle.
    const collider = this.anchorHandle.createComponent("Physics.ColliderComponent") as ColliderComponent
    const shape = Shape.createSphereShape()
    shape.radius = this.handleRadiusCm
    collider.shape = shape
    collider.fitVisual = false

    this.anchorHandle.createComponent(Interactable.getTypeName())
    this.manipulation = this.anchorHandle.createComponent(InteractableManipulation.getTypeName()) as InteractableManipulation
    this.manipulation.setManipulateRoot(this.getSceneObject().getTransform())
    this.manipulation.setCanRotate(false)
    this.manipulation.setCanScale(false)
    this.manipulation.setCanTranslate(!this.state.anchorLocked)

    this.state.onChanged(() => this.applyState())
    this.applyState()
  }

  private applyState(): void {
    if (this.manipulation !== null) {
      this.manipulation.setCanTranslate(!this.state.anchorLocked)
    }
    if (this.handleVisual !== null) {
      this.handleVisual.mainPass.baseColor = this.state.anchorLocked ? WARM.terracotta : WARM.amber
    }
    if (!isNull(this.standIn) && this.standIn.enabled !== this.state.standInVisible) {
      this.standIn.enabled = this.state.standInVisible
    }
  }
}
