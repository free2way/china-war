// Battle of Fei River (383 AD) — English Translation Overlay
export default {
  title: "Battle of Fei River",
  subtitle: "80,000 Beifu Elite Shatter Former Qin · Survival of Southern China",
  period: "8th Year of Taiyuan · 383 AD",
  era: "Ancient China · Eastern Jin & Sixteen Kingdoms",
  seal: "FR",
  meta: {
    heroTitle: ["Battle of", "Fei River"],
    eyebrow: ["3D BATTLE SANDTABLE", "383 AD · EASTERN JIN"],
    deck: "Facing a boasted million-man host, 80,000 crack Beifu soldiers crushed Qin's vanguard at Luojian, rattled Fu Jian atop Shouyang's wall, and turned a mid-river pullback into total collapse.",
    facts: [
      ["DATE", "Winter 383 AD"],
      ["THEATER", "Shouyang · Luojian · Fei River"],
      ["FORCES", "80k vs. 250k Vanguard (~870k Total)"]
    ],
    quote: '"Strike their vanguard swiftly before their million-man host can converge—shatter their spirit at the outset!"',
    quoteAuthor: "Xie An & Zhu Xu · Book of Jin / Zizhi Tongjian",
    quoteMark: "破",
    quoteDesc: "Fei River was no fluke: Former Qin's multi-ethnic conscripts lacked cohesion, while Eastern Jin's professional Beifu Army exploited the fatal instant when Qin attempted to step back."
  },
  mapConfig: {
    scaleNote: "Huai–Fei Corridor to Jiankang · Tactical Schematic",
    filterSides: { all: "All Forces", red: "Eastern Jin (Beifu)", blue: "Former Qin Host" },
    legends: [
      "Eastern Jin Raid & Counterstroke",
      "Former Qin Advance & Rout",
      "Huai · Fei · Luojian · Yangtze"
    ]
  },
  regionLabels: {
    "淮北 · 豫徐": "North of Huai",
    "淮西": "West Huai",
    "江淮走廊": "Jiang–Huai Corridor",
    "江东": "Jiangdong"
  },
  riverLabels: {
    "淮水": "Huai River",
    "颍水": "Ying River",
    "淝水": "Fei River",
    "洛涧": "Luo Stream",
    "大江（长江）": "Yangtze River"
  },
  locations: {
    "项城": { name: "Xiangcheng", sub: "Fu Jian's rear staging headquarters holding 600,000 main levies" },
    "颍口": { name: "Yingkou", sub: "Confluence where the Ying River joins the Huai" },
    "郧城": { name: "Yuncheng", sub: "Western flank city captured and held by Murong Chui's 30,000 troops" },
    "寿阳": { name: "Shouyang", sub: "Key west-bank fortress where Fu Jian gazed toward Bagong Mountain" },
    "淝水渡口": { name: "Fei River Ford", sub: "Decisive crossing where Xie Xuan's 8,000 horsemen shattered Qin" },
    "八公山": { name: "Mt. Bagong", sub: "Forested ridge whose swaying trees Fu Jian mistook for Jin soldiers" },
    "硖石": { name: "Xiashi", sub: "Huai River gorge held against siege by Jin admiral Hu Bin" },
    "洛涧": { name: "Luojian", sub: "Stream where Liu Laozhi's 5,000 Beifu elite routed Liang Cheng's 50,000" },
    "彭城": { name: "Pengcheng", sub: "Northern strategic hub recaptured by Xie Xuan after victory" },
    "广陵": { name: "Guangling", sub: "Training ground where Xie Xuan forged the elite Beifu Army" },
    "建康": { name: "Jiankang", sub: "Eastern Jin capital calmed and directed by Chancellor Xie An" }
  },
  phases: [
    {
      short: "South March",
      tag: "Million Host",
      name: "Whips Across the River · Fall of Shouyang",
      date: "Aug – Oct 383 AD",
      intent: "Ignoring Wang Meng's dying counsel, Former Qin ruler Fu Jian boasted his horsemen could dam the Yangtze with their whips, mobilizing 600,000 foot and 270,000 horse. Fu Rong's 250,000 vanguard seized Shouyang, Murong Chui took Yuncheng, and Liang Cheng barricaded Luojian with 50,000 troops to trap Jin general Hu Bin at Xiashi. In Jiankang, Chancellor Xie An calmly played weiqi while dispatching Xie Shi and Xie Xuan with 80,000 elite Beifu troops.",
      goal: "Steady morale in Jiankang, relieve Xiashi, and block Former Qin's 250,000 vanguard",
      result: "Qin captured Shouyang and blocked Luojian; Jin's 80,000 Beifu Army marched within 25 li of Luojian",
      markers: [
        { label: "Fu Rong Captures Shouyang", desc: "Former Qin's 250,000 vanguard took Shouyang and besieged Hu Bin's fleet at Xiashi." },
        { label: "Xie Xuan Leads Beifu Army", desc: "Trained from northern refugees at Guangling, 80,000 crack Beifu troops marched northwest." }
      ],
      detail: [
        ["Aug", "Mobilization of the North", "Fu Jian marched south with columns stretching a thousand li; Fu Rong led 250,000 ahead toward Yingkou."],
        ["Oct", "Shouyang Falls · Xiashi Besieged", "Fu Rong stormed Shouyang while Liang Cheng staked the Huai at Luojian with 50,000 men to starve Hu Bin at Xiashi."],
        ["Oct", "Xie An's Calm Resolve", "Amid panic in Jiankang, Xie An calmly played Go with Xie Xuan before entrusting the 80,000 Beifu Army to his command."],
        ["Late Oct", "Zhu Xu's Secret Counsel", "Sent by Fu Jian to demand Jin's surrender, former Jin governor Zhu Xu secretly urged Xie Shi to strike Qin's vanguard before the rest arrived."]
      ],
      formations: {
        "jin-main": { label: "Xie Shi · Xie Xuan Main", sub: "80k Beifu Army Advancing" },
        "jin-laozhi": { label: "Liu Laozhi Vanguard", sub: "Beifu Shock Force Ready" },
        "jin-hubin": { label: "Hu Bin Fleet", sub: "Besieged at Xiashi · Short of Grain" },
        "jin-capital": { label: "Xie An · Jiankang", sub: "Directing Grand Strategy" },
        "qin-fujian": { label: "Fu Jian Main Host", sub: "600k Levies at Xiangcheng" },
        "qin-furong": { label: "Fu Rong Vanguard", sub: "250k Holding Shouyang" },
        "qin-liang": { label: "Liang Cheng · 50k", sub: "Barricading Luojian" },
        "qin-murong": { label: "Murong Chui", sub: "30k Xianbei at Yuncheng" }
      }
    },
    {
      short: "Luojian",
      tag: "5k Crush 50k",
      name: "Night Raid at Luojian · Beifu First Blood",
      date: "Nov 383 AD",
      intent: "Halted 25 li from Liang Cheng's 50,000-man camp at Luojian while Xiashi starved, Xie Xuan acted on Zhu Xu's warning and sent vanguard commander Liu Laozhi with 5,000 elite Beifu veterans by night. Crossing Luo Stream straight into Liang Cheng's ranks while detaching cavalry to sever his retreat ford, Liu Laozhi slew Liang Cheng and nine generals, routing all 50,000 Qin troops!",
      goal: "Shatter the Luojian blockade by surprise raid, relieve Xiashi, and seize psychological momentum",
      result: "Liang Cheng slain and 15,000 Qin soldiers killed or drowned; Jin advanced directly to the east bank of the Fei River",
      markers: [
        { label: "Liu Laozhi Slays Liang Cheng", desc: "5,000 Beifu shock troops crossed Luojian at night and cut off retreat, drowning 15,000 Qin troops in the Huai." }
      ],
      detail: [
        ["Early Nov", "Intercepted Plea from Xiashi", "Hu Bin's desperate letter was intercepted; Fu Rong urged Fu Jian to hurry forward lest the outnumbered Jin army slip away."],
        ["Nov Night", "5,000 Veterans March", "Xie Xuan dispatched Liu Laozhi with 5,000 handpicked Beifu soldiers for a silent night dash on Luojian."],
        ["Dawn", "Crossing & Severing Retreat", "Storming across the stream while cutting the escape ford, Liu Laozhi killed Liang Cheng, Wang Xian, and Wang Yong."],
        ["Advance", "March to the Fei River", "Capturing vast stores and relieving Xiashi, Jin forces marched by land and water to array opposite Shouyang."]
      ],
      formations: {
        "jin-laozhi": { label: "Liu Laozhi · 5k Elite", sub: "Slew Liang Cheng · Routed 50k" },
        "jin-main": { label: "Xie Shi · Xie Xuan", sub: "Advancing to East Bank of Fei" },
        "jin-hubin": { label: "Hu Bin", sub: "Xiashi Relieved · Rejoined Fleet" },
        "qin-liang": { label: "Liang Cheng Remnants", sub: "Commander Slain · 15k Drowned" },
        "qin-furong": { label: "Fu Rong · Zhang Hao", sub: "Deploying on Fei West Bank" },
        "qin-fujian": { label: "Fu Jian · 8k Cavalry", sub: "Galloping Ahead from Xiangcheng" },
        "qin-murong": { label: "Murong Chui", sub: "Watching from Yuncheng" }
      }
    },
    {
      short: "Mt. Bagong",
      tag: "Every Bush a Foe",
      name: "Shadows on Mt. Bagong · Psychological Trap",
      date: "Nov 383 AD",
      intent: "Leaving his 600,000 main army at Xiangcheng, Fu Jian raced to Shouyang with 8,000 horsemen. Climbing Shouyang's wall after Luojian's loss, he saw Jin's disciplined ranks and mistook the wind-swept trees and grass on Mt. Bagong for endless Jin soldiers ('Every bush and tree an enemy!'). With Qin blocking the west bank, Xie Xuan challenged Fu Rong to pull back slightly for an open clash—tempting Fu Jian to strike Jin 'halfway across'!",
      goal: "Unnerve Fu Jian with disciplined array and bait Qin's unwieldy host into a perilous backward shift",
      result: "Shaken atop Shouyang, Fu Jian overruled his generals and ordered a tactical step-back to trap Jin mid-stream",
      markers: [
        { label: "Every Bush on Mt. Bagong a Soldier", desc: "Gazing from Shouyang's ramparts, Fu Jian mistook swaying woods on Mt. Bagong for elite Jin reinforcements." },
        { label: "Xie Xuan's Challenge at the Ford", desc: "Xie Xuan asked Qin to step back for battle; Fu Jian plotted to crush Jin mid-crossing with heavy cavalry." }
      ],
      detail: [
        ["Nov", "Fu Jian Rides to Shouyang", "Fearing Jin might retreat, Fu Jian left his main host at Xiangcheng and rode hard with 8,000 cavalry into Shouyang."],
        ["On the Wall", "Trees Mistaken for Troops", "Seeing Jin's gleaming standards and the rustling woods on Mt. Bagong, Fu Jian turned pale: 'What a formidable foe—who called them weak?'"],
        ["Standoff", "Deadlock at the Water's Edge", "Qin general Zhang Hao hugged the west bank so tightly that Jin forces could not cross; both armies stood deadlocked."],
        ["The Bait", "Pulling Back to Strike Mid-Stream", "Against his officers' warnings, Fu Jian agreed to pull back slightly—scheming to ride down Xie Xuan's army halfway across the Fei."]
      ],
      formations: {
        "jin-main": { label: "Xie Xuan · Xie Yan · Huan Yi", sub: "8k Shock Cavalry Poised to Cross" },
        "jin-bagong": { label: "Mt. Bagong Flank", sub: "Banners & Woods Daunting Qin" },
        "jin-shi": { label: "Xie Shi · Liu Laozhi", sub: "Main Infantry Ready on East Bank" },
        "qin-fujian": { label: "Fu Jian · Fu Rong (Shouyang)", sub: "Rattled · Plotting Mid-River Ambush" },
        "qin-front": { label: "Qin Riverfront Host", sub: "Mixed Levies Hugging West Bank" },
        "qin-zhuxu": { label: "Zhu Xu (Behind Qin Lines)", sub: "Awaiting Moment to Cry Rout" },
        "qin-murong": { label: "Murong Chui", sub: "Holding 30k Intact at Yuncheng" }
      }
    },
    {
      short: "Fei Rout",
      tag: "Wind & Cranes",
      name: "Mid-River Charge · Wind and Cry of Cranes",
      date: "Nov – Dec 383 AD",
      intent: "When Fu Rong signaled Qin's front ranks to step back, reluctant multi-ethnic conscripts mistook withdrawal for defeat! Galloping behind Qin's lines, Zhu Xu shouted 'Qin's army is beaten!' Turning retreat into stampede, Xie Xuan, Xie Yan, and Huan Yi plunged across the Fei River with 8,000 horsemen. Fu Rong's horse fell and he was slain; 250,000 Qin troops trampled one another northwards, panicking at the whistle of wind and cry of cranes!",
      goal: "Charge across the Fei the instant Qin's ranks waver, slay their vanguard commander, and trigger total collapse",
      result: "Fu Rong killed, Fu Jian wounded in flight, Qin's host annihilated, and Southern China preserved as the North splintered",
      markers: [
        { label: "8,000 Cavalry Cross · Fu Rong Slain", desc: "Zhu Xu's cry behind the lines and Xie Xuan's river charge shattered Qin's array; Fu Rong fell in the chaos." },
        { label: "Panic at Wind & Cranes", desc: "Fleeing Qin troops trampled one another for leagues, mistaking blowing wind and crying cranes for pursuing Jin banners." }
      ],
      detail: [
        ["The Signal", "Retreat Turns to Stampede", "Once ordered back, Qin's disparate levies could not be halted; Zhu Xu raced behind the array shouting 'Qin is defeated!'"],
        ["The Charge", "Death of Fu Rong", "Xie Xuan, Xie Yan, and Huan Yi surged across the Fei; trying to rally his men, Fu Rong was thrown from his horse and slain."],
        ["Total Rout", "Wind and Cry of Cranes", "Corpses choked the Fei River; starving survivors fled day and night, startled by every gust of wind and crane's call."],
        ["Aftermath", "Xie An's Broken Clog", "Reading the victory dispatch mid-game, Xie An calmly replied, 'The lads have beaten the foe'—only snapping his wooden clog over the threshold in quiet joy."]
      ],
      formations: {
        "jin-main": { label: "Xie Xuan · Xie Yan · Huan Yi", sub: "Crossed Fei · Slew Fu Rong" },
        "jin-shi": { label: "Xie Shi · Liu Laozhi", sub: "Retook Shouyang & Vast Spoils" },
        "jin-zhuxu": { label: "Zhu Xu", sub: "Triggered Panic · Rejoined Jin" },
        "jin-capital": { label: "Xie An · Jiankang", sub: "'The Lads Have Beaten the Foe'" },
        "qin-fujian": { label: "Fu Jian (Wounded)", sub: "Fleeing North with Stragglers" },
        "qin-rout": { label: "Collapsing Qin Host", sub: "Stampeding at Wind & Cranes" },
        "qin-murong": { label: "Murong Chui (30k Intact)", sub: "Escorted Fu Jian · Restored Yan" }
      }
    }
  ],
  commanders: {
    redLabel: "Eastern Jin Army",
    redSub: "Jiankang Court · Elite Beifu Command",
    blueLabel: "Former Qin Host",
    blueSub: "Imperial Field HQ · Multi-Ethnic Levies",
    red: [
      { name: "Xie An", role: "Grand Chancellor; steadied Jiankang court and entrusted command to Xie Xuan" },
      { name: "Xie Shi", role: "Commander-in-Chief; led the 80,000 land-and-river expeditionary force" },
      { name: "Xie Xuan", role: "Vanguard Commander; founder of the Beifu Army and architect of victory at Fei River" },
      { name: "Xie Yan / Huan Yi", role: "Generals who spearheaded the decisive 8,000-man crossing alongside Xie Xuan" },
      { name: "Liu Laozhi", role: "Beifu vanguard general; led 5,000 veterans to crush 50,000 Qin troops at Luojian" },
      { name: "Hu Bin", role: "Naval general; held Xiashi gorge on empty rations to pin Qin forces" },
      { name: "Zhu Xu", role: "Captured Jin loyalist; leaked Qin's weakness and shouted 'Qin is beaten!' behind their lines" }
    ],
    blue: [
      { name: "Fu Jian", role: "Heavenly King of Former Qin; launched the massive invasion against all counsel" },
      { name: "Fu Rong", role: "Duke of Yangping; led the 250,000 vanguard, ordered the fatal pullback, and died in the rout" },
      { name: "Murong Chui", role: "Xianbei prince; kept his 30,000 corps intact at Yuncheng and later founded Later Yan" },
      { name: "Yao Chang", role: "Qiang chieftain; commanded southwestern column and later rebelled to found Later Qin" },
      { name: "Liang Cheng", role: "Qin general; held Luojian with 50,000 men until slain in Liu Laozhi's night raid" },
      { name: "Zhang Hao / Wang Xian", role: "Zhang Hao repelled initial probes on the Fei; Wang Xian fell at Luojian" }
    ]
  },
  orderOfBattle: {
    red: [
      ["Court Direction", "Xie An", "Unified court factions and set an offensive Huai–Fei strategy"],
      ["Expedition HQ", "Xie Shi", "Directed main 80,000 land and naval columns"],
      ["Beifu Strike Corps", "Xie Xuan, Xie Yan, Huan Yi", "Led psychological warfare and the decisive Fei River charge"],
      ["Beifu Vanguard", "Liu Laozhi", "5,000 elite shock troops who shattered Luojian"],
      ["Xiashi Flotilla", "Hu Bin", "5,000 sailors holding the Huai River gorge"],
      ["Middle Yangtze Shield", "Huan Chong (100k in Jingzhou)", "Guarded upper river approaches against western Qin columns"]
    ],
    blue: [
      ["Imperial Main Host", "Fu Jian (at Xiangcheng)", "600,000 rear levies strung out along northern roads"],
      ["Southern Vanguard", "Fu Rong, Zhang Hao", "250,000 troops holding Shouyang and the Fei west bank"],
      ["Luojian Barrier", "Liang Cheng, Wang Xian", "50,000 troops blocking the Huai—destroyed by Liu Laozhi"],
      ["Western Wing", "Murong Chui", "30,000 Xianbei troops at Yuncheng awaiting Qin's stumble"],
      ["Sichuan Fleet", "Yao Chang, Wang Rui", "Sailing down from Yizhou toward Jingzhou"],
      ["Eastern Column", "Peng Chao, Mao Dang", "Pressing Pengcheng and Xuyi in the northeast"]
    ]
  },
  situation: {
    eyebrow: "383 AD · EXISTENTIAL NORTH–SOUTH SHOWDOWN",
    title: "A paper avalanche of tenfold numbers<br />against 80,000 cohesive veterans.",
    narrative: "Having unified Northern China by 376 AD, Fu Jian sought to sweep away Eastern Jin in one stroke. Yet Former Qin remained an unassimilated patchwork where Xianbei and Qiang nobles quietly hoped for Fu Jian's fall. Across the Huai, Xie An united Jin's court behind Xie Xuan's battle-hardened 80,000 Beifu Army.",
    forceComparison: {
      red: {
        label: "Eastern Jin Beifu Army",
        count: "80,000 Elite",
        width: "32%",
        desc: "Recruited from tough northern refugees around Guangling and Jingkou; cohesive command, high morale, and skilled in river-land combat."
      },
      blue: {
        label: "Former Qin Vanguard (Nominal ~870k)",
        count: "250,000 at Front",
        width: "100%",
        desc: "Vast nominal levies stretched over 1,000 li; the 250,000 troops at Shouyang were war-weary conscripts under divided leadership."
      },
      note: "Note: Chronicle totals (~870k–1M) include empire-wide mobilization and porters; ~250k–300k reached the Shouyang–Luojian front."
    },
    deployments: {
      red: {
        title: "Eastern Jin Strategy",
        subtitle: "Composure · First Blood · Psywar · Shock",
        items: [
          ["Calm at the Helm", "Xie An quelled panic in Jiankang and empowered Xie Xuan on the front."],
          ["Strike Before Convergence", "Destroyed Liang Cheng's 50,000 at Luojian while Fu Jian's main host lagged at Xiangcheng."],
          ["Psychological Dominance", "Arrayed gleaming ranks beneath Mt. Bagong to turn Fu Jian's arrogance into dread."],
          ["Induced Disorder", "Lured Qin's brittle conscript mass into stepping back, triggering uncontrollable panic."]
        ]
      },
      blue: {
        title: "Former Qin Flaws",
        subtitle: "Hubris · Strung-Out Columns · Disloyal Elites",
        items: [
          ["Disconnected March", "Columns stretched a thousand li; Fu Jian raced ahead with just 8,000 riders."],
          ["Fractured Loyalty", "Subjugated Xianbei and Qiang commanders preserved their own troops for rebellion."],
          ["Inside Informant", "Sending Jin patriot Zhu Xu as envoy handed Jin crucial intelligence and a saboteur."],
          ["Fatal Step-Back", "Ordering 250,000 mixed levies to step back under enemy eyes invited instant stampede."]
        ]
      }
    }
  },
  logic: {
    sectionLabel: "Strategic Logic",
    eyebrow: "PSYCHOLOGY AND TEMPO OVER RAW NUMBERS",
    title: "Shatter the vanguard early,<br />unnerve the mind, strike mid-shift.",
    steps: [
      { roman: "I", title: "Preempt Convergence at Luojian", desc: "Before Qin's rear levies arrived, Liu Laozhi's 5,000 veterans crushed 50,000 at night to break Qin's aura of invincibility.", keyword: "Shock" },
      { roman: "II", title: "Project Power at Mt. Bagong", desc: "Advancing cleanly to the Fei beneath Mt. Bagong's swaying woods flipped Fu Jian from overconfidence to anxiety.", keyword: "Psywar" },
      { roman: "III", title: "Bait a Dangerous Maneuver", desc: "Knowing unseasoned conscripts cannot execute a controlled retreat, Xie Xuan tempted Fu Jian into pulling back.", keyword: "Deception" },
      { roman: "IV", title: "Synchronize Panic & Charge", desc: "Zhu Xu's cry behind the lines met 8,000 Jin cavalry charging across the river, turning hesitation into cataclysmic rout.", keyword: "Collapse" }
    ],
    decisionLoop: {
      eyebrow: "XIE AN & XIE XUAN'S COMMAND LOOP",
      title: "In pre-modern mass warfare,<br />cohesion outweighs headcount.",
      items: [
        ["01", "Political Calm", "Xie An steadied the capital and backed meritocratic command"],
        ["02", "Act on Intel", "Seized Zhu Xu's tip to annihilate Luojian immediately"],
        ["03", "Read the Rival", "Exploited Fu Jian's eagerness for a clever mid-river trap"],
        ["04", "Decapitation Thrust", "Struck straight into the tumult, slaying vanguard chief Fu Rong"]
      ]
    }
  },
  chronicle: {
    eyebrow: "AUTUMN — WINTER 383 AD",
    title: "One river decided North and South,<br />preserving civilization in Jiangdong.",
    deck: "Click any event to revisit that scene on the 3D sandtable.",
    events: [
      { date: "383 Aug", stage: "Grand Mobilization", title: "Fu Jian launches massive invasion from Chang'an", desc: "Boasting of damming the Yangtze with whips, Qin columns march south across a thousand li.", tag: "Invasion", phaseIndex: 0 },
      { date: "383 Oct", stage: "Fall of Shouyang", title: "Fu Rong takes Shouyang; Liang Cheng blocks Luojian", desc: "Xie An dispatches Xie Shi and Xie Xuan with 80,000 Beifu troops to meet the crisis.", tag: "Beifu March", phaseIndex: 0 },
      { date: "383 Oct", stage: "Secret Tip", title: "Zhu Xu secretly urges Jin to strike Qin's vanguard fast", desc: "Reveals that Fu Jian's main host has not yet converged at the front.", tag: "Key Intel", phaseIndex: 0 },
      { date: "383 Nov", stage: "Luojian Raid", title: "Liu Laozhi's 5,000 veterans night-raid and slay Liang Cheng", desc: "50,000 Qin troops routed and 15,000 drowned; Jin advances to the Fei River.", tag: "First Victory", phaseIndex: 1 },
      { date: "383 Nov", stage: "Mt. Bagong", title: "Fu Jian gazes from Shouyang wall—'Every bush a soldier'", desc: "Daunted by Jin's crisp array, Fu Jian mistakes swaying trees on Mt. Bagong for troops.", tag: "Psywar", phaseIndex: 2 },
      { date: "383 Nov", stage: "The Bait", title: "Xie Xuan asks Qin to step back; Fu Jian plots mid-river strike", desc: "Overruling his generals, Fu Jian orders his riverfront array to pull back.", tag: "Fatal Trap", phaseIndex: 2 },
      { date: "383 Nov", stage: "Fei River Rout", title: "Zhu Xu cries defeat; Xie Xuan crosses and slays Fu Rong", desc: "Qin's pullback turns into stampede; 8,000 Jin horsemen shatter 250,000 troops.", tag: "Decisive Blow", phaseIndex: 3 },
      { date: "383 Dec", stage: "Wind & Cranes", title: "Qin host disintegrates; Xie An snaps his clog in quiet joy", desc: "Fleeing soldiers panic at wind and cranes while Xie An calmly finishes his game of Go.", tag: "Total Rout", phaseIndex: 3 },
      { date: "384–385", stage: "Aftermath", title: "Xie Xuan recovers lands to the Yellow River; Former Qin splinters", desc: "Northern China fragments while Southern dynasties endure for two centuries.", tag: "Historical Pivot", phaseIndex: 3, isOutcome: true }
    ]
  },
  sources: [
    { title: "Book of Jin · Biographies of Xie An & Xie Xuan (Vol. 79)", url: "https://zh.wikisource.org/wiki/晉書/卷079" },
    { title: "Book of Jin · Chronicle of Fu Jian II (Vol. 114)", url: "https://zh.wikisource.org/wiki/晉書/卷114" },
    { title: "Zizhi Tongjian · Jin Chronicle 27 (Vol. 105)", url: "https://zh.wikisource.org/wiki/資治通鑑/卷105" },
    { title: "Book of Jin · Biography of Liu Laozhi (Vol. 84)", url: "https://zh.wikisource.org/wiki/晉書/卷084" }
  ]
};
