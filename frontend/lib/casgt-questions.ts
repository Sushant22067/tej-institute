// lib/casgt-questions.ts

export type Question = {
  id: number;
  section: string;
  type: "mcq" | "text" | "rating" | "multi";
  text: string;
  options?: string[];
  min?: number;
  max?: number;
};

export const questions: Question[] = [
  {
    id: 1, section: "A", type: "mcq",
    text: "Complete the numerical sequence: 4, 11, 25, 53, 109, [ ? ]",
    options: ["217", "221", "225", "219"]
  },
  {
    id: 2, section: "A", type: "mcq",
    text: "Tanker A mixes milk and water in the ratio 5:1, and Tanker B in the ratio 3:1. Equal volumes are blended. What is the resulting ratio of milk to water?",
    options: ["8:2", "19:5", "17:7", "15:4"]
  },
  {
    id: 3, section: "A", type: "mcq",
    text: "A solar pump discharges 4,800 litres in 4 hours. Its efficiency declines by 25%. How much water will it discharge in 3 hours?",
    options: ["2,700 L", "3,000 L", "2,400 L", "3,600 L"]
  },
  {
    id: 4, section: "A", type: "mcq",
    text: "If 2x + 3y = 48 and x/y = 3/2, what is x + y?",
    options: ["18", "20", "24", "30"]
  },
  {
    id: 5, section: "A", type: "mcq",
    text: "A student averages 65% across four tests of 100 marks each. What score is needed on the fifth test to achieve a 70% overall average?",
    options: ["80%", "85%", "90%", "95%"]
  },
  {
    id: 6, section: "A", type: "mcq",
    text: "A train 180 metres long travels at 54 km/h and completely crosses a platform in 24 seconds. What is the platform's length?",
    options: ["160 m", "180 m", "200 m", "220 m"]
  },
  {
    id: 7, section: "A", type: "mcq",
    text: "Goods are marked 40% above cost and sold at a 15% discount on the marked price. What is the net profit percentage?",
    options: ["25%", "22%", "19%", "18%"]
  },
  {
    id: 8, section: "B", type: "mcq",
    text: "All microprocessors are digital circuits. Some digital circuits require cooling fans. Which conclusion necessarily follows?",
    options: [
      "Some microprocessors require cooling fans",
      "No microprocessors require cooling fans",
      "Either A or B must hold true",
      "Neither conclusion follows under any condition"
    ]
  },
  {
    id: 9, section: "B", type: "mcq",
    text: "If STABLE is encoded as TVCDMF using alternating letter advances of +1 and +2, how is METRIC represented?",
    options: ["NGVUJE", "NFVTJD", "NGUVKE", "NFUSID"]
  },
  {
    id: 10, section: "B", type: "mcq",
    text: "Five students Aarav, Bhavna, Chetan, Divya and Esha sit in a row. Aarav is immediately right of Bhavna. Divya is directly between Chetan and Esha. Chetan sits at the extreme left. Who occupies the centre seat?",
    options: ["Divya", "Esha", "Bhavna", "Aarav"]
  },
  {
    id: 11, section: "B", type: "mcq",
    text: "Smartphones distract pupils during classroom study; therefore, a blanket ban will immediately increase board examination pass rates by 25%. Identify the vulnerable unstated assumption.",
    options: [
      "Exam performance is governed solely or predominantly by in-school smartphone availability",
      "Handheld devices carry valid classroom learning tools",
      "Board examinations test conceptual competence",
      "School staff possess sufficient equipment to audit devices"
    ]
  },
  {
    id: 12, section: "B", type: "mcq",
    text: "P @ Q means P is the father of Q; P # Q means P is the sister of Q; P * Q means P is the brother of Q. Which formulation verifies M is the paternal aunt of T?",
    options: ["M # K @ T", "M @ K # T", "M * K @ T", "K @ M # T"]
  },
  {
    id: 13, section: "B", type: "mcq",
    text: "Which number group violates the relationship shared by the others?",
    options: ["(2, 8, 16)", "(3, 27, 81)", "(4, 64, 256)", "(5, 125, 500)"]
  },
  {
    id: 14, section: "B", type: "mcq",
    text: "Every Alpha is a Beta, and no Beta is a Gamma. Which statement is unconditionally true?",
    options: [
      "No Alpha is a Gamma",
      "Some Gammas are Alphas",
      "All Betas are Alphas",
      "No Betas are Alphas"
    ]
  },
  {
    id: 15, section: "C", type: "mcq",
    text: "A Hydrilla plant is placed at varying distances from a light source. The rate of oxygen bubbles is recorded. What is the independent variable?",
    options: [
      "Oxygen bubbles per minute",
      "Distance between lamp and beaker",
      "Water temperature",
      "Photosynthetic surface area"
    ]
  },
  {
    id: 16, section: "C", type: "mcq",
    text: "Sugar dissolves faster in water at 60°C than at 20°C without stirring. What is the fundamental reason?",
    options: [
      "Sugar crystals contract",
      "Higher thermal energy increases molecular kinetic energy and collision frequency",
      "Water molecules expand significantly",
      "Gravity acts with less force on warm solutions"
    ]
  },
  {
    id: 17, section: "C", type: "mcq",
    text: "To test whether biochar accelerates seed germination, how should the control group be configured?",
    options: [
      "Biochar soil under 24-hour illumination",
      "Soil without biochar under identical moisture, soil type and temperature",
      "Fertilized soil with reduced irrigation",
      "High-moisture sand in shade"
    ]
  },
  {
    id: 18, section: "C", type: "mcq",
    text: "Three identical 4-ohm resistors are connected to a constant 12V source, first in series and then in parallel. How does total power in the parallel configuration compare?",
    options: [
      "3 times greater",
      "6 times greater",
      "9 times greater",
      "Identical"
    ]
  },
  {
    id: 19, section: "C", type: "mcq",
    text: "Equal-mass lead at 90°C (specific heat 0.13 J/g°C) and aluminium at 20°C (0.90 J/g°C) reach equilibrium in an insulated calorimeter. Where will the final temperature lie?",
    options: [
      "Exactly 55°C",
      "Significantly closer to 20°C",
      "Significantly closer to 90°C",
      "Above 90°C"
    ]
  },
  {
    id: 20, section: "C", type: "mcq",
    text: "A coastal station records a sudden, steep decline in barometric pressure over three hours. What is the most reliable inference?",
    options: [
      "A persistent dry high-pressure cold wave",
      "A developing low-pressure system potentially bringing turbulent squalls",
      "A sudden reduction in tidal height",
      "Rapid saturation with elemental nitrogen"
    ]
  },
  {
    id: 21, section: "C", type: "mcq",
    text: "In a Mendelian cross TT × tt, F1 plants self-pollinate. What proportion of F2 plants will be tall?",
    options: ["25%", "50%", "75%", "100%"]
  },
  {
    id: 22, section: "D", type: "mcq",
    text: "Automated diagnostic systems process millions of records quickly, while clinical judgment uses human perception and medical history. What is the primary conclusion?",
    options: [
      "Hospitals will become obsolete",
      "Clinicians must abandon technology",
      "Computational speed and human empathy have complementary roles",
      "Digital health records are unreliable"
    ]
  },
  {
    id: 23, section: "D", type: "mcq",
    text: "The historical evidence was tenuous, prompting scholars to defer publication. What does tenuous mean?",
    options: [
      "Incontrovertible",
      "Fragile and insubstantial",
      "Vastly complex",
      "Deeply revered"
    ]
  },
  {
    id: 24, section: "D", type: "mcq",
    text: "Complete the analogy: CONSTITUTION : AMENDMENT :: LEGISLATION : ?",
    options: ["Revision / Amendment", "Judiciary", "Election", "Preamble"]
  },
  {
    id: 25, section: "D", type: "mcq",
    text: "Despite unexpected fiscal deficits, the municipal council remained ______, refusing to halt hospital construction.",
    options: ["Indifferent", "Resolute", "Complacent", "Vacillating"]
  },
  {
    id: 26, section: "D", type: "mcq",
    text: "Identify the statement containing an internal logical contradiction.",
    options: [
      "The desert receives minimal rainfall, forcing flora to adapt",
      "She authored an entirely unanimous solo opinion on the committee draft",
      "Urbanisation frequently increases demand for renewable electricity",
      "Monsoon downpours disrupted road logistics"
    ]
  },
  {
    id: 27, section: "D", type: "mcq",
    text: "Rearrange these fragments into a coherent sentence: (1) through disciplined practice (2) complex algebraic principles (3) can be mastered (4) any motivated student (5) by",
    options: [
      "(2)-(3)-(5)-(4)-(1)",
      "(4)-(1)-(3)-(2)-(5)",
      "(1)-(5)-(2)-(4)-(3)",
      "(2)-(1)-(4)-(3)-(5)"
    ]
  },
  {
    id: 28, section: "D", type: "mcq",
    text: "Which headline conveys objective factual reporting?",
    options: [
      "City Corporation Sensibly Modernises Outdated Bus Terminus",
      "Municipal Transit Fleet Adds 40 Electric Vehicles to Suburban Routes",
      "Belated Transit Upgrade Finally Delivers Inadequate Commuter Relief",
      "Transformative Transit Revolution Leaves Critics Stunned"
    ]
  },
  {
    id: 29, section: "E", type: "mcq",
    text: "A square sheet is folded vertically and then upward horizontally. A triangular notch is punched at the closed folded corner. What pattern emerges when unfolded?",
    options: [
      "A rectangular slot at the outer right border",
      "A central diamond-shaped aperture",
      "Two triangular holes on opposing margins",
      "Four triangular cut-outs at external corners"
    ]
  },
  {
    id: 30, section: "E", type: "text",
    text: "The source PDF cuts off this question after: On a standard cubic die, opposite faces sum to 7. If Face 1 is positioned on the top and Face 2 directly faces the observer, ... Please flag for correction before publishing."
  },
  {
    id: 31, section: "E", type: "mcq",
    text: "A 3×3×3 wooden cube is painted on all external surfaces and cut into 27 unit cubes. How many cubes have paint on exactly two faces?",
    options: ["6 cubes", "8 cubes", "12 cubes", "16 cubes"]
  },
  {
    id: 32, section: "E", type: "mcq",
    text: "A cone is cut horizontally, parallel to its base, halfway up its height. What shape is the newly exposed face?",
    options: ["Circle", "Ellipse", "Parabola", "Triangle"]
  },
  {
    id: 33, section: "E", type: "mcq",
    text: "At exactly 3:40 PM, what is the smaller angle between the clock hands?",
    options: ["120°", "130°", "140°", "150°"]
  },
  {
    id: 34, section: "E", type: "mcq",
    text: "A person walks 20 metres North, 15 metres right, 20 metres right again, and finally 10 metres left. What is the final direction and straight-line distance from the starting point?",
    options: [
      "25 metres, East",
      "35 metres, North-East",
      "15 metres, South",
      "25 metres, North"
    ]
  },
  {
    id: 35, section: "E", type: "mcq",
    text: "A floor plan is viewed in a wall mirror against the North wall. What happens to East-West orientation?",
    options: [
      "East and West invert sides",
      "North and South invert depth while East-West stays consistent",
      "All directions rotate 90° clockwise",
      "The room appears upside-down"
    ]
  },
  {
    id: 36, section: "F", type: "mcq",
    text: "A cloth bag enterprise has fixed monthly rent of ₹30,000. Each bag costs ₹15 and sells for ₹25. How many bags must be sold to break even?",
    options: ["2,000 bags", "2,500 bags", "3,000 bags", "4,000 bags"]
  },
  {
    id: 37, section: "F", type: "mcq",
    text: "On an invoice of ₹50,000, compare a flat 10% discount with successive 5% and 5% discounts.",
    options: [
      "Flat discount saves ₹125 more",
      "Successive discounts save ₹250 more",
      "Both yield identical savings",
      "Flat discount saves ₹500 more"
    ]
  },
  {
    id: 38, section: "F", type: "mcq",
    text: "An electric van costs ₹4,00,000 more but saves ₹80,000 annually. What is the payback period?",
    options: ["3 years", "4 years", "5 years", "6.5 years"]
  },
  {
    id: 39, section: "F", type: "mcq",
    text: "Inflation is 6% and a savings deposit earns 4% nominal interest. What happens to purchasing power after one year?",
    options: [
      "Increases approximately 2%",
      "Decreases approximately 2%",
      "Remains completely protected",
      "Increases exactly 10%"
    ]
  },
  {
    id: 40, section: "F", type: "mcq",
    text: "Product Alpha has revenue ₹60,000 and direct costs ₹20,000. Product Beta has revenue ₹1,00,000 and direct costs ₹60,000. Which has the higher profit margin?",
    options: [
      "Alpha (66.7%)",
      "Beta (60.0%)",
      "Equal margins",
      "Beta (40.0%)"
    ]
  },
  {
    id: 41, section: "F", type: "mcq",
    text: "Company A invests ₹1,00,000 and receives ₹1,20,000 after a year. Company B invests ₹2,00,000 and receives ₹2,30,000. Which has the higher ROI?",
    options: [
      "Company A with 20% ROI",
      "Company B with 30% ROI",
      "Company B with 15% ROI",
      "Both have identical ROI"
    ]
  },
  {
    id: 42, section: "F", type: "text",
    text: "A budget of ₹80,000 is divided between Equipment and Marketing. At least ₹30,000 must go to Marketing and ₹40,000 to Equipment. What is the maximum possible Marketing expenditure? The PDF only shows options ₹30,000 and ₹40,000."
  },
  {
    id: 43, section: "G", type: "text",
    text: "Millions of coconut husks and shells are discarded as agricultural waste. Propose 3 distinct, original, practical and eco-friendly uses outside simple fuel burning."
  },
  {
    id: 44, section: "G", type: "text",
    text: "A school on a narrow street experiences severe 30-minute vehicle gridlock every morning. Suggest 2 operational solutions that do not require road demolition or widening."
  },
  {
    id: 45, section: "H", type: "rating",
    min: 1, max: 5,
    text: "I enjoy assembling, taking apart or repairing mechanical devices, tools and electronics. (R)"
  },
  {
    id: 46, section: "H", type: "rating",
    min: 1, max: 5,
    text: "I like conducting scientific investigations, solving theoretical puzzles or coding algorithms. (I)"
  },
  {
    id: 47, section: "H", type: "rating",
    min: 1, max: 5,
    text: "I express myself through creative writing, visual design, sketching, theatre or music. (A)"
  },
  {
    id: 48, section: "H", type: "rating",
    min: 1, max: 5,
    text: "I find satisfaction in teaching others, volunteering, counselling peers or healthcare work. (S)"
  },
  {
    id: 49, section: "H", type: "rating",
    min: 1, max: 5,
    text: "I enjoy leading teams, pitching entrepreneurial ideas, debating and negotiating. (E)"
  },
  {
    id: 50, section: "H", type: "rating",
    min: 1, max: 5,
    text: "I enjoy maintaining structured spreadsheets, auditing accounts and organising data. (C)"
  },
  {
    id: 51, section: "I", type: "multi",
    text: "Study and learning habits: select all that apply.",
    options: [
      "I study consistently throughout the term",
      "I prefer deep, independent problem solving",
      "I learn best through discussions and groups",
      "I enjoy hands-on practical experiments"
    ]
  },
  {
    id: 52, section: "J", type: "multi",
    text: "Future academic pathways of curiosity: select all that apply.",
    options: [
      "Science and Engineering (PCM / Tech)",
      "Medical, Life Sciences and Healthcare (PCB)",
      "Commerce, Accountancy, Banking and Management",
      "Humanities, Law, Journalism, Civil Services and Design"
    ]
  }
];