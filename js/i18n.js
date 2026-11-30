// Personality Quiz BD — js/i18n.js
// All UI strings in English + Bangla. No DOM, no Date.
'use strict';

const STRINGS = {
  tagline: {
    en: 'Discover your personality in 20 honest questions — offline, private, free.',
    bn: '২০টি সৎ প্রশ্নে আপনার ব্যক্তিত্ব জানুন — অফলাইন, ব্যক্তিগত, বিনামূল্যে।',
  },
  disclaimer: {
    en: 'For self-reflection and fun only. This is not a clinical or diagnostic test, and results are not medical advice.',
    bn: 'শুধু আত্ম-উপলব্ধি ও আনন্দের জন্য। এটি কোনো ক্লিনিকাল বা রোগনির্ণয়মূলক পরীক্ষা নয়, এবং ফলাফল চিকিৎসা পরামর্শ নয়।',
  },
  tabQuiz: { en: 'Quiz', bn: 'কুইজ' },
  tabResults: { en: 'Results', bn: 'ফলাফল' },
  tabHistory: { en: 'History', bn: 'ইতিহাস' },
  tabData: { en: 'Data', bn: 'তথ্য' },
  introTitle: { en: 'How it works', bn: 'কীভাবে কাজ করে' },
  intro1: { en: 'Answer 20 statements honestly — there are no right or wrong answers.', bn: '২০টি বিবৃতির সৎ উত্তর দিন — এখানে সঠিক বা ভুল উত্তর নেই।' },
  intro2: { en: 'We score four traits: Openness, Conscientiousness, Extraversion and Agreeableness.', bn: 'আমরা চারটি বৈশিষ্ট্য মাপি: খোলামেলা মন, দায়িত্বশীলতা, সামাজিকতা ও সহমর্মিতা।' },
  intro3: { en: 'Get your profile with strengths and growth tips, and track how it changes over time.', bn: 'আপনার প্রোফাইল পান — শক্তি ও উন্নতির পরামর্শসহ — এবং সময়ের সঙ্গে তা কীভাবে বদলায় তা দেখুন।' },
  startBtn: { en: 'Start the quiz', bn: 'কুইজ শুরু করুন' },
  resumeBtn: { en: 'Continue where you left off', bn: 'যেখানে থেমেছিলেন সেখান থেকে চালিয়ে যান' },
  answeredOf: { en: 'answered', bn: 'উত্তর দেওয়া হয়েছে' },
  questionOf: { en: 'Question', bn: 'প্রশ্ন' },
  of: { en: 'of', bn: 'এর মধ্যে' },
  answerRequired: { en: 'Please choose an answer before continuing.', bn: 'এগিয়ে যাওয়ার আগে একটি উত্তর বেছে নিন।' },
  prevBtn: { en: '← Previous', bn: '← আগেরটি' },
  nextBtn: { en: 'Next →', bn: 'পরেরটি →' },
  seeResultsBtn: { en: 'See my results', bn: 'আমার ফলাফল দেখুন' },
  restartBtn: { en: 'Retake the quiz', bn: 'আবার কুইজ দিন' },
  yourProfile: { en: 'Your profile', bn: 'আপনার প্রোফাইল' },
  yourTraits: { en: 'Your four traits', bn: 'আপনার চারটি বৈশিষ্ট্য' },
  strengths: { en: 'Strengths', bn: 'শক্তি' },
  growth: { en: 'Ways to grow', bn: 'উন্নতির উপায়' },
  copyBtn: { en: 'Copy my result', bn: 'আমার ফলাফল কপি করুন' },
  copiedMsg: { en: 'Result copied to clipboard.', bn: 'ফলাফল ক্লিপবোর্ডে কপি হয়েছে।' },
  copyFailMsg: { en: 'Could not copy automatically — select the text and copy it manually.', bn: 'স্বয়ংক্রিয়ভাবে কপি করা যায়নি — লেখাটি নির্বাচন করে নিজে কপি করুন।' },
  noResultYet: { en: 'No result yet. Take the quiz to see your personality profile here.', bn: 'এখনো কোনো ফলাফল নেই। আপনার ব্যক্তিত্বের প্রোফাইল দেখতে কুইজটি দিন।' },
  takeQuizBtn: { en: 'Take the quiz', bn: 'কুইজ দিন' },
  savedOn: { en: 'Saved', bn: 'সংরক্ষিত' },
  topTrait: { en: 'Top trait', bn: 'প্রধান বৈশিষ্ট্য' },
  historyEmpty: { en: 'No saved results yet. Your results are saved here automatically after each quiz.', bn: 'এখনো কোনো সংরক্ষিত ফলাফল নেই। প্রতিটি কুইজের পর আপনার ফলাফল এখানে স্বয়ংক্রিয়ভাবে সংরক্ষিত হয়।' },
  compareTitle: { en: 'Compare your last two results', bn: 'আপনার শেষ দুটি ফলাফল তুলনা করুন' },
  compareEmpty: { en: 'Take the quiz at least twice to compare results.', bn: 'ফলাফল তুলনা করতে অন্তত দুবার কুইজ দিন।' },
  latest: { en: 'Latest', bn: 'সর্বশেষ' },
  previous: { en: 'Previous', bn: 'আগেরটি' },
  change: { en: 'Change', bn: 'পরিবর্তন' },
  deleteBtn: { en: 'Delete', bn: 'মুছুন' },
  confirmDelete: { en: 'Delete this saved result?', bn: 'এই সংরক্ষিত ফলাফলটি মুছে ফেলবেন?' },
  exportBtn: { en: 'Download backup (JSON)', bn: 'ব্যাকআপ ডাউনলোড করুন (JSON)' },
  exportMsg: { en: 'Backup downloaded.', bn: 'ব্যাকআপ ডাউনলোড হয়েছে।' },
  importLabel: { en: 'Restore from a backup file', bn: 'ব্যাকআপ ফাইল থেকে পুনরুদ্ধার করুন' },
  importOk: { en: 'Backup restored.', bn: 'ব্যাকআপ পুনরুদ্ধার হয়েছে।' },
  importBad: { en: 'That file is not a valid Personality Quiz BD backup. Your data was kept.', bn: 'ফাইলটি Personality Quiz BD-এর বৈধ ব্যাকআপ নয়। আপনার তথ্য অপরিবর্তিত আছে।' },
  eraseTitle: { en: 'Erase everything', bn: 'সব মুছে ফেলুন' },
  eraseHint: { en: 'Type DELETE and press the button to erase all saved results and settings.', bn: 'সব সংরক্ষিত ফলাফল ও সেটিংস মুছতে DELETE লিখে বোতাম চাপুন।' },
  eraseBtn: { en: 'Erase all data', bn: 'সব তথ্য মুছে ফেলুন' },
  eraseDone: { en: 'All data erased.', bn: 'সব তথ্য মুছে ফেলা হয়েছে।' },
  eraseWrong: { en: 'Type DELETE exactly to erase.', bn: 'মুছতে ঠিক DELETE লিখুন।' },
  aboutTitle: { en: 'About this quiz', bn: 'এই কুইজ সম্পর্কে' },
  aboutBody: {
    en: 'This quiz is inspired by the well-known Big Five idea that personality can be described along a few broad traits. It is a short, simplified self-report — 20 statements, 5 per trait — built for reflection, not diagnosis. Your answers never leave this device: everything is stored in your browser only.',
    bn: 'এই কুইজটি সুপরিচিত Big Five ধারণা থেকে অনুপ্রাণিত — ব্যক্তিত্বকে কয়েকটি বিস্তৃত বৈশিষ্ট্য দিয়ে বর্ণনা করা যায়। এটি একটি সংক্ষিপ্ত, সরলীকৃত স্ব-প্রতিবেদন — ২০টি বিবৃতি, প্রতি বৈশিষ্ট্যে ৫টি — আত্ম-উপলব্ধির জন্য, রোগনির্ণয়ের জন্য নয়। আপনার উত্তর এই ডিভাইস ছাড়িয়ে কোথাও যায় না: সবকিছু শুধু আপনার ব্রাউজারে সংরক্ষিত হয়।',
  },
  low: { en: 'Low', bn: 'কম' },
  moderate: { en: 'Moderate', bn: 'মাঝারি' },
  high: { en: 'High', bn: 'বেশি' },
  veryHigh: { en: 'Very high', bn: 'খুব বেশি' },
  langBtn: { en: 'বাংলা', bn: 'English' },
  quizDone: { en: 'Quiz complete!', bn: 'কুইজ সম্পন্ন!' },
  retakeNote: { en: 'Your result was saved to History.', bn: 'আপনার ফলাফল ইতিহাসে সংরক্ষিত হয়েছে।' },
  viewResultsBtn: { en: 'View my results', bn: 'আমার ফলাফল দেখুন' },
};

function t(key, lang) {
  const entry = STRINGS[key];
  if (!entry) return key;
  return entry[lang] || entry.en;
}

if (typeof module !== 'undefined') {
  module.exports = { STRINGS, t };
} else if (typeof window !== 'undefined') {
  window.PQI18n = { STRINGS, t };
}
