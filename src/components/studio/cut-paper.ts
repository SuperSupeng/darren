// Each outline has the same four cubic segments. Interpolate control points
// rather than touching the photograph or distorting people's faces.
const cutouts = [
  [47,2, 79,-1,100,8,99,41, 98,81,91,96,61,98, 24,101,8,95,3,66, -3,23,8,5,47,2],
  [36,5, 60,2,96,-8,99,32, 101,64,94,93,74,96, 35,101,4,102,2,70, 0,33,10,8,36,5],
  [50,1, 75,1,87,22,87,50, 87,79,72,99,50,99, 28,99,13,79,13,50, 13,22,25,1,50,1],
];

export function projectContour(position: number) {
  const progress = Math.max(0,Math.min(cutouts.length - 1,position));
  const left = Math.floor(progress);
  const a = cutouts[left], b = cutouts[Math.ceil(progress)];
  const coords = a.map((n,i) => (n+(b[i]-n)*(progress-left)).toFixed(2));
  return 'M'+coords.slice(0,2).join(' ')+' C'+coords.slice(2).join(' ')+' Z';
}
