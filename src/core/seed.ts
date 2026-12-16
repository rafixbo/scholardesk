import type {
  AppState, Card, Deck, FocusSession, MockAttempt, MockQuestion, MockTest, Note, TaskItem,
} from './types';
import { addDays, dateKey, DAY_MS } from './utils';

type CardSeed = [front: string, back: string, tags: string, dueOffset: number, interval: number, ease: number, reps: number, lapses: number];

const CARD_SEEDS: Record<string, CardSeed[]> = {
  physics: [
    ['What is the SI unit of momentum?', 'kg·m/s', 'mechanics;units', -2, 6, 2.5, 2, 0],
    ['State Newton\'s second law in equation form.', 'F = ma (net force equals mass times acceleration)', 'mechanics', -1, 15, 2.6, 3, 0],
    ['At what launch angle is projectile range maximum (level ground)?', '45 degrees', 'projectile', 0, 1, 2.36, 1, 1],
    ['Formula for centripetal acceleration?', 'a = v^2 / r, directed toward the centre', 'circular-motion', 0, 6, 2.5, 2, 0],
    ['What does the area under a velocity-time graph represent?', 'Displacement', 'kinematics;graphs', 1, 21, 2.7, 4, 0],
    ['Power of a lens of focal length 25 cm?', 'P = 1 / f(m) = 1 / 0.25 = +4 dioptres (convex)', 'optics', 2, 6, 2.4, 2, 1],
    ['Wave speed, frequency and wavelength relation?', 'v = f × λ', 'waves', 3, 30, 2.8, 5, 0],
    ['Period of a simple pendulum?', 'T = 2π√(L/g)', 'shm', 5, 1, 2.5, 1, 0],
    ['Condition for total internal reflection?', 'Light travels from denser to rarer medium and incidence angle exceeds the critical angle', 'optics', 7, 0, 2.5, 0, 0],
  ],
  chemistry: [
    ['pH of a 0.01 mol/L HCl solution?', 'pH = -log(0.01) = 2', 'acids;ph', -3, 6, 2.5, 2, 0],
    ['How many moles are in 8 g of methane (CH4)?', 'Molar mass 16 g/mol, so 8/16 = 0.5 mol', 'mole', -1, 15, 2.6, 3, 0],
    ['Oxidation number of sulfur in H2SO4?', '+6', 'redox', 0, 1, 2.3, 1, 2],
    ['Which gas is evolved when zinc reacts with dilute HCl?', 'Hydrogen (H2)', 'reactions', 0, 6, 2.5, 2, 0],
    ['Hybridisation of carbon in ethene?', 'sp2', 'organic', 1, 21, 2.7, 4, 0],
    ['General formula of alkanes?', 'CnH2n+2', 'organic', 2, 6, 2.5, 2, 0],
    ['What is Avogadro\'s number?', '6.022 × 10^23 particles per mole', 'mole;constants', 4, 30, 2.8, 5, 0],
    ['Why is ammonia a base in water?', 'It accepts a proton from water, forming NH4+ and OH-', 'acids', 6, 1, 2.4, 1, 1],
    ['Electron configuration of Fe2+?', '[Ar] 3d6', 'periodic-table', 8, 0, 2.5, 0, 0],
  ],
  biology: [
    ['Which organelle produces most ATP in aerobic respiration?', 'Mitochondrion', 'cell', -2, 6, 2.5, 2, 0],
    ['Net ATP yield of glycolysis per glucose?', '2 ATP (net), plus 2 NADH', 'respiration', 0, 15, 2.6, 3, 1],
    ['Where does the light-dependent reaction occur?', 'Thylakoid membrane of the chloroplast', 'photosynthesis', 0, 1, 2.36, 1, 0],
    ['What pairs with adenine in DNA?', 'Thymine (A-T, two hydrogen bonds)', 'genetics', 1, 6, 2.5, 2, 0],
    ['Function of ribosomes?', 'Protein synthesis (translation)', 'cell', 2, 21, 2.7, 4, 0],
    ['Which blood cells carry oxygen?', 'Red blood cells (erythrocytes), via haemoglobin', 'human-physiology', 3, 6, 2.5, 2, 0],
    ['Mendel\'s law of segregation in one line?', 'Allele pairs separate during gamete formation, so each gamete carries one allele', 'genetics', 5, 30, 2.8, 5, 0],
    ['Enzyme that unwinds DNA during replication?', 'Helicase', 'genetics', 6, 1, 2.4, 1, 1],
    ['What is the powerhouse product of the Calvin cycle?', 'Glyceraldehyde-3-phosphate (G3P), used to build glucose', 'photosynthesis', 9, 0, 2.5, 0, 0],
  ],
  math: [
    ['Derivative of ln(x)?', '1/x', 'calculus', -1, 6, 2.5, 2, 0],
    ['Integral of 1/x dx?', 'ln|x| + C', 'calculus', 0, 15, 2.6, 3, 0],
    ['sin^2θ + cos^2θ = ?', '1', 'trigonometry', 0, 1, 2.5, 1, 0],
    ['Roots of x^2 - 5x + 6 = 0?', 'x = 2 and x = 3', 'algebra', 1, 6, 2.5, 2, 0],
    ['Sum of first n natural numbers?', 'n(n+1)/2', 'series', 2, 21, 2.7, 4, 0],
    ['If f(x) = x^3, what is f\'(2)?', 'f\'(x) = 3x^2, so f\'(2) = 12', 'calculus', 3, 6, 2.4, 2, 1],
    ['Value of log2(32)?', '5', 'logarithms', 4, 30, 2.8, 5, 0],
    ['Slope of a line perpendicular to y = 2x + 1?', '-1/2', 'coordinate-geometry', 6, 1, 2.5, 1, 0],
    ['Number of ways to arrange 5 distinct books?', '5! = 120', 'permutation', 10, 0, 2.5, 0, 0],
  ],
  english: [
    ['Synonym of "candid"?', 'Frank, honest', 'vocabulary', -4, 6, 2.5, 2, 0],
    ['Antonym of "scarce"?', 'Abundant', 'vocabulary', 0, 15, 2.6, 3, 0],
    ['Correct form: He ___ to school every day. (go)', 'goes', 'grammar', 0, 1, 2.5, 1, 0],
    ['What is a metaphor?', 'A figure of speech describing one thing as another, without "like" or "as"', 'literature', 1, 6, 2.5, 2, 1],
    ['Passive voice of "She wrote a letter"?', 'A letter was written by her', 'grammar', 2, 21, 2.7, 4, 0],
    ['Meaning of the idiom "break the ice"?', 'To ease initial social awkwardness and start conversation', 'idioms', 3, 6, 2.5, 2, 0],
    ['Past participle of "choose"?', 'chosen', 'grammar', 5, 30, 2.8, 5, 0],
    ['One-word substitution: a person who loves books?', 'Bibliophile', 'vocabulary', 7, 1, 2.4, 1, 1],
    ['Correct spelling: occassion or occasion?', 'occasion', 'spelling', 11, 0, 2.5, 0, 0],
  ],
};

function q(id: string, prompt: string, choices: string[], answerIndex: number, explanation: string): MockQuestion {
  return { id, prompt, choices, answerIndex, explanation };
}

function buildTests(now: number): MockTest[] {
  return [
    {
      id: 'test-physics-1', title: 'Physics Chapter Test: Mechanics and Waves', subject: 'Physics', createdAt: addDays(now, -12),
      questions: [
        q('pq1', 'The SI unit of momentum is:', ['kg·m/s', 'kg·m/s^2', 'N·m', 'J/s'], 0, 'Momentum p = mv, so kg × m/s.'),
        q('pq2', 'A projectile launched at 45 degrees has maximum:', ['Height', 'Range on level ground', 'Speed', 'Flight time'], 1, 'Range R = u^2 sin(2θ)/g is maximum when sin(2θ) = 1, i.e. θ = 45 degrees.'),
        q('pq3', 'If a wave has frequency 50 Hz and wavelength 4 m, its speed is:', ['12.5 m/s', '54 m/s', '200 m/s', '0.08 m/s'], 2, 'v = fλ = 50 × 4 = 200 m/s.'),
        q('pq4', 'The period of a pendulum of length L is:', ['2π√(g/L)', '2π√(L/g)', 'π√(L/g)', '2πL/g'], 1, 'Standard SHM result T = 2π√(L/g).'),
        q('pq5', 'Work done by a 10 N force moving an object 5 m in its direction is:', ['2 J', '15 J', '50 J', '0.5 J'], 2, 'W = Fs = 10 × 5 = 50 J.'),
        q('pq6', 'Ohm\'s law states:', ['V = IR', 'P = VI only', 'I = V^2/R', 'R = V×I'], 0, 'Voltage equals current times resistance at constant temperature.'),
        q('pq7', 'The power of a convex lens of focal length 50 cm is:', ['+0.5 D', '+2 D', '-2 D', '+5 D'], 1, 'P = 1/0.5 = +2 dioptres.'),
        q('pq8', 'Kinetic energy of a 2 kg mass moving at 3 m/s is:', ['3 J', '6 J', '9 J', '18 J'], 2, 'KE = ½mv^2 = 0.5 × 2 × 9 = 9 J.'),
        q('pq9', 'Which quantity is a scalar?', ['Velocity', 'Force', 'Speed', 'Acceleration'], 2, 'Speed has magnitude only.'),
        q('pq10', 'Acceleration due to gravity near Earth\'s surface is approximately:', ['1.6 m/s^2', '9.8 m/s^2', '11.2 m/s^2', '6.67 m/s^2'], 1, 'g ≈ 9.8 m/s^2.'),
      ],
    },
    {
      id: 'test-chemistry-1', title: 'Chemistry Chapter Test: Mole and Acids', subject: 'Chemistry', createdAt: addDays(now, -9),
      questions: [
        q('cq1', 'pH of 0.001 mol/L HCl is:', ['1', '2', '3', '11'], 2, 'pH = -log(10^-3) = 3.'),
        q('cq2', 'Molar mass of CO2 is:', ['28 g/mol', '32 g/mol', '44 g/mol', '12 g/mol'], 2, '12 + 2×16 = 44 g/mol.'),
        q('cq3', 'Oxidation number of oxygen in H2O2 is:', ['-2', '-1', '0', '+1'], 1, 'Peroxides have oxygen at -1.'),
        q('cq4', 'General formula of alkenes is:', ['CnH2n+2', 'CnH2n', 'CnH2n-2', 'CnHn'], 1, 'Alkenes have one double bond: CnH2n.'),
        q('cq5', 'Which is a strong acid?', ['CH3COOH', 'H2CO3', 'HCl', 'NH4OH'], 2, 'HCl fully dissociates in water.'),
        q('cq6', 'Number of moles in 18 g of water is:', ['0.5', '1', '2', '18'], 1, 'Molar mass of water is 18 g/mol.'),
        q('cq7', 'Hybridisation of carbon in methane is:', ['sp', 'sp2', 'sp3', 'sp3d'], 2, 'Four sigma bonds: sp3, tetrahedral.'),
        q('cq8', 'Gas evolved when calcium carbonate reacts with dilute HCl:', ['O2', 'H2', 'CO2', 'Cl2'], 2, 'Carbonates release CO2 with acids.'),
        q('cq9', 'Atomic number equals the number of:', ['Neutrons', 'Protons', 'Nucleons', 'Isotopes'], 1, 'Atomic number Z counts protons.'),
      ],
    },
    {
      id: 'test-math-1', title: 'Higher Math Chapter Test: Calculus Basics', subject: 'Higher Math', createdAt: addDays(now, -6),
      questions: [
        q('mq1', 'Derivative of x^4 is:', ['x^3', '4x^3', '4x^4', 'x^5/5'], 1, 'Power rule: d/dx x^n = nx^(n-1).'),
        q('mq2', 'Integral of cos(x) dx is:', ['sin(x) + C', '-sin(x) + C', 'tan(x) + C', '-cos(x) + C'], 0, 'Derivative of sin(x) is cos(x).'),
        q('mq3', 'If log10(x) = 2, then x =', ['20', '100', '102', '1000'], 1, '10^2 = 100.'),
        q('mq4', 'Roots of x^2 - 9 = 0 are:', ['3 only', '-3 only', '3 and -3', '9 and -9'], 2, 'x^2 = 9 gives x = ±3.'),
        q('mq5', 'sin(90 degrees) equals:', ['0', '1/2', '√3/2', '1'], 3, 'Sine peaks at 1 at 90 degrees.'),
        q('mq6', 'Sum of angles of a triangle is:', ['90 degrees', '180 degrees', '270 degrees', '360 degrees'], 1, 'Euclidean triangle angle sum.'),
        q('mq7', 'If f(x) = 2x + 3, then f(4) =', ['8', '11', '14', '7'], 1, '2×4 + 3 = 11.'),
        q('mq8', 'Value of 0! is:', ['0', '1', 'Undefined', '-1'], 1, 'By definition 0! = 1.'),
        q('mq9', 'Slope of the line 3x + y = 6 is:', ['3', '-3', '1/3', '6'], 1, 'Rewrite as y = -3x + 6.'),
      ],
    },
  ];
}

function attemptFor(test: MockTest, id: string, startedAt: number, wrongIndexes: number[]): MockAttempt {
  const answers = test.questions.map((question, i) =>
    wrongIndexes.includes(i) ? (question.answerIndex + 1) % question.choices.length : question.answerIndex,
  );
  const score = answers.filter((a, i) => a === test.questions[i]?.answerIndex).length;
  return {
    id, testId: test.id, startedAt, finishedAt: startedAt + 18 * 60 * 1000,
    answers, score, total: test.questions.length,
  };
}

export function createSeedState(now: number): AppState {
  const deckDefs: [string, string, string, string][] = [
    ['deck-physics', 'Physics', 'Mechanics, waves, optics and modern physics for HSC.', '#2563eb'],
    ['deck-chemistry', 'Chemistry', 'Physical, inorganic and organic chemistry essentials.', '#059669'],
    ['deck-biology', 'Biology', 'Cell biology, genetics and human physiology.', '#16a34a'],
    ['deck-math', 'Higher Math', 'Algebra, trigonometry and calculus practice.', '#7c3aed'],
    ['deck-english', 'English', 'Grammar, vocabulary and literature terms.', '#d97706'],
  ];
  const decks: Deck[] = deckDefs.map(([id, name, description, color], i) => ({
    id, name, description, color, createdAt: addDays(now, -30 + i),
  }));

  const deckKeyById: Record<string, string> = {
    'deck-physics': 'physics', 'deck-chemistry': 'chemistry', 'deck-biology': 'biology',
    'deck-math': 'math', 'deck-english': 'english',
  };
  const cards: Card[] = [];
  for (const deck of decks) {
    const seeds = CARD_SEEDS[deckKeyById[deck.id] as string] ?? [];
    seeds.forEach(([front, back, tags, dueOffset, interval, ease, reps, lapses], i) => {
      cards.push({
        id: `card-${deckKeyById[deck.id]}-${i + 1}`,
        deckId: deck.id,
        front, back,
        tags: tags.split(';'),
        dueAt: addDays(now, dueOffset),
        intervalDays: interval,
        ease, repetitions: reps, lapses,
        createdAt: addDays(now, -25 + i),
        updatedAt: addDays(now, Math.min(0, dueOffset - interval)),
      });
    });
  }

  const notes: Note[] = [
    {
      id: 'note-physics-formulas', title: 'Physics formula sheet',
      body: 'Q: Formula for kinetic energy?\nA: KE = 1/2 mv^2\nCentripetal force :: F = mv^2/r toward the centre\nThe SI unit of power is {{watt}}.\nQ: Lens formula?\nA: 1/f = 1/v - 1/u (sign convention dependent)',
      tags: ['physics', 'formulas'], createdAt: addDays(now, -20), updatedAt: addDays(now, -2), pinned: true,
    },
    {
      id: 'note-chemistry-mole', title: 'Mole concept notes',
      body: 'Mole :: amount containing 6.022 x 10^23 particles\nQ: How to find moles from mass?\nA: n = mass / molar mass\nMolar volume of a gas at STP is {{22.4 L}}.',
      tags: ['chemistry', 'mole'], createdAt: addDays(now, -18), updatedAt: addDays(now, -3), pinned: true,
    },
    {
      id: 'note-biology-cell', title: 'Cell organelles revision',
      body: 'Mitochondrion :: site of aerobic respiration and ATP production\nQ: Which organelle controls cell activities?\nA: Nucleus\nPhotosynthesis takes place in the {{chloroplast}}.',
      tags: ['biology', 'cell'], createdAt: addDays(now, -15), updatedAt: addDays(now, -4), pinned: false,
    },
    {
      id: 'note-math-calculus', title: 'Calculus quick rules',
      body: 'Q: Derivative of e^x?\nA: e^x\nChain rule :: derivative of f(g(x)) is f\'(g(x)) times g\'(x)\nIntegral of sin(x) is {{-cos(x) + C}}.',
      tags: ['math', 'calculus'], createdAt: addDays(now, -14), updatedAt: addDays(now, -1), pinned: false,
    },
    {
      id: 'note-english-grammar', title: 'Grammar traps',
      body: 'Q: When do we use "fewer" instead of "less"?\nA: Fewer for countable nouns, less for uncountable\nTheir :: possessive form of they\nThe past tense of "teach" is {{taught}}.',
      tags: ['english', 'grammar'], createdAt: addDays(now, -10), updatedAt: addDays(now, -5), pinned: false,
    },
    {
      id: 'note-exam-plan', title: 'Exam revision plan',
      body: 'Rotate one science subject per focus block. Finish due cards before starting a new chapter. Take one mock test every second day and review every wrong answer the same evening.',
      tags: ['planning'], createdAt: addDays(now, -7), updatedAt: addDays(now, -1), pinned: true,
    },
  ];

  const taskDefs: [string, string, string | undefined, number | undefined, TaskItem['priority'], boolean][] = [
    ['task-1', 'Revise projectile motion numericals', 'Physics', -1, 'high', false],
    ['task-2', 'Finish organic chemistry naming worksheet', 'Chemistry', 0, 'high', false],
    ['task-3', 'Read genetics chapter and make cards', 'Biology', 0, 'medium', false],
    ['task-4', 'Practise 20 integration problems', 'Higher Math', 1, 'high', false],
    ['task-5', 'Write a paragraph on climate change', 'English', 1, 'medium', false],
    ['task-6', 'Review wrong answers from physics mock', 'Physics', 2, 'medium', false],
    ['task-7', 'Memorise periodic table groups 1 and 2', 'Chemistry', 3, 'low', false],
    ['task-8', 'Complete due flashcards for today', undefined, 0, 'high', true],
    ['task-9', 'Submit biology diagram homework', 'Biology', -2, 'medium', true],
    ['task-10', 'Plan next week study timetable', undefined, 4, 'low', false],
  ];
  const tasks: TaskItem[] = taskDefs.map(([id, title, subject, dueOffset, priority, done], i) => {
    const task: TaskItem = {
      id, title, priority, done, createdAt: addDays(now, -6 + (i % 4)),
    };
    if (subject !== undefined) task.subject = subject;
    if (dueOffset !== undefined) task.dueAt = addDays(now, dueOffset);
    if (done) task.completedAt = addDays(now, dueOffset ?? 0);
    return task;
  });

  const subjects = ['Physics', 'Chemistry', 'Biology', 'Higher Math', 'English'];
  const sessions: FocusSession[] = [];
  let sessionNo = 0;
  for (let daysAgo = 13; daysAgo >= 0; daysAgo--) {
    if (daysAgo === 9) continue; // one rest day in the fortnight
    const blocks = daysAgo % 3 === 0 ? 2 : 1;
    for (let b = 0; b < blocks; b++) {
      sessionNo += 1;
      const startedAt = now - daysAgo * DAY_MS - (blocks - b) * 2 * 60 * 60 * 1000;
      const planned = b === 0 ? 25 : 50;
      const completed = !(daysAgo === 6 && b === 0);
      sessions.push({
        id: `session-${sessionNo}`,
        startedAt,
        endedAt: startedAt + planned * 60 * 1000,
        plannedMinutes: planned,
        actualMinutes: completed ? planned : 12,
        mode: 'focus',
        subject: subjects[(daysAgo + b) % subjects.length] ?? 'Physics',
        completed,
      });
    }
    if (daysAgo % 4 === 0) {
      sessionNo += 1;
      const startedAt = now - daysAgo * DAY_MS - 30 * 60 * 1000;
      sessions.push({
        id: `session-${sessionNo}`, startedAt, endedAt: startedAt + 5 * 60 * 1000,
        plannedMinutes: 5, actualMinutes: 5, mode: 'break', completed: true,
      });
    }
  }

  const tests = buildTests(now);
  const attempts: MockAttempt[] = [
    attemptFor(tests[0] as MockTest, 'attempt-1', addDays(now, -5), [2, 6]),
    attemptFor(tests[1] as MockTest, 'attempt-2', addDays(now, -3), [0, 4, 7]),
    attemptFor(tests[2] as MockTest, 'attempt-3', addDays(now, -1), [5]),
  ];

  return {
    version: 1,
    decks, cards, notes, tasks, sessions, tests, attempts,
    settings: {
      theme: 'dark',
      dailyGoalCards: 30,
      focusMinutes: 25,
      breakMinutes: 5,
      examDate: dateKey(addDays(now, 120)),
      name: 'Student',
    },
  };
}
