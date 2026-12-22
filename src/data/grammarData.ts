import type { GrammarTopic, Exercise } from '../types/lingua';

function ex(
  id: string,
  topicId: string,
  stage: Exercise['stage'],
  type: Exercise['type'],
  prompt: string,
  correctAnswer: string,
  explanation: string,
  difficulty: Exercise['difficulty'],
  extra: Partial<Pick<Exercise, 'options' | 'words' | 'acceptedAnswers' | 'incorrectPart' | 'hint'>> = {}
): Exercise {
  return {
    id,
    topicId,
    stage,
    type,
    prompt,
    correctAnswer,
    acceptedAnswers: extra.acceptedAnswers ?? [correctAnswer],
    explanation,
    difficulty,
    ...extra,
  };
}

export const GRAMMAR_TOPICS: GrammarTopic[] = [
  {
    id: 'subject-pronouns',
    number: 1,
    title: 'Subject pronouns',
    difficulty: 'Beginner',
    summary: 'Replace a noun subject with I, you, he, she, it, we, or they.',
    explanation: [
      'A subject pronoun tells us who or what performs the action of the verb.',
      'Use "he" for one man or boy, "she" for one woman or girl, "it" for one object/animal/place, "we" for you plus others, and "they" for plural people or things.',
    ],
    positiveExamples: [
      { label: 'Singular', sentence: 'He reads every morning.' },
      { label: 'Plural', sentence: 'They study together in the library.' },
    ],
    negativeExamples: [
      { label: 'Singular', sentence: 'She does not live here.' },
      { label: 'Plural', sentence: 'We do not waste time.' },
    ],
    questionExamples: [
      { label: 'Singular', sentence: 'Is it ready?' },
      { label: 'Plural', sentence: 'Do they understand the rule?' },
    ],
    commonMistakes: [
      { wrong: 'My brother, he works in a bank.', right: 'My brother works in a bank.', explanation: 'Do not repeat the subject with both a noun and a pronoun.' },
      { wrong: 'Me am ready.', right: 'I am ready.', explanation: 'Use the subject pronoun "I", not the object pronoun "me", before a verb.' },
    ],
    exercises: [
      ex('sp-1', 'subject-pronouns', 'guided', 'multiple-choice', '___ is my English teacher. (Mr. Cohen)', 'He', 'Use "He" for one male person as the subject.', 'Beginner', { options: ['He', 'She', 'It', 'They'] }),
      ex('sp-2', 'subject-pronouns', 'guided', 'fill-blank', 'Sarah and I are ready. ___ will leave soon.', 'We', 'A group including "I" is replaced by "We".', 'Beginner', { acceptedAnswers: ['We', 'we'] }),
      ex('sp-3', 'subject-pronouns', 'independent', 'correct-mistake', 'Fix the mistake: "Her lives near the station."', 'She lives near the station.', 'Use subject pronoun "She" instead of possessive/object "Her".', 'Beginner', { incorrectPart: 'Her', acceptedAnswers: ['She lives near the station.', 'She lives near the station'] }),
      ex('sp-4', 'subject-pronouns', 'mini-test', 'choose-verb', 'Choose the correct pronoun: "The books are heavy. ___ are on the table."', 'They', 'Plural objects are replaced by "They", not "It".', 'Beginner', { options: ['It', 'They', 'Them', 'He'] }),
    ],
  },
  {
    id: 'to-be',
    number: 2,
    title: 'To be',
    difficulty: 'Beginner',
    summary: 'Master am, is, and are in statements, negatives, and questions.',
    explanation: [
      'The verb "to be" links the subject to a description, identity, age, feeling, or location.',
      'Use: I am · He/She/It is · You/We/They are.',
    ],
    positiveExamples: [
      { label: 'I', sentence: 'I am focused today.' },
      { label: 'Plural', sentence: 'The rooms are bright and quiet.' },
    ],
    negativeExamples: [
      { label: 'Third person', sentence: 'It is not expensive.' },
      { label: 'Plural', sentence: 'They are not late.' },
    ],
    questionExamples: [
      { label: 'Inversion', sentence: 'Are you comfortable?' },
      { label: 'Third person', sentence: 'Is she at home?' },
    ],
    commonMistakes: [
      { wrong: 'She are very polite.', right: 'She is very polite.', explanation: 'Singular third-person subjects take "is".' },
      { wrong: 'Do you are happy?', right: 'Are you happy?', explanation: 'Never add "do/does" with the verb "to be". Move am/is/are before the subject.' },
    ],
    exercises: [
      ex('tb-1', 'to-be', 'guided', 'choose-verb', 'The students ___ in the classroom.', 'are', 'Plural subject "students" takes "are".', 'Beginner', { options: ['am', 'is', 'are', 'be'] }),
      ex('tb-2', 'to-be', 'guided', 'affirmative-to-negative', 'Make negative: "This lesson is difficult."', 'This lesson is not difficult.', 'Add "not" directly after "is".', 'Beginner', { acceptedAnswers: ['This lesson is not difficult.', "This lesson isn't difficult.", 'This lesson is not difficult', "This lesson isn't difficult"] }),
      ex('tb-3', 'to-be', 'independent', 'statement-to-question', 'Make a question: "David is ready."', 'Is David ready?', 'Move "is" in front of the subject to form a question.', 'Beginner', { acceptedAnswers: ['Is David ready?', 'Is David ready'] }),
      ex('tb-4', 'to-be', 'mini-test', 'correct-mistake', 'Fix the mistake: "I is tired after work."', 'I am tired after work.', 'The subject "I" always takes "am" in the present.', 'Beginner', { incorrectPart: 'is', acceptedAnswers: ['I am tired after work.', 'I am tired after work'] }),
    ],
  },
  {
    id: 'have-has',
    number: 3,
    title: 'Have and has',
    difficulty: 'Beginner',
    summary: 'Show possession and obligations with have (I/you/we/they) and has (he/she/it).',
    explanation: [
      'Use "have" with I, you, we, they, and plural nouns.',
      'Use "has" with he, she, it, and singular nouns. After "do/does/did", always return to base form "have".',
    ],
    positiveExamples: [
      { label: 'Base', sentence: 'We have two notebooks.' },
      { label: '3rd singular', sentence: 'He has a clear voice.' },
    ],
    negativeExamples: [
      { label: '3rd singular', sentence: 'She does not have a car.' },
      { label: 'Plural', sentence: 'They do not have extra time.' },
    ],
    questionExamples: [
      { label: 'Do', sentence: 'Do you have a pen?' },
      { label: 'Does', sentence: 'Does the device have enough storage?' },
    ],
    commonMistakes: [
      { wrong: 'He have a new phone.', right: 'He has a new phone.', explanation: 'Third-person singular subjects take "has" in affirmative sentences.' },
      { wrong: 'Does she has a sister?', right: 'Does she have a sister?', explanation: 'After "does", always use the base verb "have".' },
    ],
    exercises: [
      ex('hh-1', 'have-has', 'guided', 'choose-verb', 'My sister ___ three English dictionaries.', 'has', 'Singular subject "My sister" takes "has".', 'Beginner', { options: ['have', 'has', 'having', 'is have'] }),
      ex('hh-2', 'have-has', 'guided', 'correct-mistake', 'Fix: "Does he has time today?"', 'Does he have time today?', 'Use base verb "have" after "does".', 'Beginner', { incorrectPart: 'has', acceptedAnswers: ['Does he have time today?', 'Does he have time today'] }),
      ex('hh-3', 'have-has', 'independent', 'fill-blank', 'I ___ an important meeting at ten.', 'have', 'Subject "I" takes "have".', 'Beginner', { acceptedAnswers: ['have'] }),
      ex('hh-4', 'have-has', 'mini-test', 'affirmative-to-negative', 'Make negative: "She has a bicycle."', 'She does not have a bicycle.', 'Use "does not + have" for third-person singular negative.', 'Elementary', { acceptedAnswers: ['She does not have a bicycle.', "She doesn't have a bicycle.", 'She does not have a bicycle', "She doesn't have a bicycle"] }),
    ],
  },
  {
    id: 'present-simple',
    number: 4,
    title: 'Present Simple',
    difficulty: 'Beginner',
    summary: 'Describe habits, routines, schedules, and general facts.',
    explanation: [
      'Use Present Simple for actions that happen regularly, permanent situations, and general truths.',
      'Time expressions often used: always, usually, often, sometimes, every day, on Mondays.',
    ],
    positiveExamples: [
      { label: 'Fact', sentence: 'Water boils at 100 degrees Celsius.' },
      { label: 'Routine', sentence: 'I walk to work every morning.' },
    ],
    negativeExamples: [
      { label: 'Routine', sentence: 'He does not drink coffee at night.' },
    ],
    questionExamples: [
      { label: 'Habit', sentence: 'Do you study every evening?' },
    ],
    commonMistakes: [
      { wrong: 'I am go to school every day.', right: 'I go to school every day.', explanation: 'Do not put "am/is/are" before a regular Present Simple verb.' },
    ],
    exercises: [
      ex('ps-1', 'present-simple', 'guided', 'multiple-choice', 'The train ___ at 8:00 AM every weekday.', 'leaves', 'Schedules use Present Simple; singular "train" takes -s.', 'Beginner', { options: ['leave', 'leaves', 'is leave', 'leaving'] }),
      ex('ps-2', 'present-simple', 'independent', 'sentence-order', 'Arrange the words in order:', 'I study English every day.', 'Subject + verb + object + time expression.', 'Beginner', { words: ['every day.', 'English', 'I', 'study'], acceptedAnswers: ['I study English every day.', 'I study English every day'] }),
      ex('ps-3', 'present-simple', 'mini-test', 'correct-mistake', 'Fix: "They are live in a quiet street."', 'They live in a quiet street.', 'Remove "are" before a Present Simple action verb.', 'Beginner', { incorrectPart: 'are', acceptedAnswers: ['They live in a quiet street.', 'They live in a quiet street'] }),
    ],
  },
  {
    id: 'present-simple-affirmative',
    number: 5,
    title: 'Present Simple affirmative',
    difficulty: 'Beginner',
    summary: 'Add -s, -es, or -ies correctly for he, she, and it.',
    explanation: [
      'With I, you, we, they: use the base verb (work, read, watch).',
      'With he, she, it: add -s (works), -es after -ch/-sh/-ss/-x/-o (watches, goes), or change consonant+y to -ies (studies).',
    ],
    positiveExamples: [
      { label: '-s', sentence: 'He plays chess on Fridays.' },
      { label: '-es', sentence: 'She watches the news quietly.' },
      { label: '-ies', sentence: 'David studies ten new words daily.' },
    ],
    negativeExamples: [
      { label: 'Contrast', sentence: 'They do not add -s to the verb.' },
    ],
    questionExamples: [
      { label: 'Check', sentence: 'Does your brother study here?' },
    ],
    commonMistakes: [
      { wrong: 'She study hard for exams.', right: 'She studies hard for exams.', explanation: 'Consonant + y becomes -ies with he/she/it.' },
    ],
    exercises: [
      ex('psa-1', 'present-simple-affirmative', 'guided', 'choose-verb', 'My teacher ___ every essay carefully.', 'checks', 'Singular subject takes -s.', 'Beginner', { options: ['check', 'checks', 'checking', 'checkes'] }),
      ex('psa-2', 'present-simple-affirmative', 'guided', 'fill-blank', 'He ___ (wash) the car every Sunday.', 'washes', 'Verbs ending in -sh take -es.', 'Elementary', { acceptedAnswers: ['washes'] }),
      ex('psa-3', 'present-simple-affirmative', 'independent', 'fill-blank', 'She ___ (carry) a heavy notebook to class.', 'carries', 'Consonant + y changes to -ies.', 'Elementary', { acceptedAnswers: ['carries'] }),
      ex('psa-4', 'present-simple-affirmative', 'mini-test', 'correct-mistake', 'Fix: "He watch TV after dinner."', 'He watches TV after dinner.', 'Add -es after -ch for third-person singular.', 'Beginner', { incorrectPart: 'watch', acceptedAnswers: ['He watches TV after dinner.', 'He watches TV after dinner'] }),
    ],
  },
  {
    id: 'present-simple-negative',
    number: 6,
    title: 'Present Simple negative',
    difficulty: 'Beginner',
    summary: 'Form accurate negatives with do not (don’t) and does not (doesn’t).',
    explanation: [
      'Use "do not / don’t + base verb" for I, you, we, they.',
      'Use "does not / doesn’t + base verb" for he, she, it. Do NOT keep -s on the main verb!',
    ],
    positiveExamples: [
      { label: 'Base', sentence: 'He likes tea.' },
    ],
    negativeExamples: [
      { label: 'He/She/It', sentence: 'He does not like coffee.' },
      { label: 'Plural', sentence: 'We do not travel in winter.' },
    ],
    questionExamples: [
      { label: 'Check', sentence: 'Do you not agree?' },
    ],
    commonMistakes: [
      { wrong: 'She doesn’t likes cold weather.', right: 'She doesn’t like cold weather.', explanation: 'After "doesn’t", always use the base verb without -s.' },
      { wrong: 'He don’t know the answer.', right: 'He doesn’t know the answer.', explanation: 'Use "doesn’t" with he, she, and it.' },
    ],
    exercises: [
      ex('psn-1', 'present-simple-negative', 'guided', 'affirmative-to-negative', 'Make negative: "He works on Saturdays."', 'He does not work on Saturdays.', 'Use "does not" and drop the -s from "works".', 'Beginner', { acceptedAnswers: ['He does not work on Saturdays.', "He doesn't work on Saturdays.", 'He does not work on Saturdays', "He doesn't work on Saturdays"] }),
      ex('psn-2', 'present-simple-negative', 'independent', 'correct-mistake', 'Fix: "She don’t speak French."', 'She doesn’t speak French.', 'Third-person singular requires "doesn’t / does not".', 'Beginner', { incorrectPart: "don't", acceptedAnswers: ["She doesn't speak French.", 'She does not speak French.', "She doesn’t speak French.", 'She does not speak French'] }),
      ex('psn-3', 'present-simple-negative', 'mini-test', 'choose-verb', 'Tom ___ drive to the city.', "doesn't", 'Singular subject Tom uses "doesn’t".', 'Beginner', { options: ["don't", "doesn't", "isn't", 'not'] }),
    ],
  },
  {
    id: 'present-simple-questions',
    number: 7,
    title: 'Present Simple questions',
    difficulty: 'Elementary',
    summary: 'Ask clear yes/no questions using Do/Does + subject + base verb.',
    explanation: [
      'Pattern: Do / Does + subject + base verb + rest of sentence?',
      'Always remove the -s from the main verb because "does" already carries the third-person marker.',
    ],
    positiveExamples: [
      { label: 'Statement', sentence: 'They read newspapers.' },
    ],
    negativeExamples: [
      { label: 'Short no', sentence: 'No, they do not.' },
    ],
    questionExamples: [
      { label: 'Do', sentence: 'Do they read newspapers?' },
      { label: 'Does', sentence: 'Does Anna speak English clearly?' },
    ],
    commonMistakes: [
      { wrong: 'Does he works here?', right: 'Does he work here?', explanation: 'Drop -s on the main verb after "Does".' },
    ],
    exercises: [
      ex('psq-1', 'present-simple-questions', 'guided', 'statement-to-question', 'Turn into a question: "You enjoy quiet music."', 'Do you enjoy quiet music?', 'Place "Do" before "you".', 'Elementary', { acceptedAnswers: ['Do you enjoy quiet music?', 'Do you enjoy quiet music'] }),
      ex('psq-2', 'present-simple-questions', 'independent', 'statement-to-question', 'Turn into a question: "She opens the shop at eight."', 'Does she open the shop at eight?', 'Place "Does" first and use base verb "open".', 'Elementary', { acceptedAnswers: ['Does she open the shop at eight?', 'Does she open the shop at eight'] }),
      ex('psq-3', 'present-simple-questions', 'mini-test', 'sentence-order', 'Order the question:', 'Does your friend live nearby?', 'Does + subject + base verb + adverb?', 'Elementary', { words: ['nearby?', 'live', 'your friend', 'Does'], acceptedAnswers: ['Does your friend live nearby?', 'Does your friend live nearby'] }),
    ],
  },
  {
    id: 'do-does',
    number: 8,
    title: 'Do and does',
    difficulty: 'Beginner',
    summary: 'Decide accurately between do and does in questions, negatives, and emphasis.',
    explanation: [
      'Use DO with: I, you, we, they, and plural nouns.',
      'Use DOES with: he, she, it, and singular nouns (my father, the bus, David).',
    ],
    positiveExamples: [
      { label: 'Do', sentence: 'Yes, I do.' },
      { label: 'Does', sentence: 'Yes, she does.' },
    ],
    negativeExamples: [
      { label: 'Do not', sentence: 'They do not need help.' },
      { label: 'Does not', sentence: 'It does not require Wi-Fi.' },
    ],
    questionExamples: [
      { label: 'Does', sentence: 'Does this player support MP3?' },
      { label: 'Do', sentence: 'Do both headphones work?' },
    ],
    commonMistakes: [
      { wrong: 'Do your teacher give homework?', right: 'Does your teacher give homework?', explanation: '"Your teacher" is singular (he/she), so use "Does".' },
      { wrong: 'Does the children play outside?', right: 'Do the children play outside?', explanation: '"Children" is plural, so use "Do".' },
    ],
    exercises: [
      ex('dd-1', 'do-does', 'guided', 'choose-verb', '___ your brother live in Haifa?', 'Does', '"Your brother" is singular (he) → Does.', 'Beginner', { options: ['Do', 'Does', 'Is', 'Are'] }),
      ex('dd-2', 'do-does', 'guided', 'choose-verb', '___ your parents travel often?', 'Do', '"Your parents" is plural (they) → Do.', 'Beginner', { options: ['Do', 'Does', 'Is', 'Are'] }),
      ex('dd-3', 'do-does', 'independent', 'fill-blank', 'My phone ___ not have internet access.', 'does', 'Singular subject "My phone" (it) takes "does".', 'Beginner', { acceptedAnswers: ['does', 'Does'] }),
      ex('dd-4', 'do-does', 'mini-test', 'correct-mistake', 'Fix: "Do this bus stop near the hospital?"', 'Does this bus stop near the hospital?', 'Singular "this bus" requires "Does".', 'Elementary', { incorrectPart: 'Do', acceptedAnswers: ['Does this bus stop near the hospital?', 'Does this bus stop near the hospital'] }),
    ],
  },
  {
    id: 'wh-questions',
    number: 9,
    title: 'WH questions',
    difficulty: 'Elementary',
    summary: 'Form open questions with Who, What, Where, When, Why, Which, and How.',
    explanation: [
      'Pattern: WH-word + do/does (or am/is/are) + subject + base verb?',
      'Use Where for place, When for time, Why for reason, What for things, Who for people, and How for method/manner.',
    ],
    positiveExamples: [
      { label: 'Answer', sentence: 'I study in the evening.' },
    ],
    negativeExamples: [
      { label: 'Contrast', sentence: 'Do not forget the auxiliary verb do/does.' },
    ],
    questionExamples: [
      { label: 'When', sentence: 'When do you study?' },
      { label: 'Where', sentence: 'Where does he keep his notes?' },
    ],
    commonMistakes: [
      { wrong: 'Where you live?', right: 'Where do you live?', explanation: 'Add the auxiliary verb "do" before the subject.' },
    ],
    exercises: [
      ex('wh-1', 'wh-questions', 'guided', 'wh-question', '___ does the lesson begin? (At 9:00 AM)', 'When', 'Use "When" to ask about time.', 'Beginner', { options: ['Where', 'When', 'Who', 'Why'] }),
      ex('wh-2', 'wh-questions', 'independent', 'wh-question', 'Complete: "___ do you study every morning?" (In the library)', 'Where', 'Use "Where" to ask about location.', 'Beginner', { acceptedAnswers: ['Where', 'where'] }),
      ex('wh-3', 'wh-questions', 'mini-test', 'correct-mistake', 'Fix: "What time she arrives?"', 'What time does she arrive?', 'Insert "does" and use the base verb "arrive".', 'Elementary', { incorrectPart: 'she arrives', acceptedAnswers: ['What time does she arrive?', 'What time does she arrive'] }),
    ],
  },
  {
    id: 'adverbs-of-frequency',
    number: 10,
    title: 'Adverbs of frequency',
    difficulty: 'Elementary',
    summary: 'Place always, usually, often, sometimes, rarely, and never in the right spot.',
    explanation: [
      'Place frequency adverbs BEFORE a regular verb: "I always check my notes."',
      'Place frequency adverbs AFTER the verb "to be": "She is usually early."',
    ],
    positiveExamples: [
      { label: 'Before verb', sentence: 'We often practice speaking aloud.' },
      { label: 'After to be', sentence: 'He is never rude.' },
    ],
    negativeExamples: [
      { label: 'Negative', sentence: 'Do not use "not" with "never" (avoid double negatives).' },
    ],
    questionExamples: [
      { label: 'Question', sentence: 'How often do you review old words?' },
    ],
    commonMistakes: [
      { wrong: 'I drink always water.', right: 'I always drink water.', explanation: 'Place "always" before the main verb "drink".' },
    ],
    exercises: [
      ex('af-1', 'adverbs-of-frequency', 'guided', 'sentence-order', 'Order the words:', 'He is always on time.', 'Frequency adverb comes after "is".', 'Elementary', { words: ['on time.', 'always', 'He', 'is'], acceptedAnswers: ['He is always on time.', 'He is always on time'] }),
      ex('af-2', 'adverbs-of-frequency', 'independent', 'correct-mistake', 'Fix: "She reads usually before bed."', 'She usually reads before bed.', 'Frequency adverbs go before the regular verb.', 'Elementary', { incorrectPart: 'reads usually', acceptedAnswers: ['She usually reads before bed.', 'She usually reads before bed'] }),
      ex('af-3', 'adverbs-of-frequency', 'mini-test', 'multiple-choice', 'Choose the natural sentence:', 'They rarely miss a lesson.', 'Place "rarely" before the main verb "miss".', 'Elementary', { options: ['They miss rarely a lesson.', 'They rarely miss a lesson.', 'Rarely miss they a lesson.'] }),
    ],
  },
  {
    id: 'prepositions',
    number: 11,
    title: 'Prepositions',
    difficulty: 'Elementary',
    summary: 'Use in, on, and at accurately for time and place.',
    explanation: [
      'Time: AT for exact times (at 7:00), ON for days/dates (on Monday), IN for months/years/parts of day (in June, in the morning).',
      'Place: AT for specific points (at the door), ON for surfaces (on the desk), IN for enclosed spaces (in the box).',
    ],
    positiveExamples: [
      { label: 'Time', sentence: 'We meet on Friday at four o’clock.' },
      { label: 'Place', sentence: 'The notebook is on the wooden shelf.' },
    ],
    negativeExamples: [
      { label: 'Note', sentence: 'Do not use in/on/at before "every", "last", or "next".' },
    ],
    questionExamples: [
      { label: 'Place', sentence: 'Is your key in your pocket?' },
    ],
    commonMistakes: [
      { wrong: 'I have a test in Tuesday.', right: 'I have a test on Tuesday.', explanation: 'Use "on" with days of the week.' },
    ],
    exercises: [
      ex('pr-1', 'prepositions', 'guided', 'multiple-choice', 'The train arrives ___ 6:30 PM.', 'at', 'Exact clock times take "at".', 'Beginner', { options: ['in', 'on', 'at', 'by'] }),
      ex('pr-2', 'prepositions', 'independent', 'fill-blank', 'My birthday is ___ October.', 'in', 'Months take the preposition "in".', 'Beginner', { acceptedAnswers: ['in'] }),
      ex('pr-3', 'prepositions', 'mini-test', 'correct-mistake', 'Fix: "See you at Monday morning."', 'See you on Monday morning.', 'Days (even with morning/evening) take "on".', 'Elementary', { incorrectPart: 'at', acceptedAnswers: ['See you on Monday morning.', 'See you on Monday morning'] }),
    ],
  },
  {
    id: 'articles',
    number: 12,
    title: 'Articles',
    difficulty: 'Elementary',
    summary: 'Choose between a, an, the, and zero article with confidence.',
    explanation: [
      'Use "a" before consonant SOUNDS (a book, a university) and "an" before vowel SOUNDS (an apple, an hour).',
      'Use "the" when both speaker and listener know which specific thing is meant.',
    ],
    positiveExamples: [
      { label: 'Sound', sentence: 'It takes an hour to finish.' },
      { label: 'Specific', sentence: 'Please close the door.' },
    ],
    negativeExamples: [
      { label: 'Zero', sentence: 'I enjoy quiet music. (general, no "the")' },
    ],
    questionExamples: [
      { label: 'Check', sentence: 'Do you have an umbrella?' },
    ],
    commonMistakes: [
      { wrong: 'He bought a orange.', right: 'He bought an orange.', explanation: '"Orange" begins with a vowel sound → "an".' },
    ],
    exercises: [
      ex('ar-1', 'articles', 'guided', 'choose-verb', 'She waited for ___ hour outside.', 'an', '"Hour" has a silent h, so it starts with a vowel sound.', 'Elementary', { options: ['a', 'an', 'the', 'no article'] }),
      ex('ar-2', 'articles', 'independent', 'fill-blank', 'He is reading ___ useful book about memory.', 'a', '"Useful" starts with a /j/ consonant sound → "a".', 'Intermediate', { acceptedAnswers: ['a'] }),
      ex('ar-3', 'articles', 'mini-test', 'correct-mistake', 'Fix: "I need a advice."', 'I need some advice.', '"Advice" is uncountable; do not use "a/an".', 'Intermediate', { incorrectPart: 'a advice', acceptedAnswers: ['I need some advice.', 'I need advice.', 'I need some advice', 'I need advice'] }),
    ],
  },
  {
    id: 'countable-uncountable',
    number: 13,
    title: 'Countable and uncountable nouns',
    difficulty: 'Intermediate',
    summary: 'Use much/many, little/few, and is/are properly with nouns.',
    explanation: [
      'Countable nouns have plural forms (book → books) and use "many", "a few", and plural verbs.',
      'Uncountable nouns (water, information, advice, furniture, luggage) have NO plural -s and take singular verbs with "much" or "a little".',
    ],
    positiveExamples: [
      { label: 'Countable', sentence: 'How many pages did you read?' },
      { label: 'Uncountable', sentence: 'This information is very helpful.' },
    ],
    negativeExamples: [
      { label: 'Uncountable', sentence: 'We do not have much time.' },
    ],
    questionExamples: [
      { label: 'Quantity', sentence: 'How much water do you need?' },
    ],
    commonMistakes: [
      { wrong: 'I have many informations.', right: 'I have a lot of information.', explanation: '"Information" is uncountable and never takes -s.' },
    ],
    exercises: [
      ex('cu-1', 'countable-uncountable', 'guided', 'multiple-choice', 'How ___ luggage are you carrying?', 'much', '"Luggage" is uncountable → use "much".', 'Intermediate', { options: ['many', 'much', 'few', 'a'] }),
      ex('cu-2', 'countable-uncountable', 'independent', 'correct-mistake', 'Fix: "The furniture are new."', 'The furniture is new.', '"Furniture" is uncountable and takes singular "is".', 'Intermediate', { incorrectPart: 'are', acceptedAnswers: ['The furniture is new.', 'The furniture is new'] }),
      ex('cu-3', 'countable-uncountable', 'mini-test', 'fill-blank', 'Only a ___ students stayed after class.', 'few', 'Countable plural noun "students" uses "few".', 'Intermediate', { acceptedAnswers: ['few'] }),
    ],
  },
  {
    id: 'past-simple',
    number: 14,
    title: 'Past Simple',
    difficulty: 'Elementary',
    summary: 'Talk about completed past actions with regular (-ed), irregular verbs, and did.',
    explanation: [
      'Use Past Simple for finished actions at a specific past time (yesterday, last week, in 2020).',
      'Questions and negatives use DID / DID NOT + BASE VERB: "Did you finish?" "He did not go."',
    ],
    positiveExamples: [
      { label: 'Regular', sentence: 'We visited the museum yesterday.' },
      { label: 'Irregular', sentence: 'She wrote a thoughtful letter.' },
    ],
    negativeExamples: [
      { label: 'Base verb', sentence: 'They did not watch the match.' },
    ],
    questionExamples: [
      { label: 'Did', sentence: 'Did you hear the message?' },
    ],
    commonMistakes: [
      { wrong: 'Did you went home early?', right: 'Did you go home early?', explanation: 'After "Did", always return to the base form "go".' },
    ],
    exercises: [
      ex('pst-1', 'past-simple', 'guided', 'choose-verb', 'Yesterday I ___ three new chapters.', 'read', 'Past simple of "read" is spelled "read" (pronounced red).', 'Elementary', { options: ['read', 'readed', 'reads', 'am reading'] }),
      ex('pst-2', 'past-simple', 'independent', 'affirmative-to-negative', 'Make negative: "He bought a new coat."', 'He did not buy a new coat.', 'Use "did not" + base form "buy".', 'Elementary', { acceptedAnswers: ['He did not buy a new coat.', "He didn't buy a new coat.", 'He did not buy a new coat', "He didn't buy a new coat"] }),
      ex('pst-3', 'past-simple', 'mini-test', 'correct-mistake', 'Fix: "She did not went to the library."', 'She did not go to the library.', 'Always use base verb after "did not".', 'Elementary', { incorrectPart: 'went', acceptedAnswers: ['She did not go to the library.', "She didn't go to the library.", 'She did not go to the library', "She didn't go to the library"] }),
    ],
  },
  {
    id: 'future-forms',
    number: 15,
    title: 'Future forms',
    difficulty: 'Intermediate',
    summary: 'Distinguish between will (decisions/predictions) and going to (plans).',
    explanation: [
      'Use "be going to + base verb" for plans decided before speaking or clear evidence.',
      'Use "will + base verb" for spontaneous decisions, promises, and general predictions.',
    ],
    positiveExamples: [
      { label: 'Plan', sentence: 'I am going to review grammar tonight.' },
      { label: 'Promise', sentence: 'I will help you check that paragraph.' },
    ],
    negativeExamples: [
      { label: 'Will not', sentence: 'It will not take long.' },
    ],
    questionExamples: [
      { label: 'Plan', sentence: 'Are you going to travel next month?' },
    ],
    commonMistakes: [
      { wrong: 'She will goes tomorrow.', right: 'She will go tomorrow.', explanation: 'Always use the base verb after "will".' },
    ],
    exercises: [
      ex('fut-1', 'future-forms', 'guided', 'multiple-choice', 'I already bought the ticket. I ___ travel on Sunday.', 'am going to', 'Prior plans use "be going to".', 'Intermediate', { options: ['am going to', 'will be', 'going', 'traveling'] }),
      ex('fut-2', 'future-forms', 'independent', 'correct-mistake', 'Fix: "He will visits us tomorrow."', 'He will visit us tomorrow.', 'Use base form "visit" after "will".', 'Elementary', { incorrectPart: 'visits', acceptedAnswers: ['He will visit us tomorrow.', 'He will visit us tomorrow'] }),
      ex('fut-3', 'future-forms', 'mini-test', 'fill-blank', 'It is cold inside. I ___ close the window.', 'will', 'Spontaneous decisions made right now use "will".', 'Intermediate', { acceptedAnswers: ['will', "'ll"] }),
    ],
  },
  {
    id: 'present-simple-passive',
    number: 16,
    title: 'Present Simple Passive',
    difficulty: 'Intermediate',
    summary: 'Focus on the action or object using am/is/are + past participle (V3).',
    explanation: [
      'Active: "Teachers check the exams." → Passive: "The exams are checked by teachers."',
      'Use passive when the action is more important than who performs it, or the doer is unknown.',
    ],
    positiveExamples: [
      { label: 'Singular', sentence: 'English is spoken in many countries.' },
      { label: 'Plural', sentence: 'All notes are saved locally on the device.' },
    ],
    negativeExamples: [
      { label: 'Negative', sentence: 'Personal data is not uploaded anywhere.' },
    ],
    questionExamples: [
      { label: 'Question', sentence: 'Is this bread baked every morning?' },
    ],
    commonMistakes: [
      { wrong: 'The door is close at ten.', right: 'The door is closed at ten.', explanation: 'Passive requires the past participle (V3): "closed".' },
    ],
    exercises: [
      ex('psp-1', 'present-simple-passive', 'guided', 'choose-verb', 'These bicycles ___ in our city.', 'are made', 'Plural object "bicycles" + passive "are made".', 'Intermediate', { options: ['make', 'is made', 'are made', 'are make'] }),
      ex('psp-2', 'present-simple-passive', 'independent', 'fill-blank', 'The library ___ (clean) every evening.', 'is cleaned', 'Singular passive: is + cleaned (V3).', 'Intermediate', { acceptedAnswers: ['is cleaned'] }),
      ex('psp-3', 'present-simple-passive', 'mini-test', 'correct-mistake', 'Fix: "The lessons are prepare locally."', 'The lessons are prepared locally.', 'Use past participle "prepared" in passive voice.', 'Intermediate', { incorrectPart: 'prepare', acceptedAnswers: ['The lessons are prepared locally.', 'The lessons are prepared locally'] }),
    ],
  },
  {
    id: 'sentence-structure',
    number: 17,
    title: 'Sentence structure',
    difficulty: 'Elementary',
    summary: 'Build clear English sentences using Subject + Verb + Object + Place + Time.',
    explanation: [
      'Standard affirmative order is SVOPT: Subject → Verb → Object → Place → Time.',
      'Avoid placing time expressions between the verb and its object.',
    ],
    positiveExamples: [
      { label: 'SVOPT', sentence: 'David reads stories at home every night.' },
    ],
    negativeExamples: [
      { label: 'Avoid', sentence: 'Do not say: "David reads every night stories."' },
    ],
    questionExamples: [
      { label: 'Order', sentence: 'Does David read stories at home?' },
    ],
    commonMistakes: [
      { wrong: 'I like very much this book.', right: 'I like this book very much.', explanation: 'Keep the object directly after the verb before "very much".' },
    ],
    exercises: [
      ex('ss-1', 'sentence-structure', 'guided', 'sentence-order', 'Build the correct SVOPT sentence:', 'She drinks tea in the kitchen every morning.', 'Subject + Verb + Object + Place + Time.', 'Elementary', { words: ['every morning.', 'tea', 'in the kitchen', 'She', 'drinks'], acceptedAnswers: ['She drinks tea in the kitchen every morning.', 'She drinks tea in the kitchen every morning'] }),
      ex('ss-2', 'sentence-structure', 'independent', 'correct-mistake', 'Fix: "We enjoy very much the trip."', 'We enjoy the trip very much.', 'Place "the trip" directly after "enjoy".', 'Elementary', { incorrectPart: 'very much the trip', acceptedAnswers: ['We enjoy the trip very much.', 'We enjoy the trip very much'] }),
      ex('ss-3', 'sentence-structure', 'mini-test', 'sentence-order', 'Arrange correctly:', 'They finish their homework before dinner.', 'Subject + verb + object + time.', 'Elementary', { words: ['before dinner.', 'their homework', 'finish', 'They'], acceptedAnswers: ['They finish their homework before dinner.', 'They finish their homework before dinner'] }),
    ],
  },
  {
    id: 'long-sentences',
    number: 18,
    title: 'Long sentences',
    difficulty: 'Advanced',
    summary: 'Connect clear ideas smoothly using because, although, while, and which.',
    explanation: [
      'Use "because" for reason, "although" for contrast, "while" for two simultaneous actions, and "which/who" to add useful extra detail.',
      'Keep each clause balanced and punctuate carefully with commas when starting with a dependent clause.',
    ],
    positiveExamples: [
      { label: 'Contrast', sentence: 'Although the text was long, she understood every main idea.' },
      { label: 'Reason', sentence: 'He saved a backup because his notes matter to him.' },
    ],
    negativeExamples: [
      { label: 'Avoid', sentence: 'Do not join "although" and "but" in the same sentence.' },
    ],
    questionExamples: [
      { label: 'Check', sentence: 'Why did you pause while reading that paragraph?' },
    ],
    commonMistakes: [
      { wrong: 'Although it was late, but we kept studying.', right: 'Although it was late, we kept studying.', explanation: 'Use either "although" or "but", never both together.' },
    ],
    exercises: [
      ex('ls-1', 'long-sentences', 'guided', 'multiple-choice', '___ he felt tired, he reviewed five difficult words.', 'Although', 'Use "Although" to introduce a contrast between two ideas.', 'Advanced', { options: ['Because', 'Although', 'So', 'And'] }),
      ex('ls-2', 'long-sentences', 'independent', 'correct-mistake', 'Fix: "Although it rained, but the match continued."', 'Although it rained, the match continued.', 'Remove "but" when starting the sentence with "Although".', 'Advanced', { incorrectPart: 'but', acceptedAnswers: ['Although it rained, the match continued.', 'Although it rained, the match continued'] }),
      ex('ls-3', 'long-sentences', 'mini-test', 'fill-blank', 'I repeat difficult words ___ my memory stays strong.', 'so', 'Use "so" to introduce a result, or "because" for a reason.', 'Intermediate', { acceptedAnswers: ['so', 'so that'] }),
    ],
  },
  {
    id: 'common-mistakes',
    number: 19,
    title: 'Common grammar mistakes',
    difficulty: 'Intermediate',
    summary: 'Spot and repair the highest-frequency English learner errors.',
    explanation: [
      'Most mistakes come from four sources: mixing do/does, forgetting -s or dropping it too late, uncountable noun plurals, and wrong preposition choice.',
      'Checking your subject + verb pair first catches most errors immediately.',
    ],
    positiveExamples: [
      { label: 'Fixed', sentence: 'Everyone knows the answer.' },
      { label: 'Fixed', sentence: 'I agree with you completely.' },
    ],
    negativeExamples: [
      { label: 'Fixed', sentence: 'She doesn’t need more advice.' },
    ],
    questionExamples: [
      { label: 'Fixed', sentence: 'Did you listen to the story?' },
    ],
    commonMistakes: [
      { wrong: 'I am agree with you.', right: 'I agree with you.', explanation: '"Agree" is already a verb. Never add "am/is/are".' },
      { wrong: 'Everyone know this song.', right: 'Everyone knows this song.', explanation: '"Everyone" is grammatically singular and takes -s.' },
    ],
    exercises: [
      ex('cm-1', 'common-mistakes', 'guided', 'correct-mistake', 'Fix: "I am agree with your plan."', 'I agree with your plan.', '"Agree" is a verb, so omit "am".', 'Elementary', { incorrectPart: 'am agree', acceptedAnswers: ['I agree with your plan.', 'I agree with your plan'] }),
      ex('cm-2', 'common-mistakes', 'independent', 'correct-mistake', 'Fix: "Everyone have a notebook."', 'Everyone has a notebook.', '"Everyone" takes a singular verb ("has").', 'Intermediate', { incorrectPart: 'have', acceptedAnswers: ['Everyone has a notebook.', 'Everyone has a notebook'] }),
      ex('cm-3', 'common-mistakes', 'mini-test', 'correct-mistake', 'Fix: "He explained me the rule."', 'He explained the rule to me.', 'Use the pattern: explain + something + to + someone.', 'Advanced', { incorrectPart: 'explained me', acceptedAnswers: ['He explained the rule to me.', 'He explained the rule to me'] }),
    ],
  },
];
