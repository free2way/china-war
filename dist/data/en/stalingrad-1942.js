// Battle of Stalingrad (Aug 1942 – Feb 1943) — English Translation Overlay
export default {
  title: "Battle of Stalingrad",
  subtitle: "Cauldron on the Volga · Turning Point of World War II",
  period: "Aug 1942 – Feb 1943",
  era: "World War II · Eastern Front",
  seal: "SG",
  meta: {
    heroTitle: ["Battle of", "Stalingrad"],
    eyebrow: ["3D BATTLE SANDTABLE", "AUG 1942 – FEB 1943"],
    deck: "Bleeding Germany's finest divisions on the last rubble-strewn yards of the Volga before springing Operation Uranus across the frozen steppe to trap 290,000 Axis troops.",
    facts: [
      ["DATE", "Aug 1942 – Feb 1943"],
      ["THEATER", "Don Bend – Lower Volga"],
      ["CASUALTIES", "Over 1.9M Total"]
    ],
    quote: '"For us, there is no land beyond the Volga! Every ruined block and staircase is a fortress."',
    quoteAuthor: "Gen. Vasily Chuikov · 62nd Army",
    quoteMark: "围",
    quoteDesc: "Stalingrad's brilliance lay not only in Chuikov's tenacious street fighting, but in Stavka's iron discipline—withholding strategic reserves from the city to unleash them against the exposed Axis flanks."
  },
  mapConfig: {
    scaleNote: "Don River Bend to Lower Volga · Operational Schematic",
    filterSides: { all: "All Forces", red: "Soviet Red Army", blue: "Wehrmacht & Axis" },
    legends: [
      "Soviet Defense & Double Envelopment",
      "German Assault & Relief Drive",
      "Volga · Don · Myshkova Rivers"
    ]
  },
  regionLabels: {
    "顿河大弯曲部": "Great Don Bend",
    "顿伏陆桥": "Don–Volga Bridge",
    "伏尔加左岸": "Volga East Bank",
    "卡尔梅克草原": "Kalmyk Steppe"
  },
  riverLabels: {
    "伏尔加河": "Volga River",
    "顿河": "Don River",
    "奇尔河": "Chir River",
    "梅什科瓦河": "Myshkova River"
  },
  locations: {
    "塞拉菲莫维奇": { name: "Serafimovich", sub: "Southwestern Front's vital bridgehead south of the Don" },
    "克列茨卡亚": { name: "Kletskaya", sub: "Northern Soviet breakthrough sector on the Don bend" },
    "卡拉奇": { name: "Kalach-on-Don", sub: "Key Don bridge where Soviet northern & southern pincers linked up Nov 23" },
    "皮托姆尼克": { name: "Pitomnik", sub: "Primary Luftwaffe airlift airfield inside the 6th Army pocket" },
    "古姆拉克": { name: "Gumrak", sub: "Last operational German airstrip inside the cauldron" },
    "拖拉机厂": { name: "Tractor Factory", sub: "Northern industrial citadel (Tractor, Barrikady & Red October plants)" },
    "马马耶夫岗": { name: "Mamayev Kurgan", sub: "Hill 102.0 overlooking all Stalingrad and the Volga crossings" },
    "斯大林格勒市中心": { name: "Central Stalingrad", sub: "Central Station, Pavlov's House & Univermag basement where Paulus surrendered" },
    "红十月镇(东岸)": { name: "Krasnaya Sloboda", sub: "East-bank Volga artillery batteries and night ferry lifeline" },
    "红军城": { name: "Krasnoarmeysk", sub: "Southern Volga elbow; Stalingrad Front counteroffensive launchpad" },
    "梅什科瓦河": { name: "Myshkova River", sub: "High-water mark where 2nd Guards Army stopped Manstein's relief drive" },
    "科捷利尼科沃": { name: "Kotelnikovo", sub: "Staging base for Hoth's LVII Panzer Corps in Operation Winter Storm" }
  },
  phases: [
    {
      short: "Volga Stand",
      tag: "Rubble Attrition",
      name: "Stand on the Volga · Rubble Warfare",
      date: "Aug 23 – Nov 18, 1942",
      intent: "Paulus's 6th Army reached the Volga north of Stalingrad as Luftflotte 4 turned the city into rubble. Chuikov's 62nd Army clung to the west bank, 'hugging' German lines within grenade range to neutralize dive-bombers; Rodimtsev's 13th Guards Rifle Division night-crossed under fire to retake Mamayev Kurgan. Meanwhile, Zhukov and Vasilevsky secretly massed 1.1 million troops opposite the overstretched Romanian flanks.",
      goal: "Hold the west-bank bridgeheads and pin Germany's 6th Army inside the urban ruins",
      result: "62nd Army held the final yards of riverbank; German reserves were bled dry while weak flanks lay exposed",
      markers: [
        { label: "Bloodbath on Mamayev Kurgan", desc: "Hill 102.0 changed hands repeatedly in bayonet combat after 13th Guards stormed ashore." },
        { label: "Factory District & Pavlov's House", desc: "Chuikov's storm groups turned shattered factories and apartments into deadly attrition fortresses." }
      ],
      detail: [
        ["Aug 23", "Luftwaffe Firestorm", "16th Panzer Division hit the Volga north of the city as 2,000 Luftwaffe sorties reduced Stalingrad to jagged rubble that choked German armor."],
        ["Sep 14", "13th Guards Night Crossing", "With Germans yards from the Central Ferry, Rodimtsev's 13th Guards crossed under fire and stormed Mamayev Kurgan at 70% casualties."],
        ["Oct", "Factory Meatgrinder", "Paulus hurled five divisions at the Tractor, Barrikady, and Red October plants; Sgt. Pavlov's platoon held a fortified apartment for 58 days."],
        ["Oct–Nov", "Preparing Uranus", "While Paulus spent his last combat engineers on the riverbank, Stavka quietly massed 1.1M men and ~900 tanks on the Don and southern steppe."]
      ],
      formations: {
        "sov-62": { label: "62nd Army · Chuikov", sub: "Hugging German Lines on Volga" },
        "sov-13g": { label: "13th Guards Div · Rodimtsev", sub: "Holding Mamayev Kurgan" },
        "sov-east": { label: "East-Bank Artillery & Ferries", sub: "Cross-Volga Fire & Supply" },
        "sov-sw": { label: "SW Front · Vatutin", sub: "Massing Tank Armies on Don" },
        "sov-don": { label: "Don Front · Rokossovsky", sub: "Pinning Attacks from North" },
        "sov-stf": { label: "Stalingrad Front · Yeremenko", sub: "Secretly Massing South Wing" },
        "ger-6": { label: "6th Army · Paulus", sub: "20+ Divs Bogged in Rubble" },
        "ger-4pz": { label: "4th Panzer Army · Hoth", sub: "Southern Thrust to Volga" },
        "axis-rom3": { label: "Romanian 3rd Army", sub: "Overextended Don Flank" },
        "axis-rom4": { label: "Romanian 4th Army", sub: "Exposed Southern Steppe" }
      }
    },
    {
      short: "Uranus",
      tag: "Double Pincer",
      name: "Operation Uranus · Linkup at Kalach",
      date: "Nov 19 – Nov 23, 1942",
      intent: "In a November 19 blizzard, 3,500 Soviet guns roared as Vatutin's Southwestern Front smashed Romanian 3rd Army from Serafimovich and Kletskaya; on November 20 Yeremenko's Stalingrad Front broke Romanian 4th Army in the south. Racing across snowbound steppe, Soviet 26th Tank Corps captured the intact Kalach Don bridge by night ruse, linking up with southern mechanized corps on November 23!",
      goal: "Bypass German urban strength, shatter Axis allied flanks, and sever 6th Army's lifelines at Kalach",
      result: "Encirclement sealed in five days—290,000 Axis troops of 22 divisions trapped in the Stalingrad Kessel",
      markers: [
        { label: "Northern Steppe Breakthrough", desc: "5th Tank Army and 21st Army tore open Romanian 3rd Army's front in blinding snow." },
        { label: "Kalach Bridge & Pincer Linkup", desc: "Northern and southern Soviet tank corps met at Kalach–Sovetsky on Nov 23, sealing 290,000 Axis troops inside." }
      ],
      detail: [
        ["Nov 19", "Thunder in the Snow", "At 07:30, Southwestern Front's barrage shattered Romanian 3rd Army; 5th Tank Army brushed aside German XLVIII Panzer Corps."],
        ["Nov 20", "Southern Jaw Lunges", "Stalingrad Front attacked south of Krasnoarmeysk; Volsky's 4th Mechanized Corps pierced Romanian 4th Army and wheeled northwest."],
        ["Nov 22 Night", "Coup de Main at Kalach", "Driving with headlights blazing to pose as a German column, Lt. Col. Filippov's detachment seized the vital Kalach bridge intact."],
        ["Nov 23", "Linkup at Sovetsky", "At 16:00, green flares lit the sky as 4th Tank Corps and 4th Mechanized Corps embraced near Kalach, locking 6th Army in the cauldron."]
      ],
      formations: {
        "sov-sw": { label: "SW Front · 5th Tank Army", sub: "Don Breakthrough · Seized Kalach" },
        "sov-don": { label: "Don Front · Rokossovsky", sub: "Compressing Northern Rim" },
        "sov-stf": { label: "Stalingrad Front · 4th Mech", sub: "Southern Jaw · Sovetsky Linkup" },
        "sov-62": { label: "62nd Army · Chuikov", sub: "Pinning 6th Army from East" },
        "ger-6": { label: "6th Army · Paulus", sub: "290,000 Trapped in Kessel" },
        "axis-rom3": { label: "Romanian 3rd Remnants", sub: "Shattered on the Don" },
        "axis-rom4": { label: "Romanian 4th & Hoth HQ", sub: "Retreating to Kotelnikovo" }
      }
    },
    {
      short: "Winter Storm",
      tag: "Relief Crushed",
      name: "Stand on the Myshkova · Foiling Winter Storm",
      date: "Dec 12 – Dec 30, 1942",
      intent: "Hitler ordered Paulus to hold 'Fortress Stalingrad' on Göring's hollow promise of 500 tons/day airlift. Manstein launched Operation Winter Storm from Kotelnikovo with Hoth's LVII Panzer Corps, fighting to the Myshkova River just 48 km from the pocket. Stavka rushed Malinovsky's 2nd Guards Army south to halt Hoth cold while launching Operation Little Saturn against Italian 8th Army and raiding Tatsinskaya airfield.",
      goal: "Block Manstein's relief corridor while smashing Axis rear airfields on the Middle Don",
      result: "Winter Storm defeated and pushed back 200 km; Luftwaffe airlift crippled; 6th Army's fate sealed",
      markers: [
        { label: "Stand on the Myshkova", desc: "Malinovsky's 2nd Guards Army forced-marched through frost to stop LVII Panzer Corps 48 km short of the pocket." },
        { label: "Pitomnik Airlift Collapse", desc: "Flak, fighters, and -30°C blizzards slashed deliveries under 100 tons/day while nearly 500 transport aircraft perished." }
      ],
      detail: [
        ["Dec 12", "Winter Storm Launches", "Hoth's LVII Panzer Corps surged north from Kotelnikovo across the Aksay, reaching the Myshkova within sight of flares from the pocket."],
        ["Dec 16", "Operation Little Saturn", "Southwestern Front crushed Italian 8th Army on the Middle Don; Badanov's 24th Tank Corps raided Tatsinskaya airfield 240 km deep."],
        ["Dec 19–23", "No Breakout Order", "Hitler forbade abandoning Stalingrad; short of fuel, Paulus stayed put while 2nd Guards Army battered 6th Panzer Division on the Myshkova."],
        ["Dec 24–30", "Counterstroke Takes Kotelnikovo", "Soviet counterattacks recaptured Kotelnikovo and drove Army Group Don over 200 km west, ending all hope of relief."]
      ],
      formations: {
        "sov-2g": { label: "2nd Guards Army · Malinovsky", sub: "Halted & Routed Hoth at Myshkova" },
        "sov-stf": { label: "51st Army · Trufanov", sub: "Flanking Drive on Kotelnikovo" },
        "sov-sw": { label: "SW Front · Little Saturn", sub: "Smashed Italian 8th · Airfield Raid" },
        "sov-don": { label: "Don Front · Rokossovsky", sub: "Tightening Inner Siege Ring" },
        "sov-62": { label: "62nd Army · Chuikov", sub: "Counterattacking Mamayev Kurgan" },
        "ger-hoth": { label: "LVII Panzer · Manstein Relief", sub: "Stopped at Myshkova · Retreating" },
        "ger-6": { label: "6th Army · Paulus", sub: "Forbidden to Break Out · Starving" },
        "ger-luft": { label: "Luftflotte 4 Airlift", sub: "Pitomnik Airbridge Failing" }
      }
    },
    {
      short: "Op. Ring",
      tag: "Final Liquidation",
      name: "Operation Ring · Collapse of 6th Army",
      date: "Jan 10 – Feb 2, 1943",
      intent: "After Paulus rejected surrender terms on January 8, Rokossovsky's Don Front opened Operation Ring with 7,000 guns on January 10, driving east to overrun Pitomnik and Gumrak airfields. On January 26, advancing Soviet tanks linked up with Chuikov's 62nd Army atop Mamayev Kurgan, slicing the pocket in two. Promoted to Field Marshal on January 30, Paulus surrendered in the Univermag basement the next morning; Northern Pocket capitulated February 2.",
      goal: "Compress and split the starving cauldron from west to east to eliminate 6th Army",
      result: "22 Axis divisions destroyed; Field Marshal Paulus, 24 generals, and 91,000 survivors captured—turning the tide of WWII",
      markers: [
        { label: "Fall of Pitomnik & Gumrak", desc: "Capture of the last two airstrips severed 6th Army's final link to the outside world." },
        { label: "Paulus Surrenders at Univermag", desc: "Field Marshal Paulus surrendered Jan 31; final shots echoed out Feb 2 as 91,000 Axis troops entered captivity." }
      ],
      detail: [
        ["Jan 10", "7,000 Guns Open Ring", "Concentrating 200 guns per kilometer, Rokossovsky's seven armies hammered the western face of the frozen pocket."],
        ["Jan 16–22", "Last Airfields Overrun", "Pitomnik fell Jan 16 and Gumrak Jan 22; the final aircraft lifted off leaving over 100,000 freezing men without supply."],
        ["Jan 26", "Linkup on Mamayev Kurgan", "21st Army linked up with Chuikov's heroic 62nd Army on Hill 102.0, splitting German remnants into northern and southern pockets."],
        ["Jan 31–Feb 2", "A Field Marshal Capitulates", "Defying Hitler's hint of suicide upon promotion, Paulus surrendered Jan 31; Strecker's northern pocket laid down arms Feb 2."]
      ],
      formations: {
        "sov-don": { label: "Don Front · Rokossovsky", sub: "Crushing Drive · Seized Airfields" },
        "sov-62": { label: "62nd Army · Chuikov", sub: "Mamayev Linkup · Pocket Split" },
        "sov-64": { label: "64th Army · Shumilov", sub: "Captured Paulus at Univermag" },
        "sov-east": { label: "Volga Ice Road Logistics", sub: "Full Winter Supply Flow" },
        "ger-6": { label: "Paulus · Southern Pocket", sub: "Surrendered Jan 31 at Univermag" },
        "ger-north": { label: "XI Corps · Northern Pocket", sub: "Surrendered Feb 2 at Factories" }
      }
    }
  ],
  commanders: {
    redLabel: "Soviet Red Army",
    redSub: "Stavka Representatives · Three Fronts & 62nd Army",
    blueLabel: "Wehrmacht & Axis Allies",
    blueSub: "Army Group B / Don · German 6th Army",
    red: [
      { name: "Georgy Zhukov", role: "Deputy Supreme Commander; co-architected Operation Uranus double envelopment" },
      { name: "Aleksandr Vasilevsky", role: "Chief of General Staff; synchronized three Soviet Fronts in encirclement & defense" },
      { name: "Vasily Chuikov", role: "62nd Army commander; held the Volga rubble with close-hugging storm-group tactics" },
      { name: "Konstantin Rokossovsky", role: "Don Front commander; tightened the northern noose and led final Operation Ring" },
      { name: "Nikolai Vatutin", role: "Southwestern Front commander; spearheaded the northern armored smash to Kalach" },
      { name: "Andrey Yeremenko", role: "Stalingrad Front commander; directed urban defense and southern pincer jaw" },
      { name: "Rodion Malinovsky", role: "2nd Guards Army commander; halted Manstein's relief offensive on the Myshkova" },
      { name: "Aleksandr Rodimtsev", role: "13th Guards Rifle Div commander; night-crossed the Volga to save Mamayev Kurgan" }
    ],
    blue: [
      { name: "Friedrich Paulus", role: "6th Army commander (Field Marshal Jan 30); trapped in the city and surrendered Jan 31" },
      { name: "Erich von Manstein", role: "Army Group Don commander; mounted Operation Winter Storm relief attempt" },
      { name: "Hermann Hoth", role: "4th Panzer Army commander; led LVII Panzer Corps toward the Myshkova River" },
      { name: "Maximilian von Weichs", role: "Army Group B commander; forced to hold vast Don flanks with under-equipped allies" },
      { name: "Wolfram von Richthofen", role: "Luftflotte 4 commander; bombed Stalingrad in August and ran the doomed airlift" },
      { name: "Walther von Seydlitz", role: "LI Corps commander; urged immediate breakout in November, overruled by Hitler" },
      { name: "Petre Dumitrescu", role: "Romanian 3rd Army commander; overrun on the Don bend lacking heavy anti-tank guns" },
      { name: "Constantin Constantinescu", role: "Romanian 4th Army commander; pierced south of Stalingrad by Soviet mechanized corps" }
    ]
  },
  orderOfBattle: {
    red: [
      ["Stavka Coordination", "Zhukov, Vasilevsky", "Planned and synchronized Uranus, Little Saturn, and Ring"],
      ["62nd Army (City)", "Chuikov; 13th Guards Div, etc.", "Pinned German 6th Army on the narrow west bank of the Volga"],
      ["Southwestern Front", "Vatutin; 5th Tank & 21st Armies", "Smashed Romanian 3rd Army and seized Kalach bridge"],
      ["Don Front", "Rokossovsky; 24th, 65th, 66th Armies", "Sealed northern rim and executed final Operation Ring"],
      ["Stalingrad Front", "Yeremenko; 51st, 57th, 64th Armies", "Broke Romanian 4th Army from the south to close the Kessel"],
      ["2nd Guards Army", "Malinovsky", "Defeated Manstein's LVII Panzer Corps along the Myshkova River"]
    ],
    blue: [
      ["German 6th Army", "Paulus; VIII, XI, XIV Pz, LI Corps", "20+ divisions bled in street combat, encircled and destroyed"],
      ["4th Panzer Army", "Hoth; XLVIII & LVII Panzer Corps", "Supported city assault and led Operation Winter Storm relief"],
      ["Army Group Don", "Manstein", "Directed relief bid and mobile defense saving German southern wing"],
      ["Luftflotte 4", "Richthofen", "Lost ~500 transport aircraft attempting to supply the pocket"],
      ["Romanian 3rd Army", "Dumitrescu", "Held 170 km northern Don flank without adequate armor defense"],
      ["Romanian 4th Army", "Constantinescu", "Guarded open Kalmyk steppe flank south of Stalingrad"]
    ]
  },
  situation: {
    eyebrow: "SUMMER–AUTUMN 1942 · FATAL OVEREXTENSION OF CASE BLUE",
    title: "An urban magnet draining elite divisions,<br />two naked flanks stretched across the steppe.",
    narrative: "Splitting Case Blue between the Caucasus oilfields and Stalingrad, Hitler funneled Germany's strongest infantry and panzer formations into brutal close-quarters rubble combat along the Volga—leaving hundreds of kilometers of exposed Don and steppe flanks to lightly armed Romanian, Italian, and Hungarian armies.",
    forceComparison: {
      red: {
        label: "Soviet Three-Front Counteroffensive",
        count: "~1,100,000 · 894 Tanks",
        width: "100%",
        desc: "Fed minimal reinforcements into Stalingrad while secretly concentrating newly formed tank/mechanized corps and 13,500 guns on the flanks."
      },
      blue: {
        label: "Axis Theater Forces (Encircled ~290k)",
        count: "~1,010,000 Total",
        width: "92%",
        desc: "Near parity overall, yet German combat power was locked inside ruined city blocks while allied flank armies lacked anti-tank depth."
      },
      note: "Note: Force figures reflect November 1942 eve-of-Uranus strengths from Soviet and German archival studies."
    },
    deployments: {
      red: {
        title: "Soviet Operational Design",
        subtitle: "Anvil in Rubble · Twin Hammers · Outer Shield",
        items: [
          ["Close-Hugging Defense", "62nd Army stayed within 30–50m of German positions to neutralize Luftwaffe bombing."],
          ["Don Bridgeheads Kept", "Retained south-bank footholds at Serafimovich and Kletskaya for an instant armored launch."],
          ["Deep Flank Strikes", "Struck 100 km outside the city against Romanian sectors, racing straight for Kalach."],
          ["Dual-Ring Siege", "Locked Paulus inside while 2nd Guards Army and Little Saturn drove relief forces far west."]
        ]
      },
      blue: {
        title: "German Vulnerabilities",
        subtitle: "Urban Attrition · Fragile Flanks · Stand-Fast Dogma",
        items: [
          ["Mobility Sacrificed", "Panzer divisions bogged down in rubble streets, forfeiting operational maneuver."],
          ["Exposed Allied Flanks", "Romanian divisions relied on obsolete 37mm guns against massed T-34 tank corps."],
          ["Airlift Illusion", "Misled by Demyansk, Göring promised 500 tons/day in brutal Russian winter blizzards."],
          ["Rigid Stand-Fast Order", "Hitler forbade an early breakout, paralyzing Paulus while the ring hardened into steel."]
        ]
      }
    }
  },
  logic: {
    sectionLabel: "Strategic Logic",
    eyebrow: "FOUR STEPS OF CLASSIC DOUBLE ENVELOPMENT",
    title: "Fix the main body on the anvil,<br />shatter both flanks with the hammer.",
    steps: [
      { roman: "I", title: "Urban Magnet · Drain Reserves", desc: "Chuikov held the Volga bank with minimal troops for three months, drawing every German reserve into street attrition.", keyword: "Fixation" },
      { roman: "II", title: "Strike Weakness · Shatter Flanks", desc: "Zhukov refused to spend reserves inside the city, hurling 1.1M fresh troops at vulnerable Romanian 3rd and 4th Armies.", keyword: "Asymmetry" },
      { roman: "III", title: "Sever theJugular · Seize Kalach", desc: "Soviet tank corps bypassed local strongpoints to capture the Kalach bridge, cutting 6th Army's arteries in five days.", keyword: "Envelopment" },
      { roman: "IV", title: "Block Relief & Starve the Airbridge", desc: "Stopped Manstein at the Myshkova while Little Saturn overran Luftwaffe airfields, collapsing the pocket from within.", keyword: "Isolation" }
    ],
    decisionLoop: {
      eyebrow: "STAVKA COMMAND PRINCIPLES",
      title: "Strategic restraint and operational surprise<br />forged history's decisive encirclement.",
      items: [
        ["01", "Iron Restraint", "Withheld strategic tank reserves even when 62nd Army stood yards from the Volga"],
        ["02", "Weather Masking", "Launched Uranus in snow and fog that grounded Richthofen's Luftwaffe"],
        ["03", "Agile Redirection", "Shifted 2nd Guards Army south to block Hoth while striking west in Little Saturn"],
        ["04", "Choke the Airfields", "Targeted Tatsinskaya, Pitomnik, and Gumrak to kill the airlift lifeline"]
      ]
    }
  },
  chronicle: {
    eyebrow: "AUGUST 1942 — FEBRUARY 1943",
    title: "Two hundred days and nights<br />that turned the Second World War.",
    deck: "Click any milestone to jump directly to that tactical scene on the sandtable.",
    events: [
      { date: "1942.07.28", stage: "Order No. 227", title: "Stalin issues 'Not One Step Back!' directive", desc: "As German forces enter the Don bend, Red Army prepares a do-or-die stand on the Volga.", tag: "Mobilization", phaseIndex: 0 },
      { date: "1942.08.23", stage: "At the Gates", title: "16th Panzer hits the Volga; Luftwaffe firestorms city", desc: "62nd Army turns shattered concrete ruins into room-by-room defensive bastions.", tag: "Urban Clash", phaseIndex: 0 },
      { date: "1942.09.14", stage: "Crisis Crossing", title: "13th Guards Division storms ashore to save Mamayev Kurgan", desc: "Rodimtsev's Guardsmen retake Hill 102.0 at the brink of collapse.", tag: "Lifeline", phaseIndex: 0 },
      { date: "1942.11.19", stage: "Op. Uranus", title: "3,500 guns roar in blizzard; SW Front smashes north flank", desc: "5th Tank Army tears through Romanian 3rd Army and races southeast.", tag: "Counterstroke", phaseIndex: 1 },
      { date: "1942.11.23", stage: "Jaws Close", title: "Kalach bridge seized; Soviet pincers link up at Sovetsky", desc: "290,000 Axis troops of 6th Army are locked inside the Stalingrad Kessel.", tag: "Encirclement", phaseIndex: 1 },
      { date: "1942.12.12", stage: "Winter Storm", title: "Manstein sends Hoth's panzers north from Kotelnikovo", desc: "LVII Panzer Corps battles within 48 km of the pocket along the Myshkova.", tag: "Relief Bid", phaseIndex: 2 },
      { date: "1942.12.24", stage: "Relief Foiled", title: "2nd Guards Army drives Hoth back; Little Saturn raids airfields", desc: "Kotelnikovo recaptured and Tatsinskaya raided, sealing 6th Army's doom.", tag: "Turning Point", phaseIndex: 2 },
      { date: "1943.01.10", stage: "Op. Ring", title: "Rokossovsky's Don Front opens final offensive", desc: "Pitomnik and Gumrak fall; 21st and 62nd Armies link up to split the pocket.", tag: "Compression", phaseIndex: 3 },
      { date: "1943.01.31", stage: "Capitulation", title: "Field Marshal Paulus surrenders in Univermag basement", desc: "Northern pocket surrenders Feb 2; 91,000 Axis survivors march into captivity.", tag: "Total Victory", phaseIndex: 3 },
      { date: "1943 → 1945", stage: "Legacy", title: "Strategic initiative shifts irreversibly to Berlin", desc: "Germany never regains strategic offensive power on the Eastern Front.", tag: "WWII Pivot", phaseIndex: 3, isOutcome: true }
    ]
  },
  sources: [
    { title: "Georgy Zhukov · Reminiscences and Reflections", url: "https://en.wikipedia.org/wiki/Battle_of_Stalingrad" },
    { title: "Vasily Chuikov · The Beginning of the Road: Stalingrad", url: "https://www.britannica.com/event/Battle-of-Stalingrad" },
    { title: "David M. Glantz · Stalingrad Trilogy (University Press of Kansas)", url: "https://www.iwm.org.uk/history/what-you-need-to-know-about-the-battle-of-stalingrad" },
    { title: "Erich von Manstein · Lost Victories", url: "https://en.wikipedia.org/wiki/Operation_Winter_Storm" }
  ]
};
