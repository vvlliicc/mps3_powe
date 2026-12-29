// Terminal functions translated from the non-empty rows of the BL DISI PCM table.
export const terminals={}
for(const pair of `1B Starter relay control
1D Clutch pedal signal
1H Fuel pump relay
1I A/C relay
1M Air temperature IAT
1N,2K,2AO,2AU Reference voltage Vref
1P Ground MAF
1Q Power APP
1S Neutral switch signal
1U,1AV Ground APP
1W Cruise switch ground
1Y Signal APP No. 1
1AA Pump speed relay
1AB Brake pedal signal
1AC Signal APP No. 2
1AE Fan control module
1AG Tank pressure
1AI CAN Low
1AK Airflow MAF
1AM CAN High
1AQ Cruise switch
1AR,2I,2M,2P,2AV,2AY Sensor ground
1AS Valve control CV
1AT Main relay control
1AW Alternator field control · D
1AX Alternator voltage · P
1AY Ignition signal
1AZ,1BB,1BD,1BG,1BH Ground
1BA Battery backup
1BE,1BF,2E Main relay power
2A Throttle motor (+)
2B Throttle motor (−)
2C Sensor heater A/F
2D Heater HO2S
2F HPFP valve (+)
2G HPFP valve (−)
2H Body ground
2N Boost air temperature BAT
2O,2AF Control OCV
2Q Signal HO2S
2R Fuel pressure signal
2S Signal CMP
2U Knock (+)
2V Knock (−)
2W Signal CKP
2X Shared shield
2Y Calibration resistor A/F
2Z Power A/F
2AA Boost control valve
2AB Purge valve
2AC A/F · VSIP
2AD A/F · IP+
2AE Swirl flap position
2AG Absolute pressure MAP
2AH Coolant temperature No. 1
2AJ Ground TP
2AK Throttle position No. 1
2AL Throttle position No. 2
2AM Winding EGR No. 2
2AN Winding EGR No. 4
2AP Coolant temperature No. 2
2AQ Winding EGR No. 1
2AR Winding EGR No. 3
2AS Swirl control
2AT Ignition IGT4
2AW Ignition IGT2
2AX Ignition IGT3
2AZ Injector No. 4 (−)
2BA Ignition IGT1
2BB Injector No. 1 (−)
2BC Injector No. 2 (−)
2BD Injector No. 3 (−)
2BE Injector supply No. 1
2BF Injector supply No. 2
2BG Injectors No. 1, 4 (+)
2BH Injectors No. 2, 3 (+)`.split('\n')){
 let [ids,...what]=pair.split(' ');for(let pin of ids.split(','))terminals[pin]=what.join(' ')
}
