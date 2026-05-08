// startIndex: which image frame to start from (each pepper type = 9 frames)
// numImages:  how many frames to cycle through
// duration:   seconds per full cycle — different = different speed
// size:       base size in px (rendered as size * 1.4)
// top/left:   position in % within the hero section
// zIndex:     layering

const data = [
  [
    // Pepper 1 — images 0-8, slow spin, top-left
    { startIndex: 0,  numImages: 9, duration: 2,   size: 100, top: 10,  left: 5,   zIndex: 5 },

    // Pepper 2 — images 9-17, medium speed, left-center
    { startIndex: 9,  numImages: 9, duration: 1.5, size: 120, top: 30,  left: 20,  zIndex: 5 },

    // Pepper 3 — images 18-26, fast, top-center
    { startIndex: 18, numImages: 9, duration: 0.8, size: 85,  top: 6,   left: 42,  zIndex: 5 },

    // Pepper 4 — images 27-35, slow, top-right
    { startIndex: 27, numImages: 9, duration: 2.5, size: 110, top: 8,   left: 63,  zIndex: 5 },

    // Pepper 5 — images 36-44, medium, far-right
    { startIndex: 36, numImages: 9, duration: 1.2, size: 140, top: 20,  left: 80,  zIndex: 5 },

    // Pepper 6 — images 0-8 again (different timestamp offset), bottom-center-left
    { startIndex: 3,  numImages: 9, duration: 1.8, size: 125, top: 62,  left: 33,  zIndex: 5 },

    // Pepper 7 — images 9-17, fastest, bottom-left corner
    { startIndex: 12, numImages: 9, duration: 0.6, size: 95,  top: 75,  left: 3,   zIndex: 5 },

    // Pepper 8 — images 18-26, medium-slow, bottom-right
    { startIndex: 21, numImages: 9, duration: 1.4, size: 115, top: 58,  left: 68,  zIndex: 5 },

    // Pepper 9 — images 27-35, slow, center-right
    { startIndex: 30, numImages: 9, duration: 2.2, size: 90,  top: 42,  left: 88,  zIndex: 5 },
  ],
];

export default data;
