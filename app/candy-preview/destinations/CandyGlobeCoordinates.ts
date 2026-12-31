const coordinates: Record<string, [number, number]> = {"fiji":[-17.938,177.976],"tanzania":[-6.208,34.142],"wsahara":[24.231,-12.572],"canada":[56.702,-110.244],"unitedstatesofamerica":[37.237,-99.315],"kazakhstan":[48.069,66.312],"uzbekistan":[41.353,63.443],"papuanewguinea":[-6.668,144.226],"indonesia":[-6,110],"argentina":[-37.239,-64.081],"chile":[-35.757,-71.51],"demrepcongo":[-4.099,22.391],"somalia":[5.17,46.794],"kenya":[0.3,37.9],"sudan":[15.278,29.616],"chad":[15.278,18.307],"haiti":[18.944,-72.147],"dominicanrep":[18.701,-70.13],"russia":[57,95],"bahamas":[24.458,-77.923],"falklandis":[-51.7,-59.389],"norway":[64.637,12.221],"greenland":[71.867,-39.283],"frsantarcticlands":[-49.154,69.647],"timorleste":[-8.8,125.7],"southafrica":[-28.409,26.148],"lesotho":[-29.501,28.244],"mexico":[23.599,-102.25],"uruguay":[-32.387,-55.819],"brazil":[-14.074,-49.712],"bolivia":[-16.4,-63.639],"peru":[-9.248,-75.875],"colombia":[3.969,-72.486],"panama":[8.406,-81.483],"costarica":[9.706,-83.684],"nicaragua":[12.89,-85.574],"honduras":[14.488,-87.228],"elsalvador":[13.815,-88.92],"guatemala":[15.792,-90.334],"belize":[17.311,-88.699],"venezuela":[6.482,-65.426],"guyana":[4.913,-58.845],"suriname":[3.84,-56.032],"france":[46.6,2.2],"ecuador":[-1.763,-78.279],"puertorico":[18.301,-66.445],"jamaica":[18.024,-77.152],"cuba":[21.39,-77.705],"zimbabwe":[-19.004,29.322],"botswana":[-22.46,24.31],"namibia":[-23.255,17.146],"senegal":[14.495,-14.729],"mali":[17.955,-0.701],"mauritania":[21.163,-11.493],"benin":[9.236,2.285],"niger":[17.39,9.774],"nigeria":[8.928,7.832],"cameroon":[7.226,13.492],"togo":[8.495,1.119],"ghana":[7.816,-1.087],"cotedivoire":[7.5,-5.5],"guinea":[9.951,-9.658],"guineabissau":[11.885,-15.037],"liberia":[6.33,-9.71],"sierraleone":[8.561,-11.844],"burkinafaso":[12.241,-1.276],"centralafricanrep":[6.763,20.479],"congo":[-0.648,15.944],"gabon":[-0.945,11.593],"eqguinea":[1.711,10.377],"zambia":[-13.08,25.37],"malawi":[-13.175,33.668],"mozambique":[-18.319,34.697],"eswatini":[-26.5,31.5],"angola":[-11.88,18.81],"burundi":[-3.464,29.957],"israel":[31.421,34.691],"lebanon":[33.865,35.795],"madagascar":[-18.647,46.669],"palestine":[32.13,35.302],"gambia":[13.402,-16.042],"tunisia":[33.942,8.914],"algeria":[27.916,0.526],"jordan":[31.295,36.312],"unitedarabemirates":[24.282,54.988],"qatar":[25.349,51.179],"kuwait":[29.203,47.393],"iraq":[33.198,42.415],"oman":[20.798,56.977],"vanuatu":[-15.163,166.899],"cambodia":[12.866,104.999],"thailand":[13.037,101.663],"laos":[18.175,102.082],"myanmar":[18.997,95.873],"vietnam":[15.994,107.777],"northkorea":[40.338,126.804],"southkorea":[36.205,127.901],"mongolia":[46.847,105.334],"india":[21.872,79.179],"bangladesh":[23.564,89.876],"bhutan":[27.612,90.496],"nepal":[28.31,83.444],"pakistan":[30.358,70.093],"afghanistan":[33.833,65.315],"tajikistan":[38.754,71.04],"kyrgyzstan":[41.289,75.192],"turkmenistan":[39.121,58.672],"iran":[32.326,54.118],"syria":[35.027,38.574],"armenia":[39.952,45.064],"sweden":[62.275,14.786],"belarus":[53.706,27.786],"ukraine":[48.805,30.981],"poland":[51.884,19.076],"austria":[47.919,14.953],"hungary":[47.245,19.103],"moldova":[47.138,28.649],"romania":[46.036,24.212],"lithuania":[55.091,24.128],"latvia":[56.895,24.504],"estonia":[58.498,25.562],"germany":[51.431,10.432],"bulgaria":[42.739,25.139],"greece":[39.08,21.806],"turkey":[38.634,35.455],"albania":[41.248,19.968],"croatia":[44.545,15.584],"switzerland":[46.81,8.287],"luxembourg":[49.716,5.964],"belgium":[50.58,4.737],"netherlands":[52.04,5.398],"portugal":[39.511,-8.368],"spain":[39.918,-3.52],"ireland":[53.51,-7.807],"newcaledonia":[-21.415,165.687],"solomonis":[-7.887,159.096],"newzealand":[-43.704,171.176],"australia":[-24.841,133.059],"srilanka":[7.862,80.684],"china":[36.799,98.77],"taiwan":[23.975,120.989],"italy":[42.558,12.631],"denmark":[56.324,9.461],"unitedkingdom":[54.225,-1.753],"iceland":[64.988,-18.458],"azerbaijan":[40.038,47.635],"georgia":[42.298,43.602],"philippines":[15.669,120.761],"malaysia":[3.531,114.507],"brunei":[4.713,114.893],"slovenia":[46.127,14.732],"finland":[65.03,27.373],"slovakia":[48.712,19.63],"czechia":[49.758,15.538],"eritrea":[15.198,38.296],"japan":[36,138],"paraguay":[-23.114,-58.637],"yemen":[15.815,47.473],"saudiarabia":[24.265,44.553],"antarctica":[-76.654,67.374],"ncyprus":[35.309,33.451],"cyprus":[34.84,33.033],"morocco":[28.49,-9.983],"egypt":[27,30],"libya":[26.303,17.259],"ethiopia":[9.362,38.726],"djibouti":[11.855,42.412],"somaliland":[9.757,46.035],"uganda":[1.38,32.547],"rwanda":[-1.957,30.031],"bosniaandherz":[43.853,18.115],"macedonia":[41.681,21.72],"serbia":[44.137,21.013],"montenegro":[42.75,19.396],"kosovo":[42.514,20.914],"trinidadandtobago":[10.563,-61.29],"ssudan":[8.027,28.97],"turkiye":[39,35],"unitedstates":[39,-98],"singapore":[1.35,103.82],"maldives":[4.17,73.51],"mauritius":[-20.2,57.5],"seychelles":[-4.62,55.45],"hongkong":[22.32,114.17],"macau":[22.2,113.55],"malta":[35.9,14.4],"bahrain":[26,50.55],"monaco":[43.73,7.42],"vaticancity":[41.9,12.45],"andorra":[42.5,1.52],"liechtenstein":[47.15,9.55],"sanmarino":[43.94,12.46],"bosniaandherzegovina":[44.2,17.7],"northmacedonia":[41.6,21.7],"dominicanrepublic":[19,-70.5],"czechrepublic":[49.8,15.5],"antiguaandbarbuda":[17.1,-61.8],"barbados":[13.2,-59.6],"grenada":[12.1,-61.7],"saintlucia":[13.9,-61],"saintkittsandnevis":[17.3,-62.7],"saintvincentandthegrenadines":[13.25,-61.2],"dominica":[15.4,-61.4],"samoa":[-13.8,-172.1],"tonga":[-21.2,-175.2],"tuvalu":[-8.5,179.2],"kiribati":[1.87,-157.4],"palau":[7.5,134.6],"marshallislands":[7.1,171.2],"micronesia":[6.9,158.2],"nauru":[-0.52,166.93],"caboverde":[15,-23.6],"capeverde":[15,-23.6],"comoros":[-11.7,43.3],"saotomeandprincipe":[0.3,6.6],"republicofthecongo":[-0.6,15.6],"democraticrepublicofthecongo":[-3,23],"equatorialguinea":[1.5,10.4],"centralafricanrepublic":[6.6,20.9],"southsudan":[7,30],"ivorycoast":[7.5,-5.5]}
export default coordinates


// CANDY GLOBAL 100
const expansionCoordinates: Record<string,[number,number]> = {
  "morocco": [
    34.02,
    -6.84
  ],
  "tunisia": [
    36.81,
    10.18
  ],
  "algeria": [
    36.75,
    3.06
  ],
  "namibia": [
    -22.56,
    17.08
  ],
  "botswana": [
    -24.65,
    25.91
  ],
  "zimbabwe": [
    -17.83,
    31.05
  ],
  "zambia": [
    -15.42,
    28.28
  ],
  "rwanda": [
    -1.95,
    30.06
  ],
  "uganda": [
    0.35,
    32.58
  ],
  "madagascar": [
    -18.88,
    47.51
  ],
  "mozambique": [
    -25.97,
    32.57
  ],
  "ghana": [
    5.6,
    -0.19
  ],
  "senegal": [
    14.69,
    -17.45
  ],
  "ethiopia": [
    9.03,
    38.74
  ],
  "seychelles": [
    -4.62,
    55.45
  ],
  "caboverde": [
    14.93,
    -23.51
  ],
  "colombia": [
    4.71,
    -74.07
  ],
  "ecuador": [
    -0.18,
    -78.47
  ],
  "bolivia": [
    -16.5,
    -68.15
  ],
  "uruguay": [
    -34.9,
    -56.16
  ],
  "paraguay": [
    -25.26,
    -57.58
  ],
  "costarica": [
    9.93,
    -84.08
  ],
  "panama": [
    8.98,
    -79.52
  ],
  "guatemala": [
    14.63,
    -90.51
  ],
  "belize": [
    17.25,
    -88.77
  ],
  "nicaragua": [
    12.11,
    -86.24
  ],
  "elsalvador": [
    13.69,
    -89.19
  ],
  "honduras": [
    14.08,
    -87.21
  ],
  "cuba": [
    23.11,
    -82.37
  ],
  "jamaica": [
    17.97,
    -76.79
  ],
  "dominicanrepublic": [
    18.49,
    -69.93
  ],
  "bahamas": [
    25.04,
    -77.35
  ],
  "barbados": [
    13.1,
    -59.62
  ],
  "saintlucia": [
    14.01,
    -61.0
  ],
  "grenada": [
    12.05,
    -61.75
  ],
  "trinidadandtobago": [
    10.66,
    -61.51
  ],
  "fiji": [
    -18.14,
    178.44
  ],
  "samoa": [
    -13.83,
    -171.76
  ],
  "vanuatu": [
    -17.73,
    168.32
  ],
  "tonga": [
    -21.14,
    -175.2
  ],
  "palau": [
    7.5,
    134.62
  ],
  "mongolia": [
    47.92,
    106.92
  ],
  "kyrgyzstan": [
    42.87,
    74.6
  ],
  "tajikistan": [
    38.56,
    68.77
  ],
  "laos": [
    17.97,
    102.63
  ],
  "brunei": [
    4.9,
    114.94
  ],
  "timorleste": [
    -8.56,
    125.57
  ],
  "armenia": [
    40.18,
    44.51
  ],
  "albania": [
    41.33,
    19.82
  ],
  "montenegro": [
    42.44,
    19.26
  ],
  "bosniaandherzegovina": [
    43.86,
    18.41
  ],
  "northmacedonia": [
    41.99,
    21.43
  ],
  "serbia": [
    44.82,
    20.46
  ],
  "moldova": [
    47.01,
    28.86
  ],
  "malawi": [
    -13.96,
    33.79
  ],
  "benin": [
    6.5,
    2.63
  ],
  "gabon": [
    0.39,
    9.45
  ],
  "guyana": [
    6.8,
    -58.16
  ],
  "suriname": [
    5.85,
    -55.17
  ],
  "papuanewguinea": [
    -9.44,
    147.18
  ]
}

for(const [id,point] of Object.entries(expansionCoordinates)){
  if(!coordinates[id])coordinates[id]=point
}
