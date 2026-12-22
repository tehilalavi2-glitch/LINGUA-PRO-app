import type { GrammarCheckIssue, GrammarCheckResult } from '../types/lingua';

/**
 * Deterministic rule-based offline English checker.
 * Checks known high-frequency learner patterns transparently without AI claims.
 */
export function checkEnglishText(input: string): GrammarCheckResult {
  const original = input;
  let corrected = input.trim();
  const issues: GrammarCheckIssue[] = [];

  if (!corrected) {
    return { original, corrected: '', issues: [] };
  }

  const pushUnique = (issue: GrammarCheckIssue) => {
    if (!issues.some((i) => i.ruleId === issue.ruleId && i.originalSnippet === issue.originalSnippet)) {
      issues.push(issue);
    }
  };

  // 1. Capitalization at start
  if (/^[a-z]/.test(corrected)) {
    const first = corrected[0];
    pushUnique({
      ruleId: 'cap-start',
      category: 'Punctuation',
      originalSnippet: corrected.slice(0, Math.min(20, corrected.length)),
      suggestion: first.toUpperCase() + corrected.slice(1, Math.min(20, corrected.length)),
      explanation: 'Start every English sentence with a capital letter.',
      relatedGrammarTopicId: 'sentence-structure',
    });
    corrected = first.toUpperCase() + corrected.slice(1);
  }

  // 2. Lowercase standalone pronoun "i"
  if (/(^|[\s,(])i(?=[\s.,!?;:']|$)/.test(corrected)) {
    pushUnique({
      ruleId: 'cap-i',
      category: 'Punctuation',
      originalSnippet: 'i',
      suggestion: 'I',
      explanation: 'The pronoun "I" is always capitalized in English.',
      relatedGrammarTopicId: 'subject-pronouns',
    });
    corrected = corrected.replace(/(^|[\s,(])i(?=[\s.,!?;:']|$)/g, '$1I');
  }

  // 3. Do/Does with third-person singular subject
  const doDoesPatterns: {
    regex: RegExp;
    replacement: (m: string, ...g: string[]) => string;
    category: GrammarCheckIssue['category'];
    ruleId: string;
    explanation: string;
    topicId: string;
  }[] = [
    {
      ruleId: 'he-she-it-dont',
      regex: /\b(he|she|it|my\s+(?:brother|sister|friend|father|mother|teacher))\s+(don't|don’t|do not)\b/gi,
      replacement: (_m, subj) => `${subj} does not`,
      category: 'Do / Does',
      explanation: 'Third-person singular subjects (he, she, it, my friend) take "does not / doesn’t", not "do not / don’t".',
      topicId: 'do-does',
    },
    {
      ruleId: 'do-singular-question',
      regex: /\bDo\s+(he|she|it|your\s+(?:brother|sister|friend|father|mother|teacher))\b/g,
      replacement: (_m, subj) => `Does ${subj}`,
      category: 'Do / Does',
      explanation: 'Use "Does" instead of "Do" when asking about he, she, it, or one singular person/thing.',
      topicId: 'do-does',
    },
    {
      ruleId: 'does-plural-question',
      regex: /\bDoes\s+(they|we|you|your\s+parents|the\s+students|the\s+children)\b/g,
      replacement: (_m, subj) => `Do ${subj}`,
      category: 'Do / Does',
      explanation: 'Use "Do" instead of "Does" with plural subjects and "you".',
      topicId: 'do-does',
    },
    {
      ruleId: 'does-verb-s',
      regex: /\b(does|doesn't|doesn’t|does not)\s+(he|she|it|your\s+\w+|my\s+\w+)?\s*(likes|works|lives|reads|studies|goes|plays|has|needs|wants|eats|drinks)\b/gi,
      replacement: (_m, aux, subj, verb) => {
        const baseMap: Record<string, string> = {
          likes: 'like',
          works: 'work',
          lives: 'live',
          reads: 'read',
          studies: 'study',
          goes: 'go',
          plays: 'play',
          has: 'have',
          needs: 'need',
          wants: 'want',
          eats: 'eat',
          drinks: 'drink',
        };
        const base = baseMap[verb.toLowerCase()] ?? verb;
        return `${aux}${subj ? ' ' + subj : ''} ${base}`;
      },
      category: 'Present Simple',
      explanation: 'After "does" or "does not / doesn’t", always return the main verb to its base form (no -s, and "have" instead of "has").',
      topicId: 'present-simple-negative',
    },
    {
      ruleId: 'sva-he-she-it-have',
      regex: /\b(he|she|it|everyone|everybody|my\s+(?:brother|sister|friend|father|mother|teacher))\s+have\b/gi,
      replacement: (_m, subj) => `${subj} has`,
      category: 'Subject-verb agreement',
      explanation: 'Singular third-person subjects and "everyone" take "has" in affirmative Present Simple sentences.',
      topicId: 'have-has',
    },
    {
      ruleId: 'sva-i-is',
      regex: /\bI\s+(is|are)\b/g,
      replacement: () => 'I am',
      category: 'Subject-verb agreement',
      explanation: 'The subject "I" always pairs with "am" in the present tense.',
      topicId: 'to-be',
    },
    {
      ruleId: 'sva-he-she-are',
      regex: /\b(he|she|it)\s+are\b/gi,
      replacement: (_m, subj) => `${subj} is`,
      category: 'Subject-verb agreement',
      explanation: 'Use "is" with singular subjects (he, she, it).',
      topicId: 'to-be',
    },
    {
      ruleId: 'am-agree',
      regex: /\b(I\s+am|he\s+is|she\s+is|they\s+are|we\s+are)\s+agree\b/gi,
      replacement: (_m, pair) => {
        const subj = pair.split(/\s+/)[0];
        return /^he|she$/i.test(subj) ? `${subj} agrees` : `${subj} agree`;
      },
      category: 'Present Simple',
      explanation: '"Agree" is already a verb. Do not add "am / is / are" before it.',
      topicId: 'common-mistakes',
    },
    {
      ruleId: 'am-go',
      regex: /\bI\s+am\s+(go|work|study|live|like|read)\b/gi,
      replacement: (_m, verb) => `I ${verb}`,
      category: 'Present Simple',
      explanation: 'For routines and facts in Present Simple, omit "am" before a regular verb.',
      topicId: 'present-simple',
    },
    {
      ruleId: 'missing-aux-wh',
      regex: /\b(Where|When|Why|What time)\s+(you|they|we)\s+(live|study|work|go|eat|read|sleep)\b/gi,
      replacement: (_m, wh, subj, verb) => `${wh} do ${subj} ${verb}`,
      category: 'Missing auxiliary',
      explanation: 'WH-questions in Present Simple need the auxiliary verb "do" before I/you/we/they.',
      topicId: 'wh-questions',
    },
    {
      ruleId: 'missing-aux-wh-3rd',
      regex: /\b(Where|When|Why|What time)\s+(he|she|it)\s+(lives|live|studies|study|works|work|arrives|arrive|goes|go)\b/gi,
      replacement: (_m, wh, subj, verb) => {
        const baseMap: Record<string, string> = {
          lives: 'live',
          studies: 'study',
          works: 'work',
          arrives: 'arrive',
          goes: 'go',
        };
        return `${wh} does ${subj} ${baseMap[verb.toLowerCase()] ?? verb}`;
      },
      category: 'Missing auxiliary',
      explanation: 'WH-questions with he/she/it need "does" + base verb.',
      topicId: 'wh-questions',
    },
    {
      ruleId: 'word-order-always',
      regex: /\b(I|we|they|you|he|she)\s+(drink|read|study|eat|walk|watch|go|reads|studies|drinks)\s+(always|usually|often|never|sometimes)\b/gi,
      replacement: (_m, subj, verb, adv) => `${subj} ${adv} ${verb}`,
      category: 'Word order',
      explanation: 'Place frequency adverbs (always, usually, often, sometimes, never) before a regular main verb.',
      topicId: 'adverbs-of-frequency',
    },
    {
      ruleId: 'word-order-very-much',
      regex: /\b(like|love|enjoy)\s+very much\s+(this\s+\w+|the\s+\w+|my\s+\w+)\b/gi,
      replacement: (_m, verb, obj) => `${verb} ${obj} very much`,
      category: 'Word order',
      explanation: 'Keep the object right after the verb, then place "very much" at the end.',
      topicId: 'sentence-structure',
    },
    {
      ruleId: 'article-a-vowel',
      regex: /\ba\s+(apple|orange|umbrella|hour|egg|idea|elephant|evening)\b/gi,
      replacement: (_m, word) => `an ${word}`,
      category: 'Articles',
      explanation: 'Use "an" instead of "a" before words beginning with a vowel sound.',
      topicId: 'articles',
    },
    {
      ruleId: 'although-but',
      regex: /\b(Although\s+[^,.]+,\s*)but\s+/gi,
      replacement: (_m, clause) => clause,
      category: 'Word order',
      explanation: 'Do not use both "although" and "but" in the same sentence.',
      topicId: 'long-sentences',
    },
  ];

  for (const rule of doDoesPatterns) {
    const matches = [...corrected.matchAll(rule.regex)];
    if (matches.length > 0) {
      const m = matches[0];
      const replacementText = rule.replacement(m[0], ...m.slice(1));
      pushUnique({
        ruleId: rule.ruleId,
        category: rule.category,
        originalSnippet: m[0],
        suggestion: replacementText,
        explanation: rule.explanation,
        relatedGrammarTopicId: rule.topicId,
      });
      corrected = corrected.replace(rule.regex, (...args) => rule.replacement(args[0], ...args.slice(1)));
    }
  }

  // Ending punctuation check
  if (!/[.?!]$/.test(corrected)) {
    const looksLikeQuestion = /^(Do|Does|Did|Are|Is|Am|Where|When|Why|What|Who|Which|How|Can|Will|Should)\b/i.test(corrected);
    const mark = looksLikeQuestion ? '?' : '.';
    pushUnique({
      ruleId: 'end-punctuation',
      category: 'Punctuation',
      originalSnippet: corrected.slice(-Math.min(18, corrected.length)),
      suggestion: corrected.slice(-Math.min(18, corrected.length)) + mark,
      explanation: looksLikeQuestion
        ? 'This sentence begins like a question. End it with a question mark (?).'
        : 'End complete English statements with a period (.).',
      relatedGrammarTopicId: 'sentence-structure',
    });
    corrected = corrected + mark;
  }

  return { original, corrected, issues };
}
