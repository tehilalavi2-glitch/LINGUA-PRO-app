import type { ListeningLesson, ReadingPassage } from '../types/lingua';

export const LISTENING_LESSONS: ListeningLesson[] = [
  {
    id: 'lis-1',
    title: 'Morning routine before work',
    format: 'Audio Lesson',
    difficulty: 'Beginner',
    durationLabel: '0:45',
    summary: 'Follow a calm morning schedule using Present Simple verbs and time prepositions.',
    transcript:
      'Every weekday I wake up at half past six. First I open the window to let in cool morning air. Then I wash my face, prepare a cup of warm tea, and read ten English words from my notebook. At seven thirty I pack my lunch, check my schedule, and walk calmly to the bus stop on the corner.',
    keyWords: ['weekday', 'prepare', 'schedule', 'corner'],
    questions: [
      {
        id: 'lis-1-q1',
        question: 'What time does the speaker wake up on weekdays?',
        options: ['At six o’clock', 'At half past six', 'At seven thirty', 'At eight o’clock'],
        correctIndex: 1,
        explanation: 'The transcript states: "Every weekday I wake up at half past six."',
      },
      {
        id: 'lis-1-q2',
        question: 'What does the speaker read after making tea?',
        options: ['The newspaper', 'Ten English words', 'An email', 'A long story'],
        correctIndex: 1,
        explanation: 'The speaker reads ten English words from a notebook.',
      },
    ],
  },
  {
    id: 'lis-2',
    title: 'At the train station desk',
    format: 'Dialogue',
    difficulty: 'Elementary',
    durationLabel: '0:55',
    summary: 'A practical conversation asking about departure time, platform number, and luggage.',
    transcript:
      'Passenger: Excuse me, does the next train to Brighton leave from platform three? Clerk: No, it departs from platform five today because of a short delay on the main line. Passenger: Thank you. When does it arrive? Clerk: It arrives at eleven twenty. Please keep your ticket ready and place heavy luggage near the door.',
    keyWords: ['platform', 'departs', 'delay', 'luggage'],
    questions: [
      {
        id: 'lis-2-q1',
        question: 'Which platform does the train depart from today?',
        options: ['Platform two', 'Platform three', 'Platform four', 'Platform five'],
        correctIndex: 3,
        explanation: 'The clerk says it departs from platform five today.',
      },
      {
        id: 'lis-2-q2',
        question: 'Why was the platform changed?',
        options: ['Bad weather', 'A short delay on the main line', 'Too many passengers', 'A broken door'],
        correctIndex: 1,
        explanation: 'There is a short delay on the main line.',
      },
    ],
  },
  {
    id: 'lis-3',
    title: 'The borrowed umbrella',
    format: 'Short Story',
    difficulty: 'Intermediate',
    durationLabel: '1:10',
    summary: 'A short narrative about kindness, memory, and keeping promises.',
    transcript:
      'Last Thursday evening a sudden rain caught Daniel outside the public library. He had forgotten his coat and stood quietly under the narrow roof. A moment later an older neighbor walked out, smiled, and offered him a spare dark umbrella. "Return it whenever you pass the bakery on Friday," she said. Although the rain ended before midnight, Daniel carefully dried the umbrella, folded the fabric neatly, and brought it back the next morning with a grateful note.',
    keyWords: ['neighbor', 'spare', 'fabric', 'grateful'],
    questions: [
      {
        id: 'lis-3-q1',
        question: 'Where did Daniel stand when the rain started?',
        options: ['Inside the bakery', 'Outside the public library', 'At the harbor', 'In his hallway'],
        correctIndex: 1,
        explanation: 'He stood outside the public library under the narrow roof.',
      },
      {
        id: 'lis-3-q2',
        question: 'What did Daniel do before returning the umbrella?',
        options: ['He painted it', 'He left it wet', 'He dried and folded it neatly', 'He lent it to a friend'],
        correctIndex: 2,
        explanation: 'He dried the umbrella, folded the fabric neatly, and added a grateful note.',
      },
    ],
  },
  {
    id: 'lis-4',
    title: 'Pronunciation focus: do, does, and word endings',
    format: 'Vocabulary Pronunciation',
    difficulty: 'Beginner',
    durationLabel: '0:40',
    summary: 'Listen carefully to clear consonant endings and the rhythm of short questions.',
    transcript:
      'Repeat slowly with clear endings: Does she work? Does he study? Do they listen? Routine. Schedule. Library. Quiet. Ingredient. Comfortable. Passenger. Notice how the final sound of each word stays sharp without rushing.',
    keyWords: ['routine', 'schedule', 'library', 'ingredient'],
    questions: [
      {
        id: 'lis-4-q1',
        question: 'Which auxiliary is used with "she" and "he" in the lesson?',
        options: ['Do', 'Does', 'Did', 'Are'],
        correctIndex: 1,
        explanation: 'The lesson practices "Does she work?" and "Does he study?"',
      },
    ],
  },
  {
    id: 'lis-5',
    title: 'Building durable study habits offline',
    format: 'Audio Lesson',
    difficulty: 'Advanced',
    durationLabel: '1:25',
    summary: 'Understand why short focused offline sessions outperform long distracted marathons.',
    transcript:
      'Consistent language improvement rarely depends on expensive tools or constant internet access. In fact, removing distractions allows deeper concentration. When a learner reviews ten carefully chosen words each morning, writes three original sentences, and reads a single passage without notifications, memory connections strengthen steadily. Over twelve weeks, small daily commitments accumulate into genuine fluency and calm confidence.',
    keyWords: ['consistent', 'concentration', 'commitments', 'accumulate'],
    questions: [
      {
        id: 'lis-5-q1',
        question: 'What benefit does removing distractions provide?',
        options: ['Faster internet', 'Deeper concentration', 'More advertisements', 'Longer lessons'],
        correctIndex: 1,
        explanation: 'Removing distractions allows deeper concentration.',
      },
      {
        id: 'lis-5-q2',
        question: 'How long is the timeframe mentioned for small commitments to accumulate?',
        options: ['Two days', 'Three weeks', 'Twelve weeks', 'Two years'],
        correctIndex: 2,
        explanation: 'The lesson mentions "Over twelve weeks".',
      },
    ],
  },
];

export const READING_PASSAGES: ReadingPassage[] = [
  {
    id: 'read-1',
    title: 'A quiet bakery on Oak Street',
    format: 'Short Story',
    difficulty: 'Beginner',
    estimatedMinutes: 2,
    body: [
      'Every morning at five o’clock, Martin opens the wooden door of his small bakery on Oak Street. The neighborhood is still silent, and a cool breeze moves along the empty hallway between the shops.',
      'He turns on the ovens and arranges fresh ingredients on the clean table. First he prepares simple whole-wheat bread using a family recipe from his grandfather. By seven o’clock, a warm flavor fills the entire corner.',
      'Neighbors stop by before work to greet him. Martin knows every regular customer by name and keeps one extra loaf ready for an older relative who walks down slowly at nine.',
    ],
    vocabulary: [
      { word: 'breeze', meaning: 'A gentle, light wind' },
      { word: 'ingredients', meaning: 'Foods used to prepare a dish' },
      { word: 'recipe', meaning: 'Written instructions for cooking' },
      { word: 'relative', meaning: 'A member of your family' },
    ],
    questions: [
      {
        id: 'r1-q1',
        question: 'When does Martin open his bakery?',
        options: ['At four o’clock', 'At five o’clock', 'At seven o’clock', 'At nine o’clock'],
        correctIndex: 1,
        explanation: 'The first sentence states he opens at five o’clock.',
      },
      {
        id: 'r1-q2',
        question: 'Where did Martin get his bread recipe?',
        options: ['From a website', 'From a neighbor', 'From his grandfather', 'From a school book'],
        correctIndex: 2,
        explanation: 'He uses a family recipe from his grandfather.',
      },
    ],
  },
  {
    id: 'read-2',
    title: 'Planning a calm weekend trip',
    format: 'Dialogue',
    difficulty: 'Elementary',
    estimatedMinutes: 3,
    body: [
      'Hannah: Do you have a simple itinerary for our weekend near the harbor?',
      'Sam: Yes. We depart by train on Friday morning and arrive at noon. I checked the route, and we do not need to transfer.',
      'Hannah: That sounds peaceful. Should we carry heavy luggage?',
      'Sam: Let us pack lightly—only warm cotton clothing, a wool scarf, and one notebook each. If we feel tired after the commute, we can rest in the quiet courtyard near the park.',
    ],
    vocabulary: [
      { word: 'itinerary', meaning: 'A detailed travel plan' },
      { word: 'harbor', meaning: 'A safe water area for boats' },
      { word: 'transfer', meaning: 'Change from one train or bus to another' },
      { word: 'courtyard', meaning: 'An open space surrounded by walls' },
    ],
    questions: [
      {
        id: 'r2-q1',
        question: 'Do Hannah and Sam need to transfer trains?',
        options: ['Yes, twice', 'Yes, once', 'No, it is a direct route', 'They travel by boat'],
        correctIndex: 2,
        explanation: 'Sam says they do not need to transfer.',
      },
      {
        id: 'r2-q2',
        question: 'How much luggage do they plan to bring?',
        options: ['Three large suitcases', 'Light bags with simple essentials', 'Only food', 'No bags at all'],
        correctIndex: 1,
        explanation: 'Sam suggests packing lightly with clothes, a scarf, and notebooks.',
      },
    ],
  },
  {
    id: 'read-3',
    title: 'Asking for directions politely',
    format: 'Everyday Conversation',
    difficulty: 'Beginner',
    estimatedMinutes: 2,
    body: [
      'Visitor: Excuse me. Does this street lead directly to the community library?',
      'Resident: Almost. Walk straight until you reach the crossroads, then turn right past the pharmacy. You will see a stone courtyard on your left side.',
      'Visitor: Thank you very much. How long does it take on foot?',
      'Resident: About eight minutes if you walk at a relaxed pace. Have a pleasant afternoon!',
    ],
    vocabulary: [
      { word: 'crossroads', meaning: 'Where two or more roads meet' },
      { word: 'community', meaning: 'People sharing a neighborhood' },
      { word: 'pace', meaning: 'Speed of walking or moving' },
    ],
    questions: [
      {
        id: 'r3-q1',
        question: 'Where should the visitor turn right?',
        options: ['Before the bridge', 'At the crossroads past the pharmacy', 'Inside the library', 'Near the harbor'],
        correctIndex: 1,
        explanation: 'Walk straight to the crossroads, then turn right past the pharmacy.',
      },
    ],
  },
  {
    id: 'read-4',
    title: 'How spaced repetition strengthens memory',
    format: 'Educational Passage',
    difficulty: 'Intermediate',
    estimatedMinutes: 4,
    body: [
      'Many learners try to memorize fifty words in a single evening, only to forget forty of them three days later. This happens because human memory fades rapidly when information is not revisited at the right moment.',
      'Spaced repetition solves this problem using a simple rule: review difficult items sooner, and review well-known items later. Each time you recall a word accurately after a short delay, the memory trace becomes stronger and stays accessible for a longer interval.',
      'This method works entirely with calm daily discipline. Ten minutes of active recall every day builds far stronger vocabulary than hours of passive reading once a week.',
    ],
    vocabulary: [
      { word: 'rapidly', meaning: 'Very quickly' },
      { word: 'interval', meaning: 'A period of time between two events' },
      { word: 'active recall', meaning: 'Testing yourself from memory instead of rereading' },
    ],
    questions: [
      {
        id: 'r4-q1',
        question: 'Which items should be reviewed sooner according to spaced repetition?',
        options: ['Easy mastered words', 'Difficult items', 'Longest words only', 'Words from last year'],
        correctIndex: 1,
        explanation: 'Difficult items return sooner; well-known items return later.',
      },
      {
        id: 'r4-q2',
        question: 'Why is daily active recall better than passive weekly reading?',
        options: ['It uses more battery', 'It builds stronger memory connections', 'It skips grammar', 'It avoids writing'],
        correctIndex: 1,
        explanation: 'Recalling actively after a delay strengthens the memory trace.',
      },
    ],
  },
  {
    id: 'read-5',
    title: 'Caring for portable audio devices offline',
    format: 'Informational Text',
    difficulty: 'Intermediate',
    estimatedMinutes: 3,
    body: [
      'A portable offline player can last for years with simple care. First, avoid draining the battery completely every day; charging between twenty and eighty percent supports long-term battery health.',
      'Second, organize audio lessons and personal backups in clearly named folders on device storage. Keeping at least fifteen percent of free storage helps the system open files quickly and record voice notes smoothly.',
      'Finally, create a local backup copy of your study database each month so your progress survives device resets or upgrades without relying on cloud accounts.',
    ],
    vocabulary: [
      { word: 'storage', meaning: 'Available space for saving files' },
      { word: 'backup', meaning: 'A safe extra copy of important data' },
      { word: 'reliable', meaning: 'Working consistently without failure' },
    ],
    questions: [
      {
        id: 'r5-q1',
        question: 'How much free storage is recommended for smooth performance?',
        options: ['At least 1%', 'At least 5%', 'At least 15%', 'At least 90%'],
        correctIndex: 2,
        explanation: 'Keeping at least fifteen percent free storage helps open files quickly.',
      },
    ],
  },
  {
    id: 'read-6',
    title: 'The value of slow, focused craftsmanship',
    format: 'Longer Passage',
    difficulty: 'Advanced',
    estimatedMinutes: 5,
    body: [
      'In a noisy world filled with instant alerts, quiet patience has become an uncommon strength. Whether someone learns a spoken language, builds wooden furniture, or restores an old clock, lasting quality grows from small, repeated corrections.',
      'Consider a carpenter who shapes a single table drawer. She does not guess the measurements and hope the pieces fit. Instead, she measures twice, checks the balance of the wood against natural humidity, and adjusts each corner gently until it slides smoothly.',
      'Learning English follows an identical principle. When you read an entire passage carefully, notice why a sentence uses "does" instead of "do", and rewrite one weak paragraph with sharper vocabulary, you build reliable skill that remains with you permanently.',
      'Real fluency is rarely loud or hurried. It looks like steady clarity: knowing what you want to say, choosing the right structure, and pausing with confidence before you speak.',
    ],
    vocabulary: [
      { word: 'craftsmanship', meaning: 'Skillful, careful making of quality work' },
      { word: 'identical', meaning: 'Exactly the same' },
      { word: 'permanently', meaning: 'Lasting for a very long time without disappearing' },
      { word: 'clarity', meaning: 'Being clear and easy to understand' },
    ],
    questions: [
      {
        id: 'r6-q1',
        question: 'What comparison does the author use to explain learning English?',
        options: ['A sprinter running fast', 'A carpenter carefully fitting a drawer', 'A pilot flying in fog', 'A chef boiling water'],
        correctIndex: 1,
        explanation: 'The passage compares careful language study to a carpenter measuring and adjusting wood.',
      },
      {
        id: 'r6-q2',
        question: 'According to the author, what does real fluency look like?',
        options: ['Speaking as fast as possible', 'Never making any pause', 'Steady clarity and confidence', 'Memorizing slang only'],
        correctIndex: 2,
        explanation: 'The final paragraph describes fluency as steady clarity and confidence.',
      },
    ],
  },
];
