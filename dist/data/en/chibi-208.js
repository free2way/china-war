// Battle of Red Cliffs / Chibi (208 AD) — English Translation Overlay
export default {
  title: "Battle of Red Cliffs",
  subtitle: "Inferno on the Yangtze · Forge of the Three Kingdoms",
  period: "Winter, 13th Year of Jian'an · 208 AD",
  era: "Ancient China · Eve of the Three Kingdoms",
  seal: "RC",
  meta: {
    heroTitle: ["Battle of", "Red Cliffs"],
    eyebrow: ["3D BATTLE SANDTABLE", "208 AD · MIDDLE YANGTZE"],
    deck: "Outnumbered four to one, 50,000 Sun–Liu allies rode a winter southeast gale to slam ten blazing fire ships into Cao Cao's chained armada at Wulin—forging the Three Kingdoms era.",
    facts: [
      ["DATE", "Winter 208 AD"],
      ["THEATER", "Red Cliffs · Wulin · Huarong"],
      ["FORCES", "~50k vs. ~220–240k"]
    ],
    quote: '"Cao Cao has chained his warships bow to stern—they can be burned and routed in a single blaze!"',
    quoteAuthor: "Huang Gai & Zhou Yu · Records of the Three Kingdoms",
    quoteMark: "火",
    quoteDesc: "Red Cliffs united diplomacy, geography, and tactical audacity: Sun Quan's river navy and Liu Bei's veterans struck Cao Cao's epidemic-ridden northern army right where its chained fleet could not maneuver."
  },
  mapConfig: {
    scaleNote: "Middle Yangtze (Jiangling – Wulin/Chibi – Xiakou – Chaisang) · Schematic",
    filterSides: { all: "All Forces", red: "Sun–Liu Coalition", blue: "Cao Cao's Host" },
    legends: [
      "Sun–Liu Junction, Fire Attack & Pursuit",
      "Cao Cao Southward March & Huarong Retreat",
      "Yangtze River · Han River · Yunmeng Marshes"
    ]
  },
  regionLabels: {
    "荆北 · 汉沔": "North Jing · Han Basin",
    "云梦泽": "Yunmeng Marshes",
    "江南 · 江夏": "South Bank · Jiangxia",
    "江东 · 豫章": "Jiangdong · Yuzhang"
  },
  riverLabels: {
    "大江（长江）": "Yangtze River",
    "大江": "Yangtze River",
    "汉水（沔水）": "Han River",
    "洞庭水泽": "Dongting Waters"
  },
  locations: {
    "襄阳": { name: "Xiangyang", sub: "Jing Province capital surrendered to Cao Cao by Liu Cong" },
    "当阳 · 长坂": { name: "Changban", sub: "Slope where Zhang Fei held the bridge against Cao's 5,000 cavalry" },
    "江陵": { name: "Jiangling", sub: "Nanjun naval arsenal captured by Cao Cao; contested after the battle" },
    "华容道": { name: "Huarong Trail", sub: "Muddy Yunmeng marsh road through which Cao Cao escaped" },
    "乌林": { name: "Wulin", sub: "Cao Cao's north-bank chained naval camp incinerated by Huang Gai" },
    "赤壁": { name: "Red Cliffs (Chibi)", sub: "South-bank bluffs held by Zhou Yu and Liu Bei's allied fleet" },
    "夏口": { name: "Xiakou", sub: "Han–Yangtze confluence where Liu Bei regrouped with Liu Qi" },
    "樊口": { name: "Fankou", sub: "Forward anchorage where Zhou Yu's 30,000 fleet joined Liu Bei" },
    "柴桑": { name: "Chaisang", sub: "Sun Quan's headquarters where the Sun–Liu alliance was sealed" },
    "巴丘": { name: "Baqiu", sub: "Dongting waterway gateway to the four southern commanderies" }
  },
  phases: [
    {
      short: "Alliance",
      tag: "Sun–Liu Pact",
      name: "Flight from Changban · Alliance at Chaisang",
      date: "Sep – Oct 208 AD",
      intent: "When Liu Cong surrendered Xiangyang, Cao Cao led 5,000 elite Tiger-Leopard Cavalry 300 li in a day and night to overtake Liu Bei at Dangyang's Changban Slope. Zhang Fei held the bridge with twenty riders while Zhao Yun rescued young Liu Shan; Liu Bei reached Hanjin and Xiakou as Cao seized Jiangling's fleet. Lu Su rushed to meet Liu Bei, Zhuge Liang journeyed to Chaisang, and Zhou Yu exposed Cao's hidden weaknesses—prompting Sun Quan to slice his desk with his sword in resolve!",
      goal: "Preserve Liu Bei's core force at Xiakou and forge a united Sun–Liu coalition against Cao Cao",
      result: "Sun Quan dispatched Zhou Yu and Cheng Pu with 30,000 crack Marines to unite with Liu Bei's 20,000 troops at Fankou",
      markers: [
        { label: "Stand at Changban Bridge", desc: "Overtaken by Cao's 5,000 elite horsemen, Zhang Fei barred the bridge while Liu Bei escaped via Hanjin to Xiakou." },
        { label: "Sun Quan Slices His Desk at Chaisang", desc: "Persuaded by Lu Su, Zhuge Liang, and Zhou Yu, Sun Quan rejected surrender and dispatched 30,000 naval veterans." }
      ],
      detail: [
        ["Sep", "Pursuit at Changban", "Burdened by 100,000 refugees, Liu Bei was overtaken at Changban; Zhang Fei and Zhao Yun covered his escape to Guan Yu's boats on the Han."],
        ["Sep", "Cao Cao Threatens Jiangdong", "Seizing Jiangling's ships, Cao Cao wrote Sun Quan boasting of 800,000 marines coming to 'hunt together in Wu.'"],
        ["Oct", "Lu Su & Zhuge Liang Forge Pact", "Lu Su met Liu Bei at Dangyang; Zhuge Liang sailed to Chaisang to show Sun Quan why Cao's exhausted northern troops could be beaten."],
        ["Oct", "Zhou Yu's Assessment", "Zhou Yu proved Cao had at most ~160k northern troops plus 70–80k distrustful Jingzhou conscripts plagued by sickness; Sun Quan committed 30,000 elite troops."]
      ],
      formations: {
        "wu-zhouyu": { label: "Zhou Yu · Cheng Pu Fleet", sub: "30k Wu Marines Sailing West" },
        "shu-liubei": { label: "Liu Bei · Guan Yu", sub: "Regrouped at Xiakou (~20k)" },
        "shu-rear": { label: "Zhang Fei · Zhao Yun", sub: "Changban Rearguard · At Fankou" },
        "wu-sunquan": { label: "Sun Quan · Lu Su (Chaisang)", sub: "Alliance Sealed · Rear Reserve" },
        "wei-caocao": { label: "Cao Cao Main Host", sub: "Seized Jiangling (~220k Total)" },
        "wei-fleet": { label: "Cai Mao · Jingzhou Fleet", sub: "Absorbed River Armada" },
        "wei-north": { label: "Cao Ren · Wen Pin", sub: "Securing Xiangyang & Han Flank" }
      }
    },
    {
      short: "Chained Fleet",
      tag: "River Standoff",
      name: "Opening Clash · Epidemic & Chained Ships",
      date: "Oct – Nov 208 AD",
      intent: "Combining 50,000 troops at Fankou, Zhou Yu and Liu Bei sailed upstream and met Cao Cao's vanguard at Red Cliffs (Chibi). Already weakened by epidemic disease and unaccustomed to river combat, Cao's northern soldiers lost the opening clash and withdrew to Wulin on the north bank, facing the allies across the Yangtze. To stop seasickness from rocking waves, Cao Cao chained his warships bow-to-stern with planks laid across—creating an immobile floating camp.",
      goal: "Blunt Cao Cao's downstream advance and uncover a decisive vulnerability in his vast fleet",
      result: "Cao Cao pulled back to Wulin and chained his warships together—handing Huang Gai and Zhou Yu the perfect target for fire",
      markers: [
        { label: "Opening Skirmish at Red Cliffs", desc: "Ridden with sickness, Cao Cao's vanguard was repulsed and pulled back to Wulin on the north bank." },
        { label: "Warships Chained at Wulin", desc: "Cao Cao linked his vessels bow-to-stern to steady the decks; Huang Gai saw they could be burned in one stroke." }
      ],
      detail: [
        ["Late Oct", "Junction at Fankou", "Zhou Yu's 30,000 Marines united with Liu Bei at Fankou and rowed west to meet Cao Cao head-on."],
        ["Nov", "Clash at Red Cliffs", "Meeting at Chibi, Cao Cao's disease-stricken troops suffered a sharp setback and withdrew to the northern shore at Wulin."],
        ["Nov", "Iron Chains Across the Decks", "To spare northern footmen from violent river sickness, Cao lashed his ships together into massive floating blocks."],
        ["Nov", "Huang Gai Proposes Fire", "Veteran general Huang Gai advised Zhou Yu: 'Their ships are linked bow to stern—we can burn them out!' He sent a feigned surrender letter."]
      ],
      formations: {
        "wu-zhouyu": { label: "Zhou Yu · Cheng Pu HQ", sub: "Camped at Red Cliffs · Plotting Fire" },
        "wu-huanggai": { label: "Huang Gai Fire Squadron", sub: "Loading Dry Reeds & Oil · Ruse Sent" },
        "shu-liubei": { label: "Liu Bei · Guan & Zhang", sub: "Allied Wing Ready on South Bank" },
        "wu-lusu": { label: "Lu Su · Zhuge Liang", sub: "Coordinating Coalition Plans" },
        "wei-caocao": { label: "Cao Cao Wulin Camp", sub: "North Bank · Epidemic Spreading" },
        "wei-fleet": { label: "Cao's Chained Armada", sub: "Linked Bow-to-Stern · Immobile" },
        "wei-jiangling": { label: "Cao Ren · Jiangling Base", sub: "Guarding Rear Granaries" }
      }
    },
    {
      short: "Fire Attack",
      tag: "Wulin Inferno",
      name: "Southeast Gale · Fire Ships Burn Wulin",
      date: "Nov – Dec 208 AD",
      intent: "Deceived by Huang Gai's promised defection, Cao Cao's soldiers crowded the decks watching for his arrival. As a fierce winter southeast wind rose at night, Huang Gai led ten warships packed with dry reeds, fish oil, and curtains, hoisting full sail mid-river! Two li from Cao's fleet, all ten ships were torched at once—shooting like flaming arrows into the chained armada! Unable to uncouple, the entire fleet erupted as wind drove the inferno onto Cao's Wulin land camps while Zhou Yu and Liu Bei stormed across!",
      goal: "Ride the southeast gale under cover of feigned surrender to incinerate Cao Cao's chained navy",
      result: "Cao Cao's fleet and Wulin shore camps burned to ashes; thousands drowned or perished in flames as the northern host collapsed",
      markers: [
        { label: "Ten Fire Ships Slam Chained Fleet", desc: "Ignited two li out before a roaring southeast gale, Huang Gai's oil-laden ships turned Cao's chained fleet into a sea of fire." },
        { label: "Allied Cross-River Storm", desc: "Behind towering flames, Zhou Yu and Liu Bei led shock forces across the Yangtze to overrun Wulin's burning camps." }
      ],
      detail: [
        ["Prep", "Oil, Reeds & Feigned Defection", "Huang Gai packed ten assault ships with oil-soaked reeds beneath banners and wrote Cao Cao promising to defect with supplies."],
        ["Midnight", "Southeast Wind Rises", "Catching a strong southeast gale, Huang Gai hoisted sails mid-stream while unsuspecting Cao soldiers pointed and cheered his 'surrender.'"],
        ["Two Li Out", "Arrows of Flame", "Simultaneously ignited two li away, the ten blazing ships hurtled into the chained vessels, spreading fire instantly to shore camps."],
        ["General Assault", "Drums Across the Yangtze", "Though wounded in battle, Huang Gai's strike opened the way for Zhou Yu and Liu Bei to storm ashore and rout the northern host."]
      ],
      formations: {
        "wu-huanggai": { label: "Huang Gai · 10 Fire Ships", sub: "Ignited 2 Li Out · Fleet Ablaze" },
        "wu-zhouyu": { label: "Zhou Yu · Cheng Pu Shock", sub: "Storming Across Under War Drums" },
        "shu-liubei": { label: "Liu Bei · Allied Land Force", sub: "Landing at Wulin · Crushing Camps" },
        "wei-fleet": { label: "Burning Chained Fleet", sub: "Engulfed in Flames · Unbreakable" },
        "wei-caocao": { label: "Cao Cao Wulin HQ", sub: "Shore Camps Burning · Ordering Flight" },
        "wei-jiangling": { label: "Cao Ren · Jiangling", sub: "Bracing to Cover Retreat" }
      }
    },
    {
      short: "Huarong",
      tag: "Three Kingdoms",
      name: "Flight Through Huarong · Three Kingdoms Born",
      date: "Dec 208 – 209 AD",
      intent: "With his navy destroyed, Cao Cao burned his remaining hulls and retreated west overland through the freezing mud and reed bogs of the Huarong Trail toward Jiangling. In howling wind, exhausted footmen carried grass bundles to fill the mire so horsemen could cross, trampling thousands in the mud. Pursued to Nanjun by Zhou Yu and Liu Bei, Cao left Cao Ren at Jiangling and withdrew north—leaving Wu to capture Nanjun and Liu Bei to secure southern Jingzhou, cementing the Three Kingdoms!",
      goal: "Pursue relentlessly by land and river to seize Jingzhou's strategic hub and end northern hegemony",
      result: "Cao Cao retreated north having lost over half his host; Sun Quan and Liu Bei partitioned Jingzhou, establishing the tripartite balance",
      markers: [
        { label: "Mud & Mire of Huarong Trail", desc: "Retreating through Yunmeng marshes, Cao Cao ordered weak soldiers to lay grass over deep mud so cavalry could escape." },
        { label: "Pursuit to Jiangling · Tripartite Balance", desc: "Cao Cao fled north leaving Cao Ren behind; Sun–Liu gains laid the foundation of Wei, Shu, and Wu." }
      ],
      detail: [
        ["Dec", "Burning Remaining Hulls", "Cao Cao torched his surviving boats and plunged westward into the marshy Huarong Trail across the Yunmeng wetlands."],
        ["Huarong Mire", "Grass Over the Bog", "Cavalry crossed over grass bundles laid by freezing soldiers; emerging alive, Cao laughed that Liu Bei kindled Pursuit fires just too late."],
        ["Pursuit", "Advance to Jiangling", "Starvation and plague decimated Cao's retreating columns; leaving Cao Ren at Jiangling and Yue Jin at Xiangyang, Cao returned north."],
        ["209 AD", "Three Kingdoms Forged", "Zhou Yu captured Jiangling after a year's siege while Liu Bei secured four southern commanderies—launching the Three Kingdoms era."]
      ],
      formations: {
        "wu-zhouyu": { label: "Zhou Yu · Cheng Pu Main", sub: "Pursuing West · Besieging Jiangling" },
        "shu-liubei": { label: "Liu Bei · Main Force", sub: "Securing Southern Jingzhou" },
        "shu-guanyu": { label: "Guan Yu Detachment", sub: "Severing Northern Road to Xiangyang" },
        "wu-sunquan": { label: "Sun Quan Eastern Front", sub: "Opening Second Front at Hefei" },
        "wei-caocao": { label: "Cao Cao Retreating North", sub: "Escaped Huarong · Returning to Xu" },
        "wei-jiangling": { label: "Cao Ren · Xu Huang", sub: "Holding Jiangling Rearguard" },
        "wei-huarong": { label: "Stragglers in Huarong", sub: "Bogged in Yunmeng Marshes" }
      }
    }
  ],
  commanders: {
    redLabel: "Sun–Liu Coalition",
    redSub: "Jiangdong Naval Elite · Liu Bei & Jiangxia Forces",
    blueLabel: "Cao Cao's Southern Host",
    blueSub: "Imperial Chancellor HQ · Northern Veterans & Jingzhou Fleet",
    red: [
      { name: "Zhou Yu", role: "Grand Commander of Wu's front; championed resistance and directed the Wulin fire attack" },
      { name: "Liu Bei", role: "General of the Left; rallied Jingzhou survivors at Xiakou to fight shoulder-to-shoulder with Wu" },
      { name: "Sun Quan", role: "Lord of Jiangdong; sliced his desk at Chaisang to commit 30,000 elite Marines" },
      { name: "Lu Su", role: "Strategic envoy; architect of the Sun–Liu alliance who raced to meet Liu Bei at Dangyang" },
      { name: "Zhuge Liang", role: "Liu Bei's chief strategist; persuaded Sun Quan at Chaisang by dissecting Cao Cao's weaknesses" },
      { name: "Cheng Pu", role: "Senior Wu co-commander alongside Zhou Yu leading the river expedition" },
      { name: "Huang Gai", role: "Veteran Wu general; devised the fire-ship plan, feigned surrender, and led the ten burning ships" },
      { name: "Guan Yu / Zhang Fei / Zhao Yun", role: "Liu Bei's famed commanders at Changban, Hanjin, and the Nanjun pursuit" }
    ],
    blue: [
      { name: "Cao Cao", role: "Imperial Chancellor; unified the North and marched south with ~220,000 troops" },
      { name: "Cao Ren", role: "General Who Conquers the South; held Jiangling fiercely for a year after Cao's retreat" },
      { name: "Cai Mao / Zhang Yun", role: "Former Jingzhou admirals commanding the absorbed river fleet at Wulin" },
      { name: "Zhang Liao / Yue Jin / Xu Huang", role: "Elite Wei generals who stabilized Hefei, Xiangyang, and Nanjun after defeat" },
      { name: "Wen Pin", role: "Jingzhou general who joined the Changban pursuit and guarded northern river ports" },
      { name: "Jia Xu / Cheng Yu", role: "Senior advisors; Jia Xu had warned Cao Cao against rushing east before consolidating Jingzhou" }
    ]
  },
  orderOfBattle: {
    red: [
      ["Wu River Command", "Zhou Yu, Cheng Pu", "30,000 seasoned Jiangdong Marines and warships"],
      ["Fire-Ship Vanguard", "Huang Gai", "Ten oil-and-reed assault vessels with fast skiffs in tow"],
      ["Liu Bei Coalition Force", "Liu Bei, Zhuge Liang; Guan, Zhang, Zhao", "~20,000 troops combining Guan Yu's flotilla and Liu Qi's Jiangxia garrison"],
      ["Alliance Liaison", "Lu Su", "Maintained strategic unity between Zhou Yu and Liu Bei"],
      ["Chaisang Reserve", "Sun Quan", "Held rear reserves and opened the eastern Hefei front"]
    ],
    blue: [
      ["Chancellor's Main Army", "Cao Cao; Jia Xu, Cheng Yu", "~150,000–160,000 northern infantry and cavalry"],
      ["Tiger-Leopard Cavalry", "Cao Chun", "5,000 elite horsemen who spearheaded the Changban pursuit"],
      ["Jingzhou River Fleet", "Former Liu Biao Naval Officers", "~70,000–80,000 newly surrendered sailors of wavering loyalty"],
      ["Jiangling–Xiangyang Guard", "Cao Ren, Xu Huang, Yue Jin", "Held northern Jingzhou anchors after the retreat"]
    ]
  },
  situation: {
    eyebrow: "WINTER 208 AD · UNIFICATION OR TRIPARTITE BALANCE",
    title: "Boasting 800,000 banners on the Yangtze,<br />yet crippled by plague, waves, and chains.",
    narrative: "Fresh from conquering Northern China, Cao Cao took Jingzhou without a siege and threatened Jiangdong. Yet as Zhou Yu and Zhuge Liang saw clearly, Cao fielded ~150–160k weary northern troops plus 70–80k reluctant Jingzhou conscripts—afflicted by winter epidemics, helpless on pitching decks, and fatally bound together in iron chains.",
    forceComparison: {
      red: {
        label: "Sun–Liu Allied Frontline",
        count: "~50,000 Troops",
        width: "22%",
        desc: "30,000 elite Wu Marines under Zhou Yu plus ~20,000 veterans under Liu Bei and Liu Qi; masters of river maneuver fighting for survival."
      },
      blue: {
        label: "Cao Cao's Host (Boasted 800k)",
        count: "~220,000–240,000",
        width: "100%",
        desc: "Fourfold numerical superiority, yet northern troops suffered epidemic sickness and seasickness while newly absorbed sailors lacked loyalty."
      },
      note: "Note: Force estimates follow Zhou Yu's historical breakdown recorded in Records of the Three Kingdoms."
    },
    deployments: {
      red: {
        title: "Sun–Liu Winning Formula",
        subtitle: "Unite · Intercept · Deceive · Ignite",
        items: [
          ["Coalition Synergy", "Married Wu's unmatched river navy with Liu Bei's resilient ground veterans."],
          ["Forward Interception", "Sailed upstream from Fankou to meet Cao Cao at Chibi before he could consolidate."],
          ["Feigned Defection", "Huang Gai's surrender letter lulled Cao's camp into letting ten fire ships close within two li."],
          ["Wind-Driven Inferno", "Exploited a winter southeast gale to turn Cao's chained armada into an inescapable furnace."]
        ]
      },
      blue: {
        title: "Cao Cao's Four Fatal Flaws",
        subtitle: "Overextension · Plague · Seasickness · Chains",
        items: [
          ["Strategic Overreach", "Ignored Jia Xu's plea to consolidate Jingzhou before challenging Wu on the water."],
          ["Rampant Epidemic", "Schistosomiasis and winter fevers gutted northern combat readiness at Wulin."],
          ["Chained Warships", "Linking hulls solved wave sickness at the price of total immobility against fire."],
          ["Unreliable Levies", "Newly surrendered Jingzhou sailors broke as soon as flames engulfed the fleet."]
        ]
      }
    }
  },
  logic: {
    sectionLabel: "Strategic Logic",
    eyebrow: "FOUR PILLARS OF ASYMMETRIC RIVER WARFARE",
    title: "Defeat isolation by alliance, neutralize cavalry by water,<br />turn chains into a trap, seal history with fire.",
    steps: [
      { roman: "I", title: "Coalition Defeats Coercion", desc: "By uniting at Fankou, Liu Bei and Sun Quan denied Cao Cao a bloodless psychological walkover.", keyword: "Alliance" },
      { roman: "II", title: "Water Negates Northern Cavalry", desc: "Forcing battle onto the wide Yangtze rendered Cao Cao's famed northern horsemen irrelevant.", keyword: "Terrain" },
      { roman: "III", title: "Turn the Enemy's Fix Against Him", desc: "Cao Cao chained ships to cure seasickness; Huang Gai recognized that very fix made fire lethal.", keyword: "Insight" },
      { roman: "IV", title: "Ruse + Southeast Gale = Annihilation", desc: "Feigned surrender closed the range to two li, unleashing wind-driven fire followed by immediate amphibious pursuit.", keyword: "Firestroke" }
    ],
    decisionLoop: {
      eyebrow: "ZHOU YU · LU SU · ZHUGE LIANG CONSENSUS",
      title: "Pierce the illusion of 800,000,<br />strike where numbers become a liability.",
      items: [
        ["01", "Strip the Bluff", "Calculated Cao's true strength (~220k) and internal fractures accurately"],
        ["02", "Seize Initiative", "Met Cao upstream at Chibi rather than waiting passively at Chaisang"],
        ["03", "Weaponize Chains", "Targeted the exact mechanism holding Cao's fleet steady"],
        ["04", "Exploit to Jiangling", "Pursued straight to Nanjun to lock down the Middle Yangtze"]
      ]
    }
  },
  chronicle: {
    eyebrow: "AUTUMN 208 — 209 AD",
    title: "One night of fire on the Yangtze<br />divided China into Three Kingdoms.",
    deck: "Click any event to jump directly to its scene on the 3D sandtable.",
    events: [
      { date: "208 Jul", stage: "March South", title: "Cao Cao marches south; Liu Cong surrenders Xiangyang", desc: "Following Liu Biao's death, northern Jingzhou yields without a fight.", tag: "Invasion", phaseIndex: 0 },
      { date: "208 Sep", stage: "Changban", title: "5,000 cavalry overtake Liu Bei; Zhang Fei holds the bridge", desc: "Liu Bei escapes via Hanjin to Xiakou while Cao Cao seizes Jiangling.", tag: "Escape", phaseIndex: 0 },
      { date: "208 Oct", stage: "Chaisang Pact", title: "Zhuge Liang & Zhou Yu persuade Sun Quan to slice his desk", desc: "30,000 Wu Marines sail west to unite with Liu Bei at Fankou.", tag: "Coalition", phaseIndex: 0 },
      { date: "208 Nov", stage: "First Clash", title: "Cao Cao's plague-stricken vanguard repulsed to Wulin", desc: "Cao withdraws to the north bank opposite Allied forces at Red Cliffs.", tag: "Skirmish", phaseIndex: 1 },
      { date: "208 Nov", stage: "Chained Ships", title: "Cao chains his fleet; Huang Gai prepares fire ships & ruse", desc: "Ten assault ships are loaded with oil-soaked reeds under feigned surrender.", tag: "Fire Plan", phaseIndex: 1 },
      { date: "208 Dec", stage: "Wulin Inferno", title: "Southeast wind rises; Huang Gai torches the chained fleet", desc: "Flames engulf ships and Wulin shore camps as Zhou Yu and Liu Bei storm across.", tag: "Decisive Fire", phaseIndex: 2 },
      { date: "208 Dec", stage: "Huarong Trail", title: "Cao Cao burns remaining hulls and flees through Huarong mud", desc: "Soldiers lay grass over Yunmeng bogs as allies pursue to Jiangling.", tag: "Retreat", phaseIndex: 3 },
      { date: "209–214", stage: "Three Kingdoms", title: "Zhou Yu takes Jiangling; Liu Bei secures Jingnan & Sichuan", desc: "Tripartite equilibrium of Wei, Shu, and Wu is permanently established.", tag: "Tripartition", phaseIndex: 3, isOutcome: true }
    ]
  },
  sources: [
    { title: "Records of the Three Kingdoms · Zhou Yu & Lu Su (Vol. 54)", url: "https://zh.wikisource.org/wiki/三國志/卷54" },
    { title: "Records of the Three Kingdoms · Liu Bei & Zhuge Liang (Vol. 32/35)", url: "https://zh.wikisource.org/wiki/三國志/卷32" },
    { title: "Records of the Three Kingdoms · Huang Gai (Vol. 55)", url: "https://zh.wikisource.org/wiki/三國志/卷55" },
    { title: "Zizhi Tongjian · Han Chronicle 57 (Vol. 65)", url: "https://zh.wikisource.org/wiki/資治通鑑/卷065" }
  ]
};
