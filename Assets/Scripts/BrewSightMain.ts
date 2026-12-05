// BrewSightMain.ts
// Owns: lens start-up and the per-frame brew clock.
// Expects: attached to the first authored root so its onAwake runs before every other script.
// Must not: build UI, meshes or audio. Each of those lives in its own controller.

import {BrewState} from "./BrewState"

@component
export class BrewSightMain extends BaseScriptComponent {
  private state: BrewState = BrewState.get()

  onAwake() {
    // Fresh state (and no stale listeners) for every lens start / LEAF scenario reset.
    this.state.hardReset()
    this.createEvent("UpdateEvent").bind(() => {
      this.state.tick(getDeltaTime())
    })
    print("BrewSightMain: ready - recipe " + this.state.recipe.label)
  }
}
