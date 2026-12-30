// 5HB left sill to the liftgate. The centreline and bundle spacing
// approximate the trim route. They are not installation dimensions.
export function sillToGate(lane){
 const d=lane*.092
 return [
  [6.17+d,4.208,-7.662],[6.263+d,3.424,-8.269],[6.582+d,3.198,-9.517],
  [6.587+d,3.159,-13.454],[6.556+d,3.601,-16.137],[6.492+d,4.883,-17.986],
  [6.412+d,5.51,-19.259],[6.37+d,7.186,-21.147],[6.396+d,8.063,-22.77],
  [6.314+d*.44,9.845+d,-24.647],[5.76+d*.48,9.94+d,-25.694],[5.311+d,9.488,-26.615],[5.067+d,8.561,-27.309],
  // Turn inside the left gas spring before passing the upper hinge.
  [5.341+d,9.018,-28.795],[5.05+d,10.585,-29.528],[4.714+d,12.022,-29.651],
  [4.461+d,12.488,-29.791],[4.449+d,12.509,-29.956]
 ]
}
