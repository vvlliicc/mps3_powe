import {ggCabinDetail} from '../mps/gg-cabin-detail.js'
import {ggLoomDetail} from '../mps/gg-loom-detail.js'
import {ggFuelOil} from '../mps/gg-fuel-oil.js'
import {bkExtra} from '../mps/bk-extra.js'
import {bk} from '../mps/bk.js'
import {gg} from '../mps/gg.js'
import {geometry} from '../mps/surfaces.js'
import {bodywork} from '../mps/bodywork.js'
import {fascia} from '../mps/lighting.js'
import {wheels} from '../mps/wheels.js'
import {coolingCircuit} from '../mps/thermal.js'
import {platform} from '../mps/platform.js'
import {powertrain} from '../mps/powertrain.js'
import {runningGear} from '../mps/running-gear.js'

for(const profile of [bk,gg]){
 const g=geometry(profile)
 bodywork(g)
 fascia(g)
 wheels(g)
 runningGear(g)
 powertrain(g)
 platform(g)
 coolingCircuit(g)
 g.accessories?.(g)
 if(g.bk)bkExtra(g)
 else{
  ggFuelOil(g)
  ggCabinDetail(g)
  ggLoomDetail(g)
 }
}
