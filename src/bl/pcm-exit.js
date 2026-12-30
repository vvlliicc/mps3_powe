// EWD 5866-1A-11H 0140-7i, printed p.132, harness side. Viewed from
// +Y with +X up, right on the connector plate is +Z. The housing pitch,
// bend radius, wire gauge and position on the car are illustrative.
export function pcmSeat([bank,row,column]){
 return [3.235-.03*row,7.558,(bank?-.53:-1.828)+.053*column]
}
export function pcmExit(index){
 const [x,y,z]=pcmSeat(index),height=7.647+.029*(3-index[1])
 return [[x,y,z],[x,7.617,z],[x-.007,height-.009,z],[x-.042,height,z],
  [3.022,height,z],[2.965,height-.02,z],[2.914,7.536,z]]
}
