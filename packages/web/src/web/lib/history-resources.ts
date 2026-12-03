// Curated "Explore Further" resources. Every URL was fetched directly on 2026-11-20 and
// returned HTTP 200 with a page title matching the topic (see tests/history-links-verified.json).
// Sites that blocked automated verification were deliberately not used.
export type Resource = {
  org: string;
  title: string;
  url: string;
  kind: "Heritage body" | "Museum" | "University" | "Archive" | "Public broadcaster" | "Government";
  useful: string;
  explanation: string;
};
const unesco = (n: number, title: string, useful: string): Resource => ({
  org: "UNESCO World Heritage Centre",
  title,
  url: `https://whc.unesco.org/en/list/${n}/`,
  kind: "Heritage body",
  useful,
  explanation:
    "The official World Heritage listing: a short description, why the site matters, its condition and how it is protected. Written for adults—read it with a grown-up if you are younger.",
});
const bbcArchive = (path: string, title: string, useful: string): Resource => ({
  org: "BBC History (archived)",
  title,
  url: `https://www.bbc.co.uk/history/${path}`,
  kind: "Public broadcaster",
  useful,
  explanation:
    "A short biography from the UK public broadcaster. The page is archived and no longer updated, so compare its claims with newer sources.",
});
export const historyResources: Record<string, Resource[]> = {
  "great-pyramid-of-giza": [
    unesco(
      86,
      "Memphis and its Necropolis – the Pyramid Fields from Giza to Dahshur",
      "Explains why the pyramid fields around Memphis are protected and how they connect to Egypt’s ancient capital.",
    ),
    {
      org: "BBC Bitesize",
      title: "Ancient Egypt – KS2 History",
      url: "https://www.bbc.co.uk/bitesize/topics/zg87xnb",
      kind: "Public broadcaster",
      useful:
        "Child-friendly videos and articles about daily life, pharaohs, mummification and pyramids.",
      explanation:
        "Made for primary-age learners, so it is a good first step before the UNESCO page.",
    },
  ],
  "great-wall-of-china": [
    unesco(
      438,
      "The Great Wall",
      "Describes how walls were built and joined over many dynasties, not as one single wall.",
    ),
  ],
  "machu-picchu": [
    unesco(
      274,
      "Historic Sanctuary of Machu Picchu",
      "Covers Inca engineering, terraces and the mountain landscape around the site.",
    ),
  ],
  petra: [
    unesco(
      326,
      "Petra",
      "Explains the rock-cut tombs and the Nabataean water systems that let a desert city thrive.",
    ),
  ],
  colosseum: [
    {
      org: "Parco archeologico del Colosseo",
      title: "The Colosseum",
      url: "https://colosseo.it/en/area/the-colosseum/",
      kind: "Government",
      useful:
        "The official site of the archaeological park that cares for the Colosseum: its building, use and later history.",
      explanation:
        "Run by the Italian state body responsible for the monument, so it reflects current archaeological work.",
    },
    unesco(
      91,
      "Historic Centre of Rome",
      "Places the Colosseum among the other protected monuments of ancient and later Rome.",
    ),
  ],
  "taj-mahal": [
    unesco(
      252,
      "Taj Mahal",
      "Explains the mausoleum’s Mughal architecture, garden design and why it is protected.",
    ),
  ],
  stonehenge: [
    {
      org: "English Heritage",
      title: "Stonehenge: History and Stories",
      url: "https://www.english-heritage.org.uk/visit/places/stonehenge/history-and-stories/",
      kind: "Heritage body",
      useful:
        "Explains building phases, where the stones came from and what archaeologists still debate.",
      explanation:
        "English Heritage cares for the monument and publishes research summaries for visitors.",
    },
    unesco(
      373,
      "Stonehenge, Avebury and Associated Sites",
      "Shows how Stonehenge fits into a wider prehistoric landscape.",
    ),
  ],
  babylon: [
    unesco(
      278,
      "Babylon",
      "Describes the city’s ruins, its role in Mesopotamian history and how legends grew from real buildings.",
    ),
    bbcArchive(
      "ancient/cultures/mesopotamia_gallery.shtml",
      "Mesopotamia, by Dr Dominique Collon",
      "A museum curator’s overview of farming, writing and cities between the rivers.",
    ),
  ],
  "hanging-gardens-of-babylon": [
    unesco(
      278,
      "Babylon (see the section on the Hanging Gardens)",
      "States that classical texts attribute the Hanging Gardens to Babylon and that the legends have origins in real structures—useful for separating evidence from legend.",
    ),
  ],
  "grand-canyon": [
    {
      org: "U.S. National Park Service",
      title: "Grand Canyon: Geologic Formations",
      url: "https://www.nps.gov/grca/learn/nature/geologicformations.htm",
      kind: "Government",
      useful: "Explains the rock layers, how they formed and how the river cut down through them.",
      explanation: "Written by the park’s own scientists and rangers.",
    },
  ],
  "nikola-tesla": [
    {
      org: "Nikola Tesla Museum, Belgrade",
      title: "Life and work",
      url: "https://tesla-museum.org/en/nikola-tesla-2/life-and-work/",
      kind: "Museum",
      useful:
        "Biography from the museum that holds Tesla’s personal archive, with links to his patents and inventions.",
      explanation:
        "A primary keeper of Tesla’s papers—useful for checking popular myths against documents.",
    },
  ],
  "thomas-edison": [
    {
      org: "U.S. National Park Service",
      title: "Edison Biography – Thomas Edison National Historical Park",
      url: "https://www.nps.gov/edis/learn/historyculture/edison-biography.htm",
      kind: "Government",
      useful: "Describes his laboratory, teams of workers and inventions such as the phonograph.",
      explanation: "The park preserves Edison’s actual laboratory complex in New Jersey.",
    },
    {
      org: "Rutgers University",
      title: "The Thomas A. Edison Papers",
      url: "https://edison.rutgers.edu/",
      kind: "University",
      useful: "Older learners can read digitised notebooks, letters and patents.",
      explanation: "A scholarly editing project publishing Edison’s original documents.",
    },
  ],
  "marie-curie": [
    {
      org: "The Nobel Prize (Nobel Foundation)",
      title: "Marie Curie – Biographical",
      url: "https://www.nobelprize.org/prizes/physics/1903/marie-curie/biographical/",
      kind: "Archive",
      useful: "Her life and research in physics (1903) and chemistry (1911).",
      explanation: "Official biography published by the organisation that awarded both prizes.",
    },
  ],
  "albert-einstein": [
    {
      org: "The Nobel Prize (Nobel Foundation)",
      title: "Albert Einstein – Biographical",
      url: "https://www.nobelprize.org/prizes/physics/1921/einstein/biographical/",
      kind: "Archive",
      useful:
        "His education, career and the 1921 prize, which was for the photoelectric effect, not relativity.",
      explanation:
        "Includes Einstein’s own autobiographical notes written for the Nobel Foundation.",
    },
  ],
  "isaac-newton": [
    {
      org: "Cambridge University Digital Library",
      title: "Newton Papers",
      url: "https://cudl.lib.cam.ac.uk/collections/newton/1",
      kind: "University",
      useful:
        "Digitised manuscripts and notebooks, including his own annotated copy of the Principia.",
      explanation:
        "Primary sources for older learners: you can see how Newton worked, crossed out and revised.",
    },
    {
      org: "BBC Teach",
      title: "Timeline of the life of Isaac Newton",
      url: "https://www.bbc.co.uk/teach/articles/zh8792p",
      kind: "Public broadcaster",
      useful: "A readable timeline of his discoveries, disputes and public life.",
      explanation: "Secondary-level classroom resource from the BBC.",
    },
  ],
  "galileo-galilei": [
    {
      org: "Museo Galileo, Florence",
      title: "Galileo Galilei – biography",
      url: "https://catalogue.museogalileo.it/biography/GalileoGalilei.html",
      kind: "Museum",
      useful: "Biography linked to surviving instruments, including Galileo’s own telescopes.",
      explanation: "The museum holds objects Galileo made and used.",
    },
    {
      org: "Rice University",
      title: "The Galileo Project",
      url: "https://galileo.library.rice.edu/",
      kind: "University",
      useful: "Biography, family, science and his conflict with the Church, plus lesson plans.",
      explanation: "A long-running university history-of-science resource.",
    },
  ],
  "leonardo-da-vinci": [
    {
      org: "The National Gallery, London",
      title: "Leonardo da Vinci (1452–1519)",
      url: "https://www.nationalgallery.org.uk/artists/leonardo-da-vinci",
      kind: "Museum",
      useful: "His paintings in the collection and how he studied light, nature and the body.",
      explanation: "Look closely at real works and compare them with the claims you read.",
    },
    bbcArchive(
      "historic_figures/da_vinci_leonardo.shtml",
      "Leonardo da Vinci",
      "A short life summary covering art, engineering and notebooks.",
    ),
  ],
  michelangelo: [
    {
      org: "Vatican Museums",
      title: "Sistine Chapel",
      url: "https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/cappella-sistina.html",
      kind: "Museum",
      useful: "Describes the ceiling and the Last Judgement, painted by Michelangelo.",
      explanation: "The official site of the museums that care for the chapel.",
    },
    {
      org: "The National Gallery, London",
      title: "Michelangelo (1475–1564)",
      url: "https://www.nationalgallery.org.uk/artists/michelangelo",
      kind: "Museum",
      useful: "His works in the collection and his place in Renaissance art.",
      explanation: "Museum-written artist profile.",
    },
  ],
  "vincent-van-gogh": [
    {
      org: "Van Gogh Museum, Amsterdam",
      title: "The Life of Vincent van Gogh, 1853–1890",
      url: "https://www.vangoghmuseum.nl/en/art-and-stories/vincents-life-1853-1890",
      kind: "Museum",
      useful: "His life in stages, his letters and how his style changed.",
      explanation: "The museum holds the largest collection of his work and letters.",
    },
  ],
  "william-shakespeare": [
    {
      org: "Shakespeare Birthplace Trust",
      title: "William Shakespeare",
      url: "https://www.shakespeare.org.uk/explore-shakespeare/shakespedia/william-shakespeare/",
      kind: "Museum",
      useful: "What records actually show about his life in Stratford and London.",
      explanation: "The charity that cares for his family homes and archive.",
    },
  ],
  "christopher-columbus": [
    {
      org: "Library of Congress",
      title: "1492: An Ongoing Voyage",
      url: "https://www.loc.gov/exhibits/1492/",
      kind: "Archive",
      useful:
        "Looks at the Americas before 1492, the voyages, and their consequences for Indigenous peoples.",
      explanation:
        "An exhibition built from original maps and documents that presents several perspectives.",
    },
  ],
  "marco-polo": [
    bbcArchive(
      "historic_figures/polo_marco.shtml",
      "Marco Polo (c.1254–1324)",
      "His family’s trading journeys and the book describing his travels in Asia.",
    ),
  ],
  "amelia-earhart": [
    {
      org: "Smithsonian National Air and Space Museum",
      title: "Amelia Earhart",
      url: "https://airandspace.si.edu/explore/stories/amelia-earhart",
      kind: "Museum",
      useful: "Her record flights and the aircraft the museum holds.",
      explanation: "The museum displays her Lockheed Vega.",
    },
  ],
  "neil-armstrong": [
    {
      org: "Smithsonian National Air and Space Museum",
      title: "Neil Armstrong",
      url: "https://airandspace.si.edu/explore/stories/neil-armstrong",
      kind: "Museum",
      useful: "His career as a test pilot and astronaut.",
      explanation: "The museum holds Apollo 11 artefacts including his spacesuit.",
    },
    {
      org: "NASA",
      title: "Apollo 11",
      url: "https://www.nasa.gov/mission/apollo-11/",
      kind: "Government",
      useful: "Mission facts, crew, timeline and original images.",
      explanation: "The space agency that ran the mission.",
    },
  ],
  cleopatra: [
    bbcArchive(
      "historic_figures/cleopatra.shtml",
      "Cleopatra (69–30 BC)",
      "Her rule of Egypt and alliances with Rome. Notice that most surviving accounts were written by Romans.",
    ),
  ],
  "julius-caesar": [
    bbcArchive(
      "historic_figures/caesar_julius.shtml",
      "Julius Caesar (100–44 BC)",
      "His military campaigns, rise to power and assassination.",
    ),
  ],
};
export type Civilisation = {
  id: string;
  title: string;
  region: string;
  dates: string;
  overview: string;
  evidence: string[];
  debate: string;
  claim: string;
  question: string;
  advanced: string;
  resources: Resource[];
};
export const civilisations: Civilisation[] = [
  {
    id: "indus",
    title: "Indus Valley (Harappan) civilisation",
    region: "Present-day Pakistan and north-west India",
    dates: "Cities flourished c. 2600–1900 BCE",
    overview:
      "Cities such as Mohenjo-daro and Harappa were built of brick on planned layouts, with drains and wells. People traded widely and used standard weights.",
    evidence: [
      "Ruins of planned streets, an acropolis on high embankments and a lower town",
      "Carved stamp seals with short inscriptions",
      "Standardised cubic stone weights",
    ],
    claim: "Indus cities were probably run by councils rather than kings.",
    debate:
      "The Indus script has not been deciphered, so we cannot read their own words. Ideas about how they were governed are interpretations of buildings and objects.",
    question: "What can a city’s drains tell us about the people who planned it?",
    advanced:
      "Without readable texts, how confident can historians be about government or religion? Which kinds of evidence are strongest?",
    resources: [
      unesco(
        138,
        "Archaeological Ruins at Moenjodaro",
        "Describes the brick city and its early town planning.",
      ),
      {
        org: "BBC Bitesize",
        title: "Indus Valley – KS2 History",
        url: "https://www.bbc.co.uk/bitesize/topics/zxn3r82",
        kind: "Public broadcaster",
        useful: "Child-friendly introduction to Indus cities and daily life.",
        explanation: "Made for primary learners.",
      },
      {
        org: "Harappa.com",
        title: "Harappa: The Ancient Indus Civilization",
        url: "https://www.harappa.com/",
        kind: "University",
        useful: "Photographs of excavated objects, seals and essays by archaeologists.",
        explanation:
          "A long-running educational site connected with the Harappa Archaeological Research Project. For older learners.",
      },
    ],
  },
  {
    id: "mesopotamia",
    title: "Mesopotamia",
    region: "Between the Tigris and Euphrates, present-day Iraq",
    dates: "Cities from c. 3500 BCE",
    overview:
      "Some of the earliest cities, irrigation farming and one of the earliest writing systems—cuneiform, pressed into clay tablets—developed here.",
    evidence: [
      "Thousands of clay tablets",
      "City mounds such as Ur and Babylon",
      "Law collections and royal inscriptions",
    ],
    claim: "Mesopotamian kings were the wisest rulers of their age.",
    debate:
      "Many surviving texts were written for kings and temples. Historians ask whose voices are missing—farmers, children, enslaved people.",
    question: "Why might people who traded grain need to invent writing?",
    advanced: "Royal inscriptions boast. How should a historian use a source written to impress?",
    resources: [
      bbcArchive(
        "ancient/cultures/mesopotamia_gallery.shtml",
        "Mesopotamia, by Dr Dominique Collon",
        "Overview of farming, the wheel, writing and cities.",
      ),
      unesco(278, "Babylon", "The later city of Babylon and its protected ruins."),
    ],
  },
  {
    id: "egypt",
    title: "Ancient Egypt",
    region: "The Nile valley, north-east Africa",
    dates: "Unified kingdom from c. 3100 BCE",
    overview:
      "Farming depended on the Nile’s yearly flood. Rulers built temples and tombs, and scribes wrote in hieroglyphs and other scripts.",
    evidence: [
      "Pyramids and tombs",
      "Papyri and wall inscriptions",
      "Everyday objects from workers’ villages",
    ],
    claim: "Most Egyptians spent their lives building pyramids.",
    debate:
      "Tombs of the rich survive far better than homes of ordinary people, which can make Egypt look more royal than daily life really was.",
    question: "What did the Nile flood give farmers each year?",
    advanced:
      "How does survival bias shape our picture of ancient Egypt? Which evidence helps correct it?",
    resources: [
      unesco(86, "Memphis and its Necropolis", "The pyramid fields from Giza to Dahshur."),
      {
        org: "Penn Museum, University of Pennsylvania",
        title: "Ancient Egypt & Nubia galleries",
        url: "https://www.penn.museum/on-view/galleries-exhibitions/egypt-galleries",
        kind: "Museum",
        useful: "Objects from Egypt and Nubia, presented together as connected neighbours.",
        explanation: "A university museum with excavation-based collections.",
      },
    ],
  },
  {
    id: "kush",
    title: "Kingdom of Kush",
    region: "The Middle Nile, present-day Sudan",
    dates: "A major power from the 8th century BCE to the 4th century CE",
    overview:
      "Kushite kings ruled Egypt for close to a century. Later, the royal city of Meroe had pyramids, temples and large water-management works.",
    evidence: [
      "Pyramids at Meroe",
      "Temples at Naqa and Musawwarat es Sufra",
      "Inscriptions in the Meroitic script",
    ],
    claim: "Kush was simply a copy of Egyptian culture.",
    debate:
      "Kush was long described mainly as Egypt’s neighbour. Historians now study it as a powerful African civilisation in its own right.",
    question: "Why would a city in a semi-desert need water-management works?",
    advanced: "How can the way earlier scholars framed Kush show bias? What changed?",
    resources: [
      unesco(
        1336,
        "Archaeological Sites of the Island of Meroe",
        "The royal city, temples and pyramids of Kush.",
      ),
    ],
  },
  {
    id: "shang",
    title: "Shang dynasty China",
    region: "The Yellow River valley, northern China",
    dates: "Late Shang capital at Yin Xu, 1300–1046 BCE",
    overview:
      "The Shang made remarkable bronze vessels. Inscriptions on oracle bones are among the earliest evidence of Chinese writing.",
    evidence: [
      "Oracle-bone inscriptions",
      "The intact tomb of Fu Hao",
      "Palace and ancestral-shrine foundations",
    ],
    claim: "Shang rulers trusted oracle bones more than their advisers.",
    debate:
      "Oracle bones record questions asked by rulers. They tell us a lot about kings’ worries, but less about ordinary families.",
    question: "What questions might a ruler ask on an oracle bone?",
    advanced:
      "Compare oracle bones with Mesopotamian tablets: what does each kind of writing preserve?",
    resources: [unesco(1114, "Yin Xu", "The late Shang capital, royal tombs and oracle bones.")],
  },
  {
    id: "greece",
    title: "Ancient Greece",
    region: "Greece and city-states around the Mediterranean",
    dates: "Classical Athens, 5th century BCE",
    overview:
      "Greek city-states had different governments. Athens developed an early form of democracy and built the Parthenon on its Acropolis.",
    evidence: [
      "The Acropolis monuments",
      "Plays, histories and philosophy",
      "Painted pottery and inscriptions",
    ],
    claim: "Athens was the fairest city in the ancient world.",
    debate:
      "Athenian democracy excluded women, enslaved people and foreigners. Was it a democracy by our standards?",
    question: "What does it mean when citizens vote on decisions?",
    advanced:
      "Evaluate the claim that Athens ‘invented democracy’. What would you need to qualify?",
    resources: [
      unesco(
        404,
        "Acropolis, Athens",
        "The Parthenon and other monuments built in the 5th century BCE.",
      ),
    ],
  },
  {
    id: "maya",
    title: "The Maya",
    region: "Present-day Mexico, Guatemala, Belize and Honduras",
    dates: "Tikal inhabited 6th century BCE – 10th century CE",
    overview:
      "Maya cities had temples, palaces and plazas. Maya scribes developed a full writing system and a sophisticated calendar. Millions of Maya people live in the region today.",
    evidence: [
      "Temples and stone monuments with dates",
      "Deciphered hieroglyphic inscriptions",
      "Surviving books (codices)",
    ],
    claim: "The Maya disappeared suddenly and completely.",
    debate:
      "People once spoke of a Maya ‘collapse’. Many historians prefer ‘transformation’, because cities were abandoned but Maya society continued.",
    question: "Why does it matter that Maya people still live in the region?",
    advanced: "Words like ‘collapse’ carry assumptions. Argue which word best fits the evidence.",
    resources: [unesco(64, "Tikal National Park", "A major Maya city in the forest of Guatemala.")],
  },
  {
    id: "aksum",
    title: "Kingdom of Aksum",
    region: "Northern Ethiopia and Eritrea",
    dates: "1st–8th centuries CE",
    overview:
      "Aksum controlled Red Sea trade through the port of Adulis and raised huge carved stone stelae. It linked Africa, Arabia and the Roman world.",
    evidence: [
      "Monolithic stelae over 23 metres tall",
      "Royal tombs and palace ruins",
      "Coins minted by Aksumite kings",
    ],
    claim: "Aksum was the richest kingdom of its time.",
    debate: "Aksum minted its own coins. What does that suggest about its power and trade?",
    question: "How could ships and ports make a kingdom rich?",
    advanced: "Use coins as a source: what can they show, and what can they not show?",
    resources: [unesco(15, "Aksum", "Stelae, tombs and the ancient Aksumite capital.")],
  },
  {
    id: "great-zimbabwe",
    title: "Great Zimbabwe",
    region: "Southern Africa, present-day Zimbabwe",
    dates: "11th–15th centuries CE",
    overview:
      "A stone-walled city of the Shona that grew into an important trading centre linked to the Indian Ocean coast.",
    evidence: [
      "Dry-stone walls built without mortar",
      "Imported glass beads and Chinese pottery",
      "Carved soapstone birds",
    ],
    claim: "The tall walls were built mainly to show the rulers’ power.",
    debate:
      "Colonial-era writers falsely claimed that local Africans could not have built it. Archaeology proved those claims wrong—a powerful lesson about bias.",
    question: "What clues show that Great Zimbabwe traded with faraway places?",
    advanced:
      "How did prejudice distort interpretations of Great Zimbabwe, and how was it corrected?",
    resources: [
      unesco(
        364,
        "Great Zimbabwe National Monument",
        "The stone city of the Shona, 11th–15th centuries.",
      ),
    ],
  },
  {
    id: "khmer",
    title: "The Khmer Empire",
    region: "South-East Asia, present-day Cambodia",
    dates: "9th–15th centuries CE",
    overview:
      "Khmer capitals at Angkor included Angkor Wat and the Bayon temple, surrounded by large reservoirs and canals.",
    evidence: [
      "Temple carvings",
      "Stone inscriptions",
      "Remote-sensing maps of canals and reservoirs",
    ],
    claim: "Angkor declined because its water system failed.",
    debate:
      "New laser-scanning surveys revealed far more of the city than visible ruins. How can new technology change history?",
    question: "Why might a big city need reservoirs?",
    advanced: "Weigh environmental and political explanations for Angkor’s changes.",
    resources: [unesco(668, "Angkor", "The capitals of the Khmer Empire.")],
  },
  {
    id: "cahokia",
    title: "Cahokia (Mississippian culture)",
    region: "Near present-day St Louis, North America",
    dates: "Mainly 800–1400 CE",
    overview:
      "The largest pre-Columbian settlement north of Mexico, with about 120 earth mounds. Monks Mound stands about 30 metres high.",
    evidence: [
      "Earthwork mounds",
      "Remains of houses and plazas",
      "Objects traded over long distances",
    ],
    claim: "Cahokia’s leaders lived on top of Monks Mound to show their status.",
    debate:
      "Population estimates (perhaps 10,000–20,000 at its peak) are uncertain. How do archaeologists estimate people who left no written census?",
    question: "How might people build a mound without machines?",
    advanced: "Explain why population estimates differ, and what evidence narrows the range.",
    resources: [
      unesco(198, "Cahokia Mounds State Historic Site", "The Mississippian city and Monks Mound."),
    ],
  },
];
export function resourcesFor(id: string): Resource[] {
  return historyResources[id] ?? civilisations.find((c) => c.id === id)?.resources ?? [];
}
