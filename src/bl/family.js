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
}
