/**
 * Asymmetric, organic hand-drawn SVG sketch strokes and small margin doodles.
 * Uses pathLength="1" on every stroke so GSAP ScrollTrigger can scrub
 * strokeDashoffset from 1 -> 0 cleanly across viewports.
 */

const DESKTOP_VERTICAL_PATHS = [
  {
    id: 'dv-1',
    d: 'M 78 26 C 74 175, 86 310, 77 455 C 71 575, 84 685, 75 782',
    stroke: '#DF95AA',
    width: 1.55,
    opacity: 0.72,
    direction: 'forward',
  },
  {
    id: 'dv-2',
    d: 'M 142 758 C 149 620, 134 495, 144 360 C 151 240, 138 145, 146 58',
    stroke: '#ECC0CE',
    width: 1.3,
    opacity: 0.8,
    direction: 'reverse',
  },
  {
    id: 'dv-3',
    d: 'M 224 44 C 218 138, 232 215, 223 295',
    stroke: '#D9869E',
    width: 1.45,
    opacity: 0.58,
    direction: 'forward',
  },
  {
    id: 'dv-4',
    d: 'M 254 776 C 245 705, 258 632, 252 548',
    stroke: '#E8B3C3',
    width: 1.35,
    opacity: 0.68,
  },
  {
    id: 'dv-5',
    d: 'M 962 38 C 970 124, 956 196, 965 272',
    stroke: '#E4A8BA',
    width: 1.35,
    opacity: 0.65,
    direction: 'forward',
  },
  {
    id: 'dv-6',
    d: 'M 1044 764 C 1037 635, 1052 505, 1041 365 C 1034 240, 1048 135, 1039 48',
    stroke: '#DF95AA',
    width: 1.5,
    opacity: 0.72,
    direction: 'reverse',
  },
  {
    id: 'dv-7',
    d: 'M 1118 62 C 1126 198, 1110 342, 1121 488 C 1128 595, 1114 688, 1122 768',
    stroke: '#ECC0CE',
    width: 1.35,
    opacity: 0.78,
    direction: 'forward',
  },
]

const DESKTOP_HORIZONTAL_PATHS = [
  {
    id: 'dh-1',
    d: 'M 36 86 C 175 79, 310 95, 455 85 C 585 77, 725 91, 865 82 C 985 75, 1085 89, 1166 80',
    stroke: '#E6AAB9',
    width: 1.45,
    opacity: 0.72,
    direction: 'forward',
  },
  {
    id: 'dh-2',
    d: 'M 1148 148 C 1020 154, 912 141, 818 150',
    stroke: '#DF95AA',
    width: 1.35,
    opacity: 0.56,
    direction: 'reverse',
  },
  {
    id: 'dh-3',
    d: 'M 48 168 C 138 174, 212 162, 294 170',
    stroke: '#D9869E',
    width: 1.35,
    opacity: 0.58,
    direction: 'forward',
  },
  {
    id: 'dh-4',
    d: 'M 1162 678 C 1015 686, 865 668, 712 681 C 565 693, 412 672, 265 684 C 165 692, 92 679, 34 686',
    stroke: '#E4A1B4',
    width: 1.5,
    opacity: 0.72,
    direction: 'reverse',
  },
  {
    id: 'dh-5',
    d: 'M 102 738 C 238 730, 368 746, 495 736',
    stroke: '#EFC9D5',
    width: 1.35,
    opacity: 0.78,
    direction: 'forward',
  },
  {
    id: 'dh-6',
    d: 'M 1138 731 C 1018 721, 918 736, 812 728',
    stroke: '#DC8CA3',
    width: 1.3,
    opacity: 0.62,
  },
]

const DESKTOP_DOODLES = [
  // Top-left 4-point sparkle star
  {
    id: 'dd-star-1',
    d: 'M 186 112 Q 189 125 203 128 Q 189 131 186 144 Q 183 131 169 128 Q 183 125 186 112 Z',
    stroke: '#D57893',
    width: 1.65,
    opacity: 0.85,
  },
  // Tiny companion sparkle
  {
    id: 'dd-star-2',
    d: 'M 216 96 Q 217.5 103 224 104.5 Q 217.5 106 216 113 Q 214.5 106 208 104.5 Q 214.5 103 216 96 Z',
    stroke: '#E398AD',
    width: 1.45,
    opacity: 0.85,
  },
  // Top-right hand-drawn heart
  {
    id: 'dd-heart',
    d: 'M 1006 116 C 1004 103, 986 104, 987 118 C 988 129, 1001 136, 1007 143 C 1014 135, 1026 127, 1026 116 C 1026 103, 1009 103, 1006 116 Z',
    stroke: '#D4718E',
    width: 1.8,
    opacity: 0.88,
  },
  // Bottom-left gentle loop flourish
  {
    id: 'dd-loop',
    d: 'M 106 624 C 122 612, 138 625, 127 639 C 117 651, 102 637, 114 624 C 124 614, 145 619, 158 632',
    stroke: '#DC8CA3',
    width: 1.55,
    opacity: 0.78,
  },
  // Bottom-right curved arrow pointing gently toward the sticky note
  {
    id: 'dd-arrow-shaft',
    d: 'M 894 644 C 920 658, 946 654, 968 638',
    stroke: '#D37590',
    width: 1.75,
    opacity: 0.88,
  },
  {
    id: 'dd-arrow-head',
    d: 'M 956 636 L 969 637 L 965 649',
    stroke: '#D37590',
    width: 1.75,
    opacity: 0.88,
  },
  // Right-margin 4-point star
  {
    id: 'dd-star-3',
    d: 'M 1078 446 Q 1081 457 1092 460 Q 1081 463 1078 474 Q 1075 463 1064 460 Q 1075 457 1078 446 Z',
    stroke: '#DC8CA3',
    width: 1.55,
    opacity: 0.82,
  },
]

const MOBILE_VERTICAL_PATHS = [
  {
    id: 'mv-1',
    d: 'M 28 32 C 23 188, 34 345, 26 512 C 21 638, 32 728, 25 812',
    stroke: '#DF95AA',
    width: 1.45,
    opacity: 0.72,
    direction: 'forward',
  },
  {
    id: 'mv-2',
    d: 'M 56 792 C 62 678, 50 582, 57 485',
    stroke: '#ECC0CE',
    width: 1.25,
    opacity: 0.72,
    direction: 'reverse',
  },
  {
    id: 'mv-3',
    d: 'M 366 42 C 372 145, 361 232, 368 322',
    stroke: '#E4A8BA',
    width: 1.3,
    opacity: 0.65,
    direction: 'forward',
  },
  {
    id: 'mv-4',
    d: 'M 392 806 C 386 655, 398 488, 389 325 C 383 192, 396 102, 388 28',
    stroke: '#DF95AA',
    width: 1.45,
    opacity: 0.74,
    direction: 'reverse',
  },
]

const MOBILE_HORIZONTAL_PATHS = [
  {
    id: 'mh-1',
    d: 'M 16 74 C 118 67, 218 82, 318 72 C 358 68, 386 75, 408 71',
    stroke: '#E6AAB9',
    width: 1.4,
    opacity: 0.72,
    direction: 'forward',
  },
  {
    id: 'mh-2',
    d: 'M 402 128 C 335 134, 272 122, 212 129',
    stroke: '#DF95AA',
    width: 1.3,
    opacity: 0.58,
    direction: 'reverse',
  },
  {
    id: 'mh-3',
    d: 'M 406 708 C 296 716, 188 698, 78 710 C 48 713, 28 706, 14 711',
    stroke: '#E4A1B4',
    width: 1.45,
    opacity: 0.72,
    direction: 'reverse',
  },
  {
    id: 'mh-4',
    d: 'M 38 758 C 122 751, 198 765, 276 755',
    stroke: '#EFC9D5',
    width: 1.3,
    opacity: 0.75,
    direction: 'forward',
  },
]

const MOBILE_DOODLES = [
  {
    id: 'md-star-1',
    d: 'M 72 104 Q 75 115 86 118 Q 75 121 72 132 Q 69 121 58 118 Q 69 115 72 104 Z',
    stroke: '#D57893',
    width: 1.55,
    opacity: 0.85,
  },
  {
    id: 'md-heart',
    d: 'M 338 98 C 336 87, 320 88, 321 100 C 322 110, 333 116, 339 122 C 345 115, 356 108, 356 98 C 356 87, 341 87, 338 98 Z',
    stroke: '#D4718E',
    width: 1.7,
    opacity: 0.86,
  },
  {
    id: 'md-arrow-shaft',
    d: 'M 228 656 C 246 668, 266 667, 284 654',
    stroke: '#D37590',
    width: 1.6,
    opacity: 0.86,
  },
  {
    id: 'md-arrow-head',
    d: 'M 274 652 L 285 653 L 281 664',
    stroke: '#D37590',
    width: 1.6,
    opacity: 0.86,
  },
]

function renderPathGroup(paths, className) {
  return paths.map((item) => (
    <path
      key={item.id}
      className={className}
      d={item.d}
      fill="none"
      stroke={item.stroke}
      strokeWidth={item.width}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={item.opacity}
      pathLength="1"
    />
  ))
}

export function SketchPatternSvg({ isMobile }) {
  const verticalPaths = isMobile ? MOBILE_VERTICAL_PATHS : DESKTOP_VERTICAL_PATHS
  const horizontalPaths = isMobile ? MOBILE_HORIZONTAL_PATHS : DESKTOP_HORIZONTAL_PATHS
  const doodles = isMobile ? MOBILE_DOODLES : DESKTOP_DOODLES

  return (
    <svg
      className="sketch-canvas"
      viewBox={isMobile ? '0 0 420 840' : '0 0 1200 800'}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <g className="sketch-layer sketch-layer--vertical">
        {renderPathGroup(verticalPaths, 'sketch-path sketch-vertical')}
      </g>
      <g className="sketch-layer sketch-layer--horizontal">
        {renderPathGroup(horizontalPaths, 'sketch-path sketch-horizontal')}
      </g>
      <g className="sketch-layer sketch-layer--doodles">
        {renderPathGroup(doodles, 'sketch-path sketch-doodle')}
      </g>
    </svg>
  )
}
