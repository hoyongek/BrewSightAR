import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {BrewCuesController} from "../Scripts/BrewCuesController"
import {BrewPhase, BrewState} from "../Scripts/BrewState"
import {BrewSightLeafInteractor} from "./BrewSightLeafInteractor"

@component
export class BrewSightPauseResetScenario extends Scenario {
  async run(): Promise<void> {
    const interactor = new BrewSightLeafInteractor()
    await sleep(1500)

    const setupPanel = findSceneObjectByName("SetupPanel")
    const hudPanel = findSceneObjectByName("HudPanel")
    const cues = BrewCuesController.instance
    expect(cues !== null).toBe(true)

    await interactor.tapButton("StartButton", "StartRow")
    await sleep(600)

    await interactor.tapButton("PauseResumeButton", "ButtonRow")
    expect(BrewState.get().paused).toBe(true)
    const pausedTime = BrewState.get().elapsedS
    const pausedRadius = cues.ringRadiusCm
    expect(interactor.readContentText("DetailLabel").includes("paused")).toBe(true)

    await sleep(800)
    expect(Math.abs(BrewState.get().elapsedS - pausedTime) < 0.001).toBe(true)
    expect(Math.abs(cues.ringRadiusCm - pausedRadius) < 0.0001).toBe(true)

    await interactor.tapButton("PauseResumeButton", "ButtonRow")
    expect(BrewState.get().paused).toBe(false)
    await sleep(600)
    expect(BrewState.get().elapsedS > pausedTime + 0.3).toBe(true)

    await interactor.tapButton("ResetButton", "ButtonRow")
    expect(BrewState.get().phase).toBe(BrewPhase.Setup)
    expect(BrewState.get().elapsedS).toBe(0)
    expect(setupPanel.enabled).toBe(true)
    expect(hudPanel.enabled).toBe(false)
  }
}
