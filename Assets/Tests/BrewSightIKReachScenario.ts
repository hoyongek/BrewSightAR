import {createIKInteractor} from "Leaf.lspkg/Interactors/interactor/ik/visualizer/BitmojiAvatar"
import {findInteractableByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {BrewPhase, BrewState} from "../Scripts/BrewState"

@component
export class BrewSightIKReachScenario extends Scenario {
  async run(): Promise<void> {
    await sleep(1500)
    const ik = createIKInteractor()
    const startBtn = findInteractableByName("StartButton")
    expect(isNull(startBtn)).toBe(false)

    await ik.trigger(startBtn)
    await sleep(500)

    expect(BrewState.get().phase).toBe(BrewPhase.Blooming)
    expect(findSceneObjectByName("HudPanel").enabled).toBe(true)
  }
}
