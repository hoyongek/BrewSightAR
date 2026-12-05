import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {BrewSightAnchorLockScenario} from "./BrewSightAnchorLockScenario"
import {BrewSightIKReachScenario} from "./BrewSightIKReachScenario"
import {BrewSightPauseResetScenario} from "./BrewSightPauseResetScenario"
import {BrewSightPhaseProgressionScenario} from "./BrewSightPhaseProgressionScenario"
import {BrewSightRecipeCollapseScenario} from "./BrewSightRecipeCollapseScenario"
import {BrewSightStandInCenterScenario} from "./BrewSightStandInCenterScenario"

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    {
      id: "brewsight-anchor-lock",
      typename: BrewSightAnchorLockScenario.getTypeName()
    },
    {
      id: "brewsight-recipe-collapse",
      typename: BrewSightRecipeCollapseScenario.getTypeName()
    },
    {
      id: "brewsight-phase-progression",
      typename: BrewSightPhaseProgressionScenario.getTypeName()
    },
    {
      id: "brewsight-pause-reset",
      typename: BrewSightPauseResetScenario.getTypeName()
    },
    {
      id: "brewsight-standin-center",
      typename: BrewSightStandInCenterScenario.getTypeName()
    },
    {
      id: "brewsight-ik-reach",
      typename: BrewSightIKReachScenario.getTypeName()
    }
  ]
}
