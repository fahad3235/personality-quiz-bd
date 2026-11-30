// Personality Quiz BD — js/data.js
// Question bank (20 statements, 5 per trait) + trait metadata + profiles.
// All statements are original. `reverse: true` means the item is scored
// 6 - answer. No DOM, no Date — safe to require() from Node tests.
'use strict';

const TRAITS = ['openness', 'conscientiousness', 'extraversion', 'agreeableness'];

const TRAIT_META = {
  openness: {
    en: 'Openness', bn: 'খোলামেলা মন',
    descEn: 'Curiosity, imagination and appetite for new ideas and experiences.',
    descBn: 'কৌতূহল, কল্পনাশক্তি এবং নতুন ধারণা ও অভিজ্ঞতার প্রতি আগ্রহ।',
  },
  conscientiousness: {
    en: 'Conscientiousness', bn: 'দায়িত্বশীলতা',
    descEn: 'Organisation, discipline and follow-through on plans and promises.',
    descBn: 'গোছানো ভাব, শৃঙ্খলা এবং পরিকল্পনা ও প্রতিশ্রুতি রক্ষা করা।',
  },
  extraversion: {
    en: 'Extraversion', bn: 'সামাজিকতা',
    descEn: 'Energy from people, sociability and comfort speaking up in groups.',
    descBn: 'মানুষের সান্নিধ্য থেকে শক্তি পাওয়া, মেলামেশা এবং দলে কথা বলার স্বাচ্ছন্দ্য।',
  },
  agreeableness: {
    en: 'Agreeableness', bn: 'সহমর্মিতা',
    descEn: 'Kindness, cooperation, trust and care for other people.',
    descBn: 'দয়া, সহযোগিতা, বিশ্বাস এবং অন্যের প্রতি যত্ন।',
  },
};

// [trait, en, bn, reverse?]
const QUESTIONS = [
  ['openness', 'I enjoy exploring new ideas, even when they challenge what I already believe.', 'আমি নতুন ধারণা অন্বেষণ করতে পছন্দ করি, এমনকি তা আমার বিশ্বাসকে চ্যালেঞ্জ করলেও।', false],
  ['openness', 'I often get lost in my imagination or daydreams.', 'আমি প্রায়ই কল্পনায় বা দিবাস্বপ্নে হারিয়ে যাই।', false],
  ['openness', 'I like trying foods, music, or places I have never tried before.', 'আমি আগে কখনো চেষ্টা করিনি এমন খাবার, গান বা জায়গা চেষ্টা করতে পছন্দ করি।', false],
  ['openness', 'I prefer familiar routines over new experiences.', 'আমি নতুন অভিজ্ঞতার চেয়ে পরিচিত রুটিন পছন্দ করি।', true],
  ['openness', 'I enjoy learning about art, science, or cultures different from my own.', 'আমি আমার নিজের থেকে ভিন্ন শিল্প, বিজ্ঞান বা সংস্কৃতি সম্পর্কে জানতে পছন্দ করি।', false],
  ['conscientiousness', 'I finish tasks on time, even when they are boring.', 'আমি বিরক্তিকর হলেও সময়মতো কাজ শেষ করি।', false],
  ['conscientiousness', 'I keep my belongings and workspace organised.', 'আমি আমার জিনিসপত্র ও কাজের জায়গা গোছানো রাখি।', false],
  ['conscientiousness', 'I make a plan before starting something important.', 'গুরুত্বপূর্ণ কিছু শুরু করার আগে আমি পরিকল্পনা করি।', false],
  ['conscientiousness', 'I often leave things until the last minute.', 'আমি প্রায়ই কাজ শেষ মুহূর্ত পর্যন্ত ফেলে রাখি।', true],
  ['conscientiousness', 'I follow through on promises I make to others.', 'আমি অন্যদের দেওয়া প্রতিশ্রুতি রাখি।', false],
  ['extraversion', 'I feel energised after spending time with a group of people.', 'একদল মানুষের সঙ্গে সময় কাটানোর পর আমি উজ্জীবিত বোধ করি।', false],
  ['extraversion', 'I enjoy starting conversations with people I have just met.', 'আমি সদ্য পরিচিত মানুষের সঙ্গে কথা শুরু করতে পছন্দ করি।', false],
  ['extraversion', 'I prefer quiet evenings alone to big social gatherings.', 'আমি বড় সামাজিক অনুষ্ঠানের চেয়ে একা শান্ত সন্ধ্যা পছন্দ করি।', true],
  ['extraversion', 'I am usually the one who speaks up first in a group discussion.', 'দলগত আলোচনায় সাধারণত আমিই প্রথম কথা বলি।', false],
  ['extraversion', 'I find it easy to make new friends.', 'আমার নতুন বন্ধু বানানো সহজ মনে হয়।', false],
  ['agreeableness', 'I try to understand how others feel, even when I disagree with them.', 'আমি অন্যদের অনুভূতি বোঝার চেষ্টা করি, তাদের সঙ্গে দ্বিমত হলেও।', false],
  ['agreeableness', 'I am willing to help others even when it costs me time.', 'আমার সময় খরচ হলেও আমি অন্যদের সাহায্য করতে ইচ্ছুক।', false],
  ['agreeableness', 'I find it hard to trust people I do not know well.', 'আমি ভালো করে চিনি না এমন মানুষকে বিশ্বাস করা আমার কঠিন মনে হয়।', true],
  ['agreeableness', 'I stay calm and polite even during an argument.', 'তর্কের সময়ও আমি শান্ত ও ভদ্র থাকি।', false],
  ['agreeableness', 'I often put other people\u2019s needs before my own.', 'আমি প্রায়ই নিজের প্রয়োজনের আগে অন্যের প্রয়োজনকে গুরুত্ব দিই।', false],
];

// Profile shown for the dominant trait; 'balanced' when all four scores
// sit within 15 points of each other.
const PROFILES = {
  openness: {
    en: 'The Curious Explorer', bn: 'কৌতূহলী অনুসন্ধানকারী',
    blurbEn: 'You are driven by curiosity. New ideas, places and perspectives energise you, and you are happiest when you are learning something unfamiliar.',
    blurbBn: 'আপনাকে চালিত করে কৌতূহল। নতুন ধারণা, জায়গা ও দৃষ্টিভঙ্গি আপনাকে উজ্জীবিত করে, আর অপরিচিত কিছু শেখার সময় আপনি সবচেয়ে সুখী।',
    strengthsEn: ['Quick to learn new things', 'Creative, original thinking', 'Open to different viewpoints'],
    strengthsBn: ['নতুন জিনিস দ্রুত শেখেন', 'সৃজনশীল ও মৌলিক চিন্তা', 'ভিন্ন দৃষ্টিভঙ্গির প্রতি উন্মুক্ত'],
    growthEn: ['Finish one exploration before starting the next', 'Write ideas down so good ones are not lost'],
    growthBn: ['পরের অন্বেষণ শুরুর আগে একটি শেষ করুন', 'ভালো ধারণাগুলো হারিয়ে না যায় সেজন্য লিখে রাখুন'],
  },
  conscientiousness: {
    en: 'The Steady Organiser', bn: 'স্থির পরিকল্পনাকারী',
    blurbEn: 'You are reliable and planful. People count on you because you finish what you start, keep things in order, and think before you act.',
    blurbBn: 'আপনি নির্ভরযোগ্য ও পরিকল্পনাপ্রবণ। মানুষ আপনার ওপর ভরসা করে, কারণ আপনি যা শুরু করেন তা শেষ করেন, সবকিছু গুছিয়ে রাখেন এবং কাজের আগে ভাবেন।',
    strengthsEn: ['Dependable and on time', 'Plans ahead and follows through', 'Keeps commitments'],
    strengthsBn: ['নির্ভরযোগ্য ও সময়নিষ্ঠ', 'আগে পরিকল্পনা করেন ও তা মেনে চলেন', 'প্রতিশ্রুতি রক্ষা করেন'],
    growthEn: ['Allow yourself an unplanned day sometimes', 'Done is better than perfect — ship the good version'],
    growthBn: ['মাঝে মাঝে নিজেকে একটি অপরিকল্পিত দিন উপহার দিন', 'নিখুঁতের চেয়ে সম্পন্ন ভালো — ভালো সংস্করণটিই শেষ করুন'],
  },
  extraversion: {
    en: 'The Warm Energiser', bn: 'উষ্ণ প্রাণবন্ত',
    blurbEn: 'You draw energy from people. You are at your best in conversation, in groups and in motion — and others feel more alive around you.',
    blurbBn: 'আপনি মানুষের কাছ থেকে শক্তি পান। কথোপকথনে, দলে ও কর্মচঞ্চলতায় আপনি সেরা — আর আপনার আশপাশে অন্যরাও আরও প্রাণবন্ত বোধ করে।',
    strengthsEn: ['Natural communicator', 'Builds relationships easily', 'Brings energy to a group'],
    strengthsBn: ['স্বাভাবিক যোগাযোগকারী', 'সহজে সম্পর্ক গড়েন', 'দলে প্রাণশক্তি আনেন'],
    growthEn: ['Give quieter people space to speak first', 'Schedule alone time to recharge, not just social time'],
    growthBn: ['শান্ত মানুষদের আগে কথা বলার সুযোগ দিন', 'শুধু সামাজিক সময় নয়, একা সময়ও পরিকল্পনায় রাখুন'],
  },
  agreeableness: {
    en: 'The Caring Connector', bn: 'যত্নশীল সংযোগকারী',
    blurbEn: 'You lead with kindness. You notice how people feel, you help without being asked, and people trust you with what matters to them.',
    blurbBn: 'আপনি দয়া দিয়ে শুরু করেন। মানুষ কেমন বোধ করছে তা আপনি খেয়াল করেন, না চাইতেই সাহায্য করেন, আর মানুষ তাদের গুরুত্বপূর্ণ কথা আপনার ওপর ভরসা করে বলে।',
    strengthsEn: ['Empathetic listener', 'Cooperative team player', 'Trusted by others'],
    strengthsBn: ['সহমর্মী শ্রোতা', 'সহযোগিতামূলক দলের সদস্য', 'অন্যের আস্থাভাজন'],
    growthEn: ['Saying no is also kind — protect your own time', 'Share your own opinion, not only others\u2019'],
    growthBn: ['না বলাও দয়া — নিজের সময় রক্ষা করুন', 'শুধু অন্যের মত নয়, নিজের মতও প্রকাশ করুন'],
  },
  balanced: {
    en: 'The Balanced All-Rounder', bn: 'ভারসাম্যপূর্ণ সর্বমুখী',
    blurbEn: 'No single trait dominates — you flex between curiosity, discipline, sociability and kindness as the situation needs. That adaptability is itself a strength.',
    blurbBn: 'কোনো একটি বৈশিষ্ট্যই প্রাধান্য পায় না — পরিস্থিতি অনুযায়ী আপনি কৌতূহল, শৃঙ্খলা, সামাজিকতা ও দয়ার মধ্যে চলাফেরা করেন। এই মানিয়ে নেওয়ার ক্ষমতাই একটি শক্তি।',
    strengthsEn: ['Adaptable across situations', 'Even-tempered and flexible', 'Draws on every strength as needed'],
    strengthsBn: ['পরিস্থিতি অনুযায়ী মানিয়ে নেন', 'স্থিরচিত্ত ও নমনীয়', 'প্রয়োজনমতো প্রতিটি শক্তি ব্যবহার করেন'],
    growthEn: ['Notice which trait you lean on most under stress', 'Pick one trait to stretch this month'],
    growthBn: ['চাপের মধ্যে কোন বৈশিষ্ট্যের ওপর সবচেয়ে বেশি নির্ভর করেন তা খেয়াল করুন', 'এই মাসে একটি বৈশিষ্ট্য বাড়ানোর চেষ্টা করুন'],
  },
};

// Likert labels, index 1..5.
const LIKERT = [
  null,
  { en: 'Strongly disagree', bn: 'একেবারেই দ্বিমত' },
  { en: 'Disagree', bn: 'দ্বিমত' },
  { en: 'Neutral', bn: 'নিরপেক্ষ' },
  { en: 'Agree', bn: 'একমত' },
  { en: 'Strongly agree', bn: 'পুরোপুরি একমত' },
];

if (typeof module !== 'undefined') {
  module.exports = { TRAITS, TRAIT_META, QUESTIONS, PROFILES, LIKERT };
} else if (typeof window !== 'undefined') {
  window.PQData = { TRAITS, TRAIT_META, QUESTIONS, PROFILES, LIKERT };
}
