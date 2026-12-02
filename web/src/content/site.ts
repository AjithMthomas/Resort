/** Site-wide facts. Name, phone, prices and policies are decided by the client last (PRODUCT.md). */
export const SITE = {
  /** working name - not final */
  name: "Tropical Retreat",
  district: "Kenichira, Wayanad",
  region: "Wayanad, Kerala",
  /** resort pin (from the client's site coordinates) */
  lat: 11.71025,
  lng: 76.14628,
  /** WhatsApp number comes only from the environment, never hard-coded (digits with country code) */
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, ""),
  mapSearch: "https://www.google.com/maps/search/?api=1&query=11.71025%2C76.14628",
};

export const NAV = [
  { href: "/#walk", label: "Walk-through" },
  { href: "/cottages", label: "Cottages" },
  { href: "/#experiences", label: "Experiences" },
  { href: "/wayanad", label: "Wayanad" },
  { href: "/location", label: "Getting here" },
] as const;

export type CottageType = {
  id: "pool" | "garden";
  name: string;
  numbers: string;
  line: string;
  facts: string[];
};

export const COTTAGE_TYPES: CottageType[] = [
  {
    id: "pool",
    name: "Pool cottage",
    numbers: "Cottages 01 and 03",
    line: "Slide the glass open and step into your own walled plunge pool. From the bed, you wake up looking at the water.",
    facts: ["Private walled plunge pool", "Bed facing the pool", "Open kitchen and sit-out", "Accessible bathroom"],
  },
  {
    id: "garden",
    name: "Garden cottage",
    numbers: "Cottages 02, 04 and 05",
    line: "The same calm room and open kitchen, opening onto a walled garden with a stone deck and two lounge chairs.",
    facts: ["Private walled garden and deck", "Bed facing the garden", "Open kitchen and sit-out", "Accessible bathroom"],
  },
];

/** what stands on the far side of the resort road (site plan) */
export const ACROSS_THE_ROAD = [
  { id: "pool", name: "Common pool", line: "A larger pool for everyone, a short walk across the road." },
  { id: "tennis", name: "Tennis court", line: "Early games before the day warms up." },
  { id: "tree", name: "Treehouse", line: "A lookout in the canopy, for coffee or a quiet afternoon." },
  { id: "kids", name: "Kids' play area", line: "Room to run and play for younger guests." },
  { id: "parking", name: "Parking", line: "A small guest car park beside the pool and the court." },
] as const;

export const EXPERIENCES = [
  {
    id: "meals", name: "Kerala meals", photo: "f40712424", alt: "Kerala meal served on a banana leaf",
    line: "Rice, curries and pickles served the Kerala way, on request. Or cook for yourselves in the open kitchen.",
  },
  {
    id: "campfire", name: "Campfire and barbecue", photo: "f147843193", alt: "Campfire burning at night",
    line: "Cool Wayanad nights around the fire, with a barbecue when you want one.",
  },
  {
    id: "plantation", name: "Plantation walks", photo: "f116687258", alt: "Ripe coffee cherries on the branch",
    line: "Walk through coffee and pepper growing under the shade trees, and see how the harvest works.",
  },
  {
    id: "trips", name: "Trips and taxis", photo: "f49821563", alt: "A gaur grazing in Tholpetty Wildlife Sanctuary",
    line: "We arrange cars and day trips to Edakkal, Chembra, Banasura, the wildlife sanctuaries and more.",
  },
] as const;

/** Wayanad seasons - the same three moods as the day-mode weather on the walk-through */
export const SEASONS = [
  {
    id: "mist", when: "November – February", name: "Misty mornings", photo: "f118682640",
    alt: "Morning mist lying over the Karapuzha reservoir and wooded hills",
    line: "Cool nights and cloud-wrapped dawns. The hills come out of the mist one ridge at a time.",
  },
  {
    id: "sun", when: "March – May", name: "Golden days", photo: "f111059509",
    alt: "Green paddy field under a bright sky in Wayanad",
    line: "Clear skies over the paddy fields, coffee blossom in the air, long warm evenings by the water.",
  },
  {
    id: "monsoon", when: "June – September", name: "Monsoon", photo: "f26379974",
    alt: "Rain clouds settling over forested Wayanad hills",
    line: "The south-west monsoon turns every hill a deeper green. Rain on the roof, streams full, forests alive.",
  },
] as const;

export const FROM_THE_LAND = [
  { name: "Robusta coffee", photo: "f116687258", alt: "Ripe red coffee cherries on the branch", line: "Wayanad Robusta carries a Geographical Indication tag." },
  { name: "Black pepper", photo: "f18673794", alt: "Pepper vine climbing a tree trunk", line: "Vines climb the shade trees in almost every plantation." },
  { name: "Tea", photo: "f52031570", alt: "Rows of tea bushes on a Wayanad hillside", line: "Neat green slopes around Meppadi and Vythiri." },
  { name: "Scented rice", photo: "f16961787", alt: "Rice fields edged with coconut palms near Sulthan Bathery", line: "Gandhakasala and Jeerakasala rice are GI-tagged too." },
] as const;

export type PlaceKind = "peaks" | "water" | "wild" | "heritage";
export const PLACE_KINDS: { id: PlaceKind | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "peaks", label: "Peaks and views" },
  { id: "water", label: "Lakes and falls" },
  { id: "wild", label: "Wildlife" },
  { id: "heritage", label: "Heritage" },
];

/** places near Kenichira; `q` is what Google Maps is asked for (defaults to "<name>, Wayanad") */
export const PLACES: { name: string; kind: PlaceKind; photo: string; alt: string; line: string; q?: string }[] = [
  { name: "Kurumbalakotta", kind: "peaks", photo: "f75969579", alt: "Morning mist over the grassy top of Kurumbalakotta hill", q: "Kurumbalakotta, Wayanad", line: "A flat-topped hill near Kalpetta; climb before dawn and watch the sun rise over a sea of mist." },
  { name: "En Ooru Heritage Village", kind: "heritage", photo: "f130920688", alt: "Thatched huts of the En Ooru tribal heritage village on a grassy Wayanad hilltop", q: "En Ooru Tribal Heritage Village, Pookode, Wayanad", line: "A tribal heritage village above Pookode: traditional homes, crafts, food and art of Wayanad's Adivasi communities." },
  { name: "Chembra Peak", kind: "peaks", photo: "f67641921", alt: "Chembra Peak above forest and plantations", line: "The district's highest summit, with a heart-shaped lake on the way up." },
  { name: "Edakkal Caves", kind: "heritage", photo: "f52466825", alt: "Ancient rock engravings inside Edakkal Caves", line: "Rock engravings thousands of years old, high on Ambukuthi hill." },
  { name: "Banasura Sagar", kind: "water", photo: "f112290297", alt: "Banasura Sagar reservoir with hills behind", line: "A wide reservoir scattered with green islands." },
  { name: "Pookode Lake", kind: "water", photo: "f112306794", alt: "Pookode Lake surrounded by forest", line: "A freshwater lake in the forest, with boats and a walking path." },
  { name: "Soochipara Falls", kind: "water", photo: "f49225630", alt: "Soochipara waterfall pouring over a rock face", line: "A tall fall in the forest, reached by a walk down through the trees." },
  { name: "Kanthanpara Falls", kind: "water", photo: "f18453780", alt: "Kanthanpara waterfall over stepped rocks", line: "A smaller, quieter fall over stepped rock." },
  { name: "Kuruva Island", kind: "wild", photo: "f18878097", alt: "River channel among trees at Kuruva Island", line: "River islands on the Kabani; entry is managed by the Forest Department." },
  { name: "Tholpetty Sanctuary", kind: "wild", photo: "f49821563", alt: "Gaur grazing in Tholpetty Wildlife Sanctuary", line: "Jeep safaris through forest where gaur, deer and elephants roam." },
  { name: "Muthanga Sanctuary", kind: "wild", photo: "f9747091", alt: "Forest track in Muthanga Wildlife Sanctuary", line: "Jeep drives through forest that is part of the Nilgiri Biosphere Reserve." },
  { name: "Phantom Rock", kind: "peaks", photo: "f27392077", alt: "Phantom Rock rising above the forest", line: "A balanced granite head of rock above the trees." },
  { name: "Lakkidi Viewpoint", kind: "peaks", photo: "f177075072", alt: "View down the ghat valley from Lakkidi", line: "The gateway to Wayanad, looking down the hairpin bends of the ghat." },
  { name: "Karapuzha Dam", kind: "water", photo: "f118682640", alt: "Mist over the Karapuzha reservoir", line: "Gardens and still water, beautiful in the morning mist." },
  { name: "Meenmutty Falls", kind: "water", photo: "f13271422", alt: "Meenmutty waterfall pouring over dark rock in the forest", line: "A high waterfall reached by a walk through the forest." },
  { name: "Pakshipathalam", kind: "wild", photo: "f18454156", alt: "Giant boulders and the view from Pakshipathalam in the Brahmagiri hills", q: "Pakshipathalam, Thirunelli, Wayanad", line: "A forest trek in the Brahmagiri hills to huge boulders and caves where birds roost; Forest Department permit needed." },
  { name: "Thirunelli Temple", kind: "heritage", photo: "f27279682", alt: "Stone pond at Thirunelli temple", line: "An ancient temple in the Brahmagiri hills." },
  { name: "Jain Temple, Bathery", kind: "heritage", photo: "f186311644", alt: "Stone pillars of the Jain temple at Sulthan Bathery", line: "A granite temple from Wayanad's Jain past." },
];

export const TRADITIONS = {
  photo: "f27279682",
  alt: "Stone pond at Thirunelli temple in the Brahmagiri hills",
  paragraphs: [
    "Wayanad is home to Adivasi communities including the Paniya, Kurichiya, Kuruma and Kattunayakan, whose farming, craft and festivals shaped the land long before the plantations.",
    "Thirunelli temple stands in the Brahmagiri hills, and Edakkal's engravings are among the oldest marks people have left in South India. Pazhassi Raja, who resisted the East India Company from these forests, rests at Mananthavady.",
  ],
};
