export const MAP_COLS = 14;
export const MAP_ROWS = 12;

export const DESK_STATIONS = Object.freeze({
  lead: { deskX: 5.6, deskY: 1.6, seatX: 5.6, seatY: 2.3, facing: "ne", label: "Lead" },
  0: { deskX: 2.2, deskY: 5.8, seatX: 2.2, seatY: 6.5, facing: "ne", label: "Web" },
  1: { deskX: 3.7, deskY: 5.8, seatX: 3.7, seatY: 6.5, facing: "ne", label: "Backend" },
  2: { deskX: 5.2, deskY: 5.8, seatX: 5.2, seatY: 6.5, facing: "ne", label: "Research" },
  3: { deskX: 6.7, deskY: 5.8, seatX: 6.7, seatY: 6.5, facing: "ne", label: "Security" },
  4: { deskX: 2.2, deskY: 8.4, seatX: 2.2, seatY: 9.1, facing: "ne", label: "Academic" },
  5: { deskX: 3.7, deskY: 8.4, seatX: 3.7, seatY: 9.1, facing: "ne", label: "Product" },
  6: { deskX: 5.2, deskY: 8.4, seatX: 5.2, seatY: 9.1, facing: "ne", label: "QA" },
  7: { deskX: 6.7, deskY: 8.4, seatX: 6.7, seatY: 9.1, facing: "ne", label: "Game" }
});

export const LOUNGE_SPOTS = Object.freeze([
  { x: 9.8, y: 2.7, facing: "ne", zone: "coffee" },
  { x: 11.2, y: 2.7, facing: "nw", zone: "coffee" },
  { x: 10.2, y: 6.8, facing: "sw", zone: "lounge" },
  { x: 11.4, y: 7.4, facing: "nw", zone: "lounge" },
  { x: 9.5, y: 8.6, facing: "se", zone: "lounge" },
  { x: 11.2, y: 9.2, facing: "nw", zone: "lounge" },
  { x: 8.4, y: 3.1, facing: "ne", zone: "whiteboard" },
  { x: 12.1, y: 5.5, facing: "sw", zone: "coffee" },
  { x: 8.9, y: 7.2, facing: "se", zone: "lounge" }
]);

export const MASCOT_WAYPOINTS = Object.freeze([
  { x: 1.5, y: 7.5 },
  { x: 4.5, y: 7.4 },
  { x: 8.6, y: 6.4 },
  { x: 10.6, y: 8.4 },
  { x: 9.4, y: 4.2 },
  { x: 3.1, y: 10.1 }
]);

export function getFloorZone(gridX, gridY) {
  if (gridX >= 1 && gridX <= 7 && gridY >= 5 && gridY <= 10) {
    return "devPit";
  }
  if (gridX >= 9 && gridY <= 4) {
    return "pantry";
  }
  if (gridX >= 4 && gridX <= 8 && gridY <= 4) {
    return "leadOffice";
  }
  return "lounge";
}

export function getStationForMember(member) {
  return DESK_STATIONS[member.deskSlot] || DESK_STATIONS[0];
}
