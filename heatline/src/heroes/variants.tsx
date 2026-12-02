import { HeroWall } from "./HeroWall"
import { HeroRecord } from "./HeroRecord"
import { HeroFloor } from "./HeroFloor"
import { HeroRack } from "./HeroRack"
import { HeroDrawing } from "./HeroDrawing"

export const VARIANTS = [
  { path: "a", name: "The Wall", note: "Dark. A wall of 12 live thermal feeds; one heats up and is pulled forward.", el: <HeroWall /> },
  { path: "b", name: "The Record", note: "Light. One alert record; the trace crosses the threshold and Approve unlocks.", el: <HeroRecord /> },
  { path: "c", name: "The Floor", note: "Navy. Switch-room floor plan, camera coverage, the robot finds D-12.", el: <HeroFloor /> },
  { path: "e", name: "The Drawing", note: "C reworked as a real engineering drawing sheet: grid, legend, notes, revisions, title block.", el: <HeroDrawing /> },
  { path: "d", name: "The Rack", note: "Light grey. A 42U rack elevation; scroll runs the robot's camera pass.", el: <HeroRack /> },
]
