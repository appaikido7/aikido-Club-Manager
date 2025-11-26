import { Grade, Settings, Technique } from './types';

export const GRADES_ORDER: Grade[] = [
  '6th Kyu',
  '5th Kyu',
  '4th Kyu',
  '3rd Kyu',
  '2nd Kyu',
  '1st Kyu',
  '1st Dan',
  '2nd Dan',
  '3rd Dan'
];

export const CHILD_GRADES: Grade[] = [
  'White',
  'White-Yellow',
  'Yellow',
  'Yellow-Orange',
  'Orange',
  'Orange-Green',
  'Green',
  'Blue',
  'Brown'
];

export const INITIAL_SETTINGS: Settings = {
  clubName: 'Harmony Aikido Dojo',
  teacherName: 'Sensei',
  hoursForGrade: 90,
  sessionDuration: 2,
  sessionTypes: ['General', 'Weapons (Buki)', 'Beginners', 'Advanced', 'Children'],
  currency: 'MAD ',
  darkMode: false,
  language: 'fr'
};

export const AIKIDO_SYLLABUS: Technique[] = [
  // 6th Kyu
  { id: 't1', name: 'Tai no henko', category: 'Tachi-waza', gradeRequirement: '6th Kyu' },
  { id: 't2', name: 'Morotedori Kokyuho', category: 'Tachi-waza', gradeRequirement: '6th Kyu' },
  { id: 't3', name: 'Suwariwaza Kokyuho', category: 'Suwari-waza', gradeRequirement: '6th Kyu' },

  // 5th Kyu
  { id: 't4', name: 'Shomenuchi Ikkyo', category: 'Tachi-waza', gradeRequirement: '5th Kyu' },
  { id: 't5', name: 'Katatedori Shiho-nage', category: 'Tachi-waza', gradeRequirement: '5th Kyu' },
  { id: 't6', name: 'Shomenuchi Irimi-nage', category: 'Tachi-waza', gradeRequirement: '5th Kyu' },

  // 4th Kyu
  { id: 't7', name: 'Shomenuchi Nikyo', category: 'Tachi-waza', gradeRequirement: '4th Kyu' },
  { id: 't8', name: 'Yokomenuchi Shiho-nage', category: 'Tachi-waza', gradeRequirement: '4th Kyu' },

  // 3rd Kyu
  {
    id: 't9',
    name: 'Ushiro Ryotedori Sankyo',
    category: 'Tachi-waza',
    gradeRequirement: '3rd Kyu'
  },
  { id: 't10', name: 'Tsuki Kotegaeshi', category: 'Tachi-waza', gradeRequirement: '3rd Kyu' },

  // Weapons
  { id: 'w1', name: 'Jo Suburi 1-5', category: 'Buki-waza', gradeRequirement: '5th Kyu' },
  { id: 'w2', name: '31 Jo Kata', category: 'Buki-waza', gradeRequirement: '1st Dan' }
];
