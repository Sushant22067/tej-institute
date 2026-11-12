export type InterestFieldId =
  | "agriculture"
  | "arts"
  | "commerce"
  | "fineArts"
  | "health"
  | "technical"
  | "uniformed";

export type AptitudeDomainId = "verbal" | "logical" | "spatial" | "numerical";

export interface InterestItem {
  id: string;
  field: InterestFieldId;
  text: string;
}

export interface AptitudeQuestion {
  id: number;
  domain: AptitudeDomainId;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CareerFieldMeta {
  id: InterestFieldId;
  shortLabel: string;
  title: string;
  description: string;
  requiredAptitudes: string[];
  note?: string;
}

export const INTEREST_FIELDS: CareerFieldMeta[] = [
  {
    id: "agriculture",
    shortLabel: "AGRI",
    title: "Agriculture & Allied Sciences",
    description:
      "Agriculture is the backbone of the Indian economy. Continuous innovations and technological advancements create opportunities in Horticulture, Floriculture, Fishery, Forestry, Agri-Biotechnology, and Animal Husbandry.",
    requiredAptitudes: [
      "1. Logical and Numerical Aptitude",
      "2. Spatial Aptitude",
      "3. Verbal Aptitude",
    ],
  },
  {
    id: "arts",
    shortLabel: "ARTS",
    title: "Arts and Humanities",
    description:
      "A broad field encompassing not only languages, but also History, Geography, Political Science, Sociology, Economics, Psychology, Philosophy, Law, and Public Policy.",
    requiredAptitudes: [
      "1. Verbal and Logical Aptitude",
      "2. Spatial and Numerical* Aptitude",
    ],
    note: "*Subjects like Economics and Statistics require higher Numerical Aptitude.",
  },
  {
    id: "commerce",
    shortLabel: "COMM",
    title: "Commerce & Management",
    description:
      "Related to business, finance, and trade. Includes CA, CS, CMA, MBA, taxation, banking, accounting, marketing, logistics, retail management, and auditing.",
    requiredAptitudes: [
      "1. Logical and Numerical Aptitude",
      "2. Verbal Aptitude",
      "3. Spatial Aptitude",
    ],
  },
  {
    id: "fineArts",
    shortLabel: "FINE ARTS",
    title: "Fine Arts & Design",
    description:
      "Divided into Visual Arts (drawing, painting, sculpting, photography, filmmaking), Performing Arts (dance, music, drama), and Applied Arts (architecture, fashion, interior, UI/UX & graphic design).",
    requiredAptitudes: [
      "1. Spatial Aptitude*",
      "2. Verbal and Logical Aptitude",
      "3. Numerical Aptitude*",
    ],
    note: "*Architecture, Animation & Visual Arts require 'Above Average' Spatial Aptitude; Architecture also requires higher Numerical Aptitude.",
  },
  {
    id: "health",
    shortLabel: "HEALTH",
    title: "Health & Life Sciences",
    description:
      "Includes everything related to healthcare and biology: MBBS, BHMS, BAMS, BDS, Nursing, Pharmacy, Paramedical, Biomedical, Veterinary, Physiotherapy, and Nutrition.",
    requiredAptitudes: [
      "1. Logical and Numerical Aptitude",
      "2. Verbal Aptitude",
      "3. Spatial Aptitude*",
    ],
    note: "*Specialized medical & surgical fields require at least 'Average' Spatial Aptitude.",
  },
  {
    id: "technical",
    shortLabel: "TECH",
    title: "Technical & Engineering",
    description:
      "Covers Science & Technology from software engineering and AI to Civil, Mechanical, Electrical, Robotics, Aerospace, and Pure Sciences (Physics, Chemistry, Mathematics).",
    requiredAptitudes: [
      "1. Logical and Numerical Aptitude",
      "2. Spatial Aptitude*",
      "3. Verbal Aptitude",
    ],
    note: "*Engineering courses (Mechanical, Civil, etc.) require 'Above Average' Spatial Aptitude.",
  },
  {
    id: "uniformed",
    shortLabel: "UNIFORM",
    title: "Uniformed Services",
    description:
      "Respected careers dedicated to national security and public safety across 4 pillars: (A) Armed Forces (Army, Navy, Air Force), (B) Paramilitary Forces, (C) State Police & CRPF, and (D) Civil Defence.",
    requiredAptitudes: [
      "1. Logical and Spatial Aptitude",
      "2. Numerical Aptitude",
      "3. Verbal Aptitude",
    ],
  },
];

export const INTEREST_ITEMS: InterestItem[] = [
  // Agriculture (A1-A4)
  { id: "A1", field: "agriculture", text: "Learning about modern farming techniques, soil health, and crop protection." },
  { id: "A2", field: "agriculture", text: "Working outdoors with plants, nurseries, landscaping, or horticulture." },
  { id: "A3", field: "agriculture", text: "Studying animal husbandry, dairy farming, fisheries, or forestry conservation." },
  { id: "A4", field: "agriculture", text: "Applying biotechnology to improve food production and agricultural sustainability." },
  // Arts & Humanities (H1-H4)
  { id: "H1", field: "arts", text: "Reading about history, world cultures, political systems, or social issues." },
  { id: "H2", field: "arts", text: "Writing essays, stories, articles, or learning new Indian and foreign languages." },
  { id: "H3", field: "arts", text: "Understanding human behavior, psychology, and why people think or act differently." },
  { id: "H4", field: "arts", text: "Debating current affairs, legal rights, public policy, or philosophical ideas." },
  // Commerce (C1-C4)
  { id: "C1", field: "commerce", text: "Managing budgets, tracking expenses, and understanding how businesses make profit." },
  { id: "C2", field: "commerce", text: "Analyzing stock markets, banking systems, taxation, and economic trends." },
  { id: "C3", field: "commerce", text: "Planning marketing campaigns, leading teams, or pitching business ideas." },
  { id: "C4", field: "commerce", text: "Organizing financial records, auditing accounts, and solving trade/logistics problems." },
  // Fine Arts (F1-F4)
  { id: "F1", field: "fineArts", text: "Sketching, painting, sculpting, or creating digital illustrations and graphics." },
  { id: "F2", field: "fineArts", text: "Designing interior spaces, fashion apparel, logos, or visual layouts." },
  { id: "F3", field: "fineArts", text: "Expressing ideas through music, dance, theater, photography, or filmmaking." },
  { id: "F4", field: "fineArts", text: "Exploring culinary arts, baking, beauty culture, or creative event styling." },
  // Health & Life Sciences (M1-M4)
  { id: "M1", field: "health", text: "Studying human anatomy, diseases, medicines, and how the body heals." },
  { id: "M2", field: "health", text: "Helping sick or injured people recover through medical care, therapy, or nursing." },
  { id: "M3", field: "health", text: "Conducting laboratory experiments in biology, microbiology, or pharmacy." },
  { id: "M4", field: "health", text: "Promoting nutrition, fitness, yoga, physiotherapy, or veterinary animal care." },
  // Technical (T1-T4)
  { id: "T1", field: "technical", text: "Understanding how machines, engines, electronics, or computer software work." },
  { id: "T2", field: "technical", text: "Building models, coding applications, or troubleshooting technical gadgets." },
  { id: "T3", field: "technical", text: "Designing bridges, buildings, vehicles, robotics, or renewable energy systems." },
  { id: "T4", field: "technical", text: "Applying physics and mathematics to solve real-world scientific or industrial problems." },
  // Uniformed Services (U1-U4)
  { id: "U1", field: "uniformed", text: "Serving the nation in the Army, Navy, Air Force, or Coast Guard." },
  { id: "U2", field: "uniformed", text: "Maintaining law and order, investigating crimes, or working in police/paramilitary forces." },
  { id: "U3", field: "uniformed", text: "Leading disaster rescue operations, firefighting, or civil defense missions." },
  { id: "U4", field: "uniformed", text: "Following strict physical fitness routines, discipline, and tactical outdoor drills." },
];

export const APTITUDE_QUESTIONS: AptitudeQuestion[] = [
  // Verbal (1-6)
  {
    id: 1,
    domain: "verbal",
    question: "Choose the word most similar in meaning (Synonym) to PRUDENT:",
    options: ["Reckless", "Cautious", "Hasty", "Arrogant"],
    correctIndex: 1,
    explanation: "Prudent means acting with care and thought for the future (Cautious).",
  },
  {
    id: 2,
    domain: "verbal",
    question: "Choose the word most opposite in meaning (Antonym) to AMBIGUOUS:",
    options: ["Vague", "Complex", "Explicit", "Doubtful"],
    correctIndex: 2,
    explanation: "Ambiguous means unclear; its opposite is Explicit (clear and direct).",
  },
  {
    id: 3,
    domain: "verbal",
    question: "Complete the analogy: ARCHITECT : BUILDING :: SCULPTOR : ?",
    options: ["Museum", "Chisel", "Statue", "Stone"],
    correctIndex: 2,
    explanation: "An architect designs a building; a sculptor creates a statue.",
  },
  {
    id: 4,
    domain: "verbal",
    question: "Identify the grammatically correct sentence:",
    options: [
      "Neither of the students have submitted their assignment.",
      "Neither of the students has submitted their assignment.",
      "Neither of the student has submitted his assignment.",
      "Neither of the students have submitted his assignment.",
    ],
    correctIndex: 1,
    explanation: "'Neither' is singular and takes the singular verb 'has'.",
  },
  {
    id: 5,
    domain: "verbal",
    question:
      "Rearrange to form a meaningful sentence: (P) informed career decisions | (Q) helps Class 10 students | (R) understanding one's natural aptitude | (S) make confident and",
    options: ["R - Q - S - P", "Q - R - S - P", "R - S - P - Q", "P - Q - R - S"],
    correctIndex: 0,
    explanation:
      "Understanding one's natural aptitude (R) helps Class 10 students (Q) make confident and (S) informed career decisions (P).",
  },
  {
    id: 6,
    domain: "verbal",
    question:
      "Passage: 'Renewable energy adoption in India has accelerated rapidly, driven by falling solar costs. However, energy storage remains a critical bottleneck for round-the-clock power.' What is the primary challenge?",
    options: [
      "High cost of solar panels",
      "Lack of government policies",
      "Storing energy for continuous supply",
      "Declining electricity demand",
    ],
    correctIndex: 2,
    explanation: "The passage explicitly identifies energy storage as the critical bottleneck.",
  },
  // Logical (7-12)
  {
    id: 7,
    domain: "logical",
    question: "Find the next number in the series: 3, 7, 15, 31, 63, ?",
    options: ["95", "125", "127", "129"],
    correctIndex: 2,
    explanation: "Pattern is (×2 + 1): (63 × 2) + 1 = 127.",
  },
  {
    id: 8,
    domain: "logical",
    question: "If DISHA is coded as EJTIB, how is TEJAS coded in the same language?",
    options: ["UFKBT", "UFKBS", "SFKBT", "UGLBT"],
    correctIndex: 0,
    explanation: "Each letter shifts +1 forward (T→U, E→F, J→K, A→B, S→T).",
  },
  {
    id: 9,
    domain: "logical",
    question:
      "Statements: (1) All engineers are problem solvers. (2) Some problem solvers are teachers. Conclusions: (I) Some engineers are teachers. (II) All problem solvers are engineers.",
    options: [
      "Only Conclusion I follows",
      "Only Conclusion II follows",
      "Both I and II follow",
      "Neither I nor II follows",
    ],
    correctIndex: 3,
    explanation: "No guaranteed overlap exists between engineers and teachers.",
  },
  {
    id: 10,
    domain: "logical",
    question:
      "Pointing to a photo, Rohan said, 'He is the only son of my grandfather's only son.' Who is in the photo?",
    options: ["Cousin", "Father", "Rohan himself", "Uncle"],
    correctIndex: 2,
    explanation: "Grandfather's only son = Father; Father's only son = Rohan himself.",
  },
  {
    id: 11,
    domain: "logical",
    question: "Find the odd one out from the given group:",
    options: ["Triangle", "Square", "Cube", "Pentagon"],
    correctIndex: 2,
    explanation: "Cube is a 3D solid; Triangle, Square, and Pentagon are 2D shapes.",
  },
  {
    id: 12,
    domain: "logical",
    question:
      "A clock shows 3:00 PM. If the minute hand points North-East, in which direction does the hour hand point?",
    options: ["South-West", "South-East", "North-West", "East"],
    correctIndex: 1,
    explanation: "At 3:00, the hour hand is 90° clockwise from the minute hand (NE + 90° = SE).",
  },
  // Spatial (13-18)
  {
    id: 13,
    domain: "spatial",
    question:
      "A square paper is folded in half vertically, then horizontally, and 1 hole is punched in the center. When unfolded, how many holes appear?",
    options: ["1", "2", "4", "8"],
    correctIndex: 2,
    explanation: "2 folds create 4 layers; 1 punch yields 4 symmetric holes.",
  },
  {
    id: 14,
    domain: "spatial",
    question: "How many total flat faces does a standard hexagonal prism have?",
    options: ["6", "7", "8", "12"],
    correctIndex: 2,
    explanation: "6 rectangular side faces + 2 hexagonal bases (top & bottom) = 8 faces.",
  },
  {
    id: 15,
    domain: "spatial",
    question:
      "If a vertical mirror is placed to the right of the word MATHS, which letters look identical in reflection?",
    options: ["M and A", "M, A, T, and H", "T, H, and S", "All letters"],
    correctIndex: 1,
    explanation: "M, A, T, and H have vertical line symmetry; S reverses horizontally.",
  },
  {
    id: 16,
    domain: "spatial",
    question:
      "A 3×3×3 cube is painted on all outer faces and cut into 27 small 1×1×1 cubes. How many small cubes have ZERO faces painted?",
    options: ["0", "1", "6", "8"],
    correctIndex: 1,
    explanation: "Inner unpainted cubes = (n − 2)³ = (3 − 2)³ = 1.",
  },
  {
    id: 17,
    domain: "spatial",
    question:
      "Facing North, you turn 90° clockwise, then 180° anti-clockwise, then 45° clockwise. Which direction are you facing now?",
    options: ["North-West", "North-East", "South-West", "West"],
    correctIndex: 0,
    explanation: "Net rotation = +90° − 180° + 45° = −45° (45° anti-clockwise from North = North-West).",
  },
  {
    id: 18,
    domain: "spatial",
    question:
      "Which 3D solid is formed when a right-angled triangle is rotated 360° around its vertical perpendicular height?",
    options: ["Cylinder", "Sphere", "Cone", "Pyramid"],
    correctIndex: 2,
    explanation: "Rotating a right triangle around its height generates a right circular cone.",
  },
  // Numerical (19-24)
  {
    id: 19,
    domain: "numerical",
    question:
      "If the price of a book increases by 20% and then decreases by 20%, what is the net percentage change?",
    options: ["0% (No change)", "4% increase", "4% decrease", "2% decrease"],
    correctIndex: 2,
    explanation: "Net change = +20 − 20 − (20×20)/100 = −4% (4% decrease).",
  },
  {
    id: 20,
    domain: "numerical",
    question:
      "The ratio of boys to girls in a batch is 5 : 3. If there are 40 students in total, how many more boys are there than girls?",
    options: ["8", "10", "15", "25"],
    correctIndex: 1,
    explanation: "Boys = (5/8)×40 = 25; Girls = (3/8)×40 = 15; Difference = 10.",
  },
  {
    id: 21,
    domain: "numerical",
    question: "A 150 m long train passes a stationary pole in 10 seconds. What is its speed in km/hr?",
    options: ["15 km/hr", "36 km/hr", "54 km/hr", "60 km/hr"],
    correctIndex: 2,
    explanation: "Speed = (150/10) m/s = 15 × (18/5) = 54 km/hr.",
  },
  {
    id: 22,
    domain: "numerical",
    question: "What is the simple interest on ₹8,000 at 7.5% per annum for 2 years?",
    options: ["₹600", "₹1,000", "₹1,200", "₹1,500"],
    correctIndex: 2,
    explanation: "SI = (8000 × 7.5 × 2) / 100 = ₹1,200.",
  },
  {
    id: 23,
    domain: "numerical",
    question: "If 3x + 7 = 22, what is the value of 2x² − 5?",
    options: ["20", "45", "50", "95"],
    correctIndex: 1,
    explanation: "3x = 15 ⇒ x = 5 ⇒ 2(25) − 5 = 45.",
  },
  {
    id: 24,
    domain: "numerical",
    question:
      "The average marks of 5 students is 72. If one student's score of 60 is replaced by 85, what is the new average?",
    options: ["75", "77", "79", "80"],
    correctIndex: 1,
    explanation: "Total increases by 85 − 60 = +25; Average rises by 25/5 = +5 → 77.",
  },
];

export const APTITUDE_GUIDES = [
  {
    domain: "Verbal Aptitude",
    what: "Ability to comprehend written passages and express thoughts, opinions, and arguments clearly in written or oral format.",
    improve:
      "Read newspapers and books daily, summarize articles in your own words, and practice vocabulary and grammar exercises.",
  },
  {
    domain: "Logical Aptitude",
    what: "Application of critical reasoning to patterns, number sequences, coding-decoding, and deductive arguments.",
    improve:
      "Ask 'Why, What, and How', solve analytical puzzles, Sudoku, and practice syllogism and series questions regularly.",
  },
  {
    domain: "Spatial Aptitude",
    what: "Ability to visualize 3D objects from 2D drawings, understand symmetry, rotations, and spatial orientation.",
    improve:
      "Practice paper-folding puzzles, mental rotation exercises, map reading, and architectural/geometric sketching.",
  },
  {
    domain: "Numerical Aptitude",
    what: "Assesses arithmetic fluency across ratios, percentages, simple interest, algebra, and quantitative word problems.",
    improve:
      "Practice mental math daily, focus on step-by-step problem solving, and learn multiple shortcut methods for calculations.",
  },
];

export const POST_10TH_PATHWAYS = [
  {
    code: "A",
    title: "Certificate Courses (MSBVE & Skill Councils)",
    meta: "Duration: 6 months – 1 year | Eligibility: 8th / 10th Pass",
    points: [
      "Job-oriented practical skills leading directly to employment or self-employment.",
      "Applicable to Agriculture, Arts, Commerce, Fine Arts, Health Science, and Technical fields.",
    ],
  },
  {
    code: "B",
    title: "ITI Courses (Industrial Training Institute)",
    meta: "Duration: 1 – 3 years | Eligibility: 10th Pass (Centralised Admission)",
    points: [
      "Hands-on technical & trade training with eligibility for 2nd-year Post-SSC Diploma.",
      "Applicable to Technical, Agriculture, Commerce, Fine Arts, and Health Science.",
    ],
  },
  {
    code: "C",
    title: "Polytechnics (Post-SSC Engineering & Technical Diploma)",
    meta: "Duration: 3 – 4 years | Eligibility: 10th Pass with Maths & Science",
    points: [
      "Direct lateral entry into 2nd year of Degree (B.E./B.Tech) after Diploma completion.",
      "Applicable to Technical, Engineering, Fine Arts, Commerce, and Agriculture.",
    ],
  },
  {
    code: "D",
    title: "HSVE (Higher Secondary Vocational Education)",
    meta: "Duration: 2 years | Eligibility: 10th Pass",
    points: [
      "Combines Class 11–12 academics with specialized vocational training and undergraduate eligibility.",
    ],
  },
  {
    code: "E",
    title: "HSC (Higher Secondary Certificate — Class 11 & 12)",
    meta: "Duration: 2 years | Eligibility: 10th Pass",
    points: [
      "Core academic streams in Science (PCM/PCB), Commerce, and Arts leading to JEE, NEET, MHT-CET, CA, NDA & Degree programs.",
    ],
  },
];