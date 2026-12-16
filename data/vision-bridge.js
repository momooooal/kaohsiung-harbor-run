// WGS84, south shore toward north shore. OSM contributors, ways 779579539,
// 779579540 and 918134019. Both bridge ends are shared sidewalk nodes.
// 南岸 2024-04（朝 321°）淺色轉角與路緣短柱，https://www.google.com/maps/@?api=1&map_action=pano&pano=HIWij-XOteo1G2NZTeuO_g&heading=321
// 橋中 2026-06（朝東）雙拱、吊索及兩種不同護欄，https://www.google.com/maps/@?api=1&map_action=pano&pano=Yl-HvlatvUknGYMHeBYI7w&heading=85
// 北岸 2026-01（向西回看）河側白欄與臨路短柱，https://www.google.com/maps/@?api=1&map_action=pano&pano=bHbq9U-XkrIz1nvA4I55Pg&heading=270
// 影像可見人行連接；淨寬、坡度、路緣高差未實測。
export const visionSouthApproach = [
  [22.6499915, 120.2882011],
  [22.6500701, 120.2881632]
];
export const visionEastDeck = [
  visionSouthApproach.at(-1),
  [22.6507917, 120.2881167]
];
export const visionNorthLanding = [
  visionEastDeck.at(-1),
  [22.6508197, 120.2881367],
  [22.6508006, 120.2882619]
];

// Opposite side, OSM 779579544. Used for the physical bridge only.
export const visionWestDeck = [
  [22.6500918, 120.2878448],
  [22.6507820, 120.2878298]
];
