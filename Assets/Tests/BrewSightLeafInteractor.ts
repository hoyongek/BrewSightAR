import {DefaultLeafInteractor} from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor"
import {findInteractablesByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {findSceneObjectByName, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {ElementContent} from "UIKit.lspkg/Scripts/Components/Content/ElementContent"

export class BrewSightLeafInteractor extends DefaultLeafInteractor {
  async tapButton(buttonName: string, parentName?: string): Promise<void> {
    const matches = findInteractablesByName(buttonName, undefined, true)
    const button = parentName
      ? matches.find((m) => m.getSceneObject().getParent()?.name === parentName)
      : matches[0]
    if (!button) {
      throw new Error(`Button "${buttonName}" not found or not enabled`)
    }
    await this.trigger(button)
    await sleep(800)
  }

  async dragHandle(delta: vec3, durationMs: number = 450): Promise<void> {
    const handle = findInteractablesByName("AnchorHandle", undefined, true)[0]
    if (!handle) {
      throw new Error("AnchorHandle interactable not found or not enabled")
    }
    await this.drag(handle, delta, durationMs)
    await sleep(400)
  }

  readContentText(objectName: string): string {
    const obj = findSceneObjectByName(objectName)
    if (!obj) {
      throw new Error(`SceneObject "${objectName}" not found`)
    }
    const content = obj.getComponent(ElementContent.getTypeName()) as ElementContent
    if (!content) {
      throw new Error(`ElementContent not found on "${objectName}"`)
    }
    return content.text ?? ""
  }
}
