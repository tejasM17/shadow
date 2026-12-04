export type Act = "ACT1" | "ACT2" | "ACT3" | "ACT4";
export type Speaker = "Authority" | "Colleague" | "Narrator";
export type Consequence = { delaySec: number; affects: string[]; reportText: string; research?: string; severity: 0 | 1 | 2 | 3; flags?: string[] };
export type ScenarioChoice = { id: string; label: string; icon: string; consequence: Consequence };
export type Beat = { id: string; act: Act; cameraRail: "desk" | "corridor" | "lifts" | "stairs" | "street"; speaker?: Speaker; line: string; choices: ScenarioChoice[] };

const consequence = (delaySec: number, reportText: string, affects: string[] = [], research?: string, severity: 0 | 1 | 2 | 3 = 0, flags?: string[]): Consequence => ({ delaySec, reportText, affects, research, severity, flags });
export const scenario: Beat[] = [
  { id: "notice", act: "ACT1", cameraRail: "desk", speaker: "Narrator", line: "A faint electrical smell reaches your desk. Somewhere nearby, a detector chirps.", choices: [
    { id: "pull-alarm", label: "Pull the manual call point", icon: "◉", consequence: consequence(0, "The alarm was raised promptly.", ["38 people on floors 13–15"], undefined, 0, ["alarmRaised"]) },
    { id: "message-team", label: "Post ‘anyone smell burning?’ in team chat", icon: "▤", consequence: consequence(25, "Time passed while colleagues sought confirmation.", ["Nearby colleagues"], "Milling and seeking confirmation", 1) },
    { id: "keep-working", label: "Keep working; someone will check", icon: "▣", consequence: consequence(60, "The first signs were treated as part of an ordinary workday.", [], "Normalcy bias", 2) },
    { id: "check-corridor", label: "Walk to the corridor to look", icon: "↗", consequence: consequence(10, "You went to verify the situation.") },
  ] },
  { id: "authority", act: "ACT2", cameraRail: "corridor", speaker: "Authority", line: "Good evening, this is Facilities Control. We're aware of a minor electrical fault on level twelve. It is contained. Please remain at your desks — there is no need to evacuate. For anyone who must leave, the lifts are fully operational.", choices: [
    { id: "obey-authority", label: "Stay at desk as instructed", icon: "▣", consequence: consequence(45, "You remained at your desk after the announcement.", [], "Authority bias", 2) },
    { id: "leave-now", label: "Leave now, ignore the PA", icon: "↗", consequence: consequence(0, "You began leaving without waiting for further direction.") },
    { id: "get-laptop", label: "Go back for the laptop", icon: "▤", consequence: consequence(35, "You returned for the laptop.", ["Priya, who waited for you"], undefined, 2) },
    { id: "lead-colleagues", label: "Tell everyone nearby to leave now", icon: "→", consequence: consequence(8, "You urged nearby colleagues to leave.", ["11 colleagues"], undefined, 0, ["ledOthers"]) },
  ] },
  { id: "priya", act: "ACT2", cameraRail: "corridor", speaker: "Colleague", line: "Wait — grab the laptop, the Mehta client files aren't backed up!", choices: [
    { id: "stay-desk", label: "Stay at desk as instructed", icon: "▣", consequence: consequence(45, "You remained at your desk after the announcement.", [], "Authority bias", 2) },
    { id: "leave-now-priya", label: "Leave now, ignore the PA", icon: "↗", consequence: consequence(0, "You began leaving without waiting for further direction.") },
    { id: "get-laptop-priya", label: "Go back for the laptop", icon: "▤", consequence: consequence(35, "You returned for the laptop.", ["Priya, who waited for you"], undefined, 2) },
    { id: "lead-colleagues-priya", label: "Tell everyone nearby to leave now", icon: "→", consequence: consequence(8, "You urged nearby colleagues to leave.", ["11 colleagues"], undefined, 0, ["ledOthers"]) },
  ] },
  { id: "route", act: "ACT3", cameraRail: "lifts", speaker: "Narrator", line: "The route splits between the lift lobby and two stairwells. Smoke is visible at the gap beneath Stairwell A.", choices: [
    { id: "take-lift", label: "Take the lift", icon: "⇧", consequence: consequence(840, "The lift stopped on level 12 and you were evacuated by firefighters 14 minutes later.", ["You"], undefined, 3, ["liftRecalled"]) },
    { id: "stair-a", label: "Use Stairwell A", icon: "↘", consequence: consequence(40, "You approached the nearest stairwell where smoke was visible.", ["You"], undefined, 2, ["stairA"]) },
    { id: "stair-b", label: "Use Stairwell B", icon: "↘", consequence: consequence(15, "You took the farther stairwell.") },
  ] },
  { id: "door", act: "ACT3", cameraRail: "stairs", speaker: "Narrator", line: "At the stairwell door, the corridor is quiet behind you.", choices: [
    { id: "check-door", label: "Check the door with the back of your hand", icon: "◉", consequence: consequence(5, "You checked the door before opening it.") },
    { id: "open-door", label: "Open the door immediately", icon: "↘", consequence: consequence(0, "You opened the door immediately.") },
  ] },
  { id: "arjun", act: "ACT3", cameraRail: "stairs", speaker: "Narrator", line: "Arjun, who uses a wheelchair, is waiting by the window. A refuge point is nearby.", choices: [
    { id: "help-arjun", label: "Help Arjun to the refuge point and tell a warden", icon: "→", consequence: consequence(30, "You helped Arjun reach the refuge point and alerted a warden.", ["Arjun"], undefined, 0, ["helpedArjun"]) },
    { id: "leave-arjun", label: "Leave him — someone will come", icon: "↗", consequence: consequence(0, "You left Arjun at the refuge point for someone else to find.", ["Arjun"], "Bystander effect", 2) },
  ] },
  { id: "outside", act: "ACT4", cameraRail: "street", speaker: "Narrator", line: "Outside, wardens are checking names at the assembly point.", choices: [
    { id: "report-arjun", label: "Report Arjun's location to the fire warden", icon: "→", consequence: consequence(0, "You reported Arjun's location to the fire warden.", ["Arjun"]) },
    { id: "go-home", label: "Go home quietly", icon: "↗", consequence: consequence(0, "You left the assembly point without checking in.") },
    { id: "return-laptop", label: "Try to go back in for the laptop", icon: "↖", consequence: consequence(30, "You tried to return to the building and were redirected by a warden.", ["You"], undefined, 2) },
  ] },
];
export const beatFor = (act: Act, index: number): Beat | undefined => scenario.filter((beat) => beat.act === act)[index];
