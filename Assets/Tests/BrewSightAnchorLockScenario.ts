import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {BrewState} from "../Scripts/BrewState"
import {BrewSightLeafInteractor} from "./BrewSightLeafInteractor"

@component
export class BrewSightAnchorLockScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new BrewSightLeafInteractor()
    await sleep(1500)

    const station = findSceneObjectByName("BrewStation")
    expect(isNull(station)).toBe(false)

    const beforePos = station.getTransform().getWorldPosition()
    await interactor.dragHandle(new vec3(8, 0, 0), 450)
    const movedPos = station.getTransform().getWorldPosition()
    expect(Math.abs(movedPos.x - beforePos.x)).toBeGreaterThan(1.5)

    await interactor.tapButton("LockAnchorButton", "OptionsRow")
    expect(BrewState.get().anchorLocked).toBe(true)
    expect(interactor.readContentText("LockAnchorButton").includes("Unlock")).toBe(true)

    await interactor.dragHandle(new vec3(-10, 0, 0), 450)
    const lockedPos = station.getTransform().getWorldPosition()
    expect(Math.abs(lockedPos.x - movedPos.x) < 0.2).toBe(true)
  }
}
