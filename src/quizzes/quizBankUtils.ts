export interface QuizItem {
  id: string;
  subject: string;
  badge: string;
  icon: string;
  title: string;
  question: string;
  options: [string, string, string, string];
  correct: number;
  explanation: string;
}

export interface RawExtractedQuiz {
  num: number;
  source?: string;
  sourceSubject?: string;
  topic?: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

export function normalizeLiteralText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

export function getSubjectMeta(subject: string): { badge: string; icon: string } {
  switch (subject) {
    case 'الرياضيات':
      return { badge: 'رياضيات BAC', icon: 'sigma' };
    case 'العلوم الطبيعية':
      return { badge: 'علوم تجريبية', icon: 'dna' };
    case 'الفيزياء':
      return { badge: 'فيزياء BAC', icon: 'atom' };
    case 'الفلسفة':
      return { badge: 'فلسفة BAC', icon: 'brain' };
    case 'العلوم الإسلامية':
      return { badge: 'إسلامية BAC', icon: 'book-open' };
    case 'اللغة العربية':
      return { badge: 'عربية BAC', icon: 'feather' };
    case 'اللغة الإنجليزية':
      return { badge: 'إنجليزية BAC', icon: 'languages' };
    case 'التاريخ والجغرافيا':
      return { badge: 'تاريخ وجغرافيا BAC', icon: 'globe' };
    default:
      return { badge: 'منهجية BAC', icon: 'target' };
  }
}

/**
 * Classifies a quiz strictly by the actual text of its question, options, and explanation
 * (never trusting a misleading PDF source header such as Physics or Arabic).
 */
export function classifyQuizSubject(input: {
  question: string;
  options: string[];
  explanation: string;
  sourceSubject?: string;
}): string {
  const combined = `${input.question} ${input.options.join(' ')} ${input.explanation}`;
  const lower = combined.toLowerCase();

  // 1. English Language & Grammar detection (overrides mislabeled Arabic source header)
  const englishSignals = [
    'english grammar',
    'passive voice',
    'i wish / if only',
    'provided that / as long as',
    'it is high time',
    'ethics in business',
    'argumentative expository',
    'so + adjective + that',
    'condition clauses',
    "what is the correct use of 'unless'",
    'baccalaureate exam',
    'written comprehension',
    'foreign language exam',
    'english syntax',
  ];
  const latinLetters = (combined.match(/[a-zA-Z]/g) || []).length;
  const arabicLetters = (combined.match(/[\u0600-\u06FF]/g) || []).length;
  if (
    englishSignals.some((sig) => lower.includes(sig)) ||
    (latinLetters > 40 && latinLetters > arabicLetters * 1.5)
  ) {
    return 'اللغة الإنجليزية';
  }

  // 2. Natural Sciences (Biology / Proteins / Enzymes / Immunity / Photosynthesis / Respiration)
  // Must run BEFORE Physics because Physics-titled PDF sources and amino acid pHi questions mention pH/chemical terms.
  const biologySignals = [
    'البروتينية',
    'تركيب البروتين',
    'الأحماض الأمينية',
    'الحمض الأميني',
    'الأمفوتيرية',
    'الحمقلية',
    'المستقبلات الغشائية',
    'tcr',
    'bcr',
    'cd4',
    'cd8',
    'الإنترلوكينات',
    'السيتوكينات',
    'il1',
    'il2',
    'الموقع الفعال',
    'القطعة الابتدائية si',
    'الشق المشبكي',
    'العصبون',
    'الطفرات الجينية',
    'الاستنساخ',
    'adn',
    'الإنزيمات',
    'التفاعلات الإنزيمية',
    'الخلايا المناعية',
    'الخلايا البلازمية',
    'الأجسام المضادة',
    'البالعات',
    'المعقد المناعي',
    'في العلوم الطبيعية',
    'التركيب الضوئي',
    'الصانعة الخضراء',
    'التيلاكويد',
    'الكيموضوئية',
    'الكيموحيوية',
    'nadp+',
    'apg',
    'rubp',
    'الأكسدة التنفسية',
    'التحلل السكري',
    'الميتوكوندري',
    'حلقة كريبس',
    'الفسفرة التأكسدية',
    'التخمر الكحولي',
    'حمض البيروفيك',
    'أستيل مرافق الإنزيم',
    'nadh',
    'fadh2',
    'mrna',
    'الرامزة',
    'رامزة الانطلاق',
    'رامزات التوقف',
    'النيوكليوتيدة الريبية',
    'الريبوزومات',
    'الشبكة الهيولية المحببة',
  ];
  if (biologySignals.some((sig) => lower.includes(sig))) {
    return 'العلوم الطبيعية';
  }

  // 3. Mathematics
  const mathSignals = [
    'العدد المركب',
    'الأعداد المركبة',
    'الشكل الأسي',
    'البرهان بالتراجع',
    'المتتالية العددية',
    'متتالية هندسية',
    'pgcd(',
    'خوارزمية إقليدس',
    'أوليان فيما بينهما',
    'أوليلان فيما بينهما',
    'الترديدات في z',
    'مبرهنة بيزو',
    'مبرهنة غوص',
    'المفاهيم الرياضياتية',
    'theta',
  ];
  if (mathSignals.some((sig) => lower.includes(sig))) {
    return 'الرياضيات';
  }

  // 4. History & Geography
  const histGeoSignals = [
    'مشروع مارشال',
    'مؤتمر الصومام',
    'هجومات الشمال القسنطيني',
    'مشروع قسنطينة',
    'التعايش السلمي',
    'القطبين',
    'الحرب الباردة',
    'سوق النفط',
    'البريكس',
    'brics',
    'عالم الشمال وعالم الجنوب',
    'التاريخ والجغرافيا',
    'الخرائط الصماء',
    'المقال التاريخي والجغرافي',
  ];
  if (histGeoSignals.some((sig) => lower.includes(sig))) {
    return 'التاريخ والجغرافيا';
  }

  // 5. Genuine Physics & Chemistry
  const physicsSignals = [
    'الدارة rc',
    'الدارة rl',
    'ثابت الزمن',
    'نصف التفاعل',
    'تفكك إشعاعي',
    'التفكك الإشعاعي',
    'التفككات الإشعاعية',
    'النشاط الإشعاعي',
    'نشاط إشعاعي',
    'إشعاع غاما',
    'الإشعاع غاما',
    'تحولات نووية',
    'التحولات النووية',
    'كبلر',
    'قمر اصطناعي',
    'القمر الاصطناعي',
    'جيومركزي',
    'قذيفة',
    'سقوط الحر',
    'سقوطاً حقيقياً',
    'دافعة أرخميدس',
    'مستو مائل',
    'متغيرة بانتظام',
    'معايرة',
    'أسترة',
    'كربوكسيلية',
    'الحمض ضعيفاً',
    'ثابت حموضة',
    'برونشتد',
    'نقطة التكافؤ',
    'الكاشف اللوني',
    'محلول تجاري',
    'الكتلة المولية',
    'التركيز المولي',
    'الأكسدة الإرجاعية',
    'أكسدة إرجاعية',
    'المتفاعل المحد',
    'ناقلية المزيج',
    'سرعة التفاعل',
    'العمود الكهروكيميائي',
    'عمود كهروكيميائي',
    'كمية الكهرباء',
    'عمود كهربائي',
    'القطب السالب',
  ];
  if (physicsSignals.some((sig) => lower.includes(sig))) {
    return 'الفيزياء';
  }

  // 6. Philosophy, Islamic Sciences, Arabic, Methodology
  if (['الفلسفية', 'الإشكالية', 'المذهب العقلي', 'الجدل'].some((s) => lower.includes(s))) {
    return 'الفلسفة';
  }
  if (['مقاصد الشريعة', 'القرآن', 'العقيدة', 'الضروريات'].some((s) => lower.includes(s))) {
    return 'العلوم الإسلامية';
  }
  if (['البلاغة', 'الإعراب', 'المجاز المرسل', 'الصورة البيانية'].some((s) => lower.includes(s))) {
    return 'اللغة العربية';
  }
  if (['المسودة', 'البومودورو', 'منهجية'].some((s) => lower.includes(s))) {
    return 'منهجية وتخطيط';
  }

  // Fallback to normalized source subject if content has no stronger match
  if (input.sourceSubject === 'العلوم الفيزيائية') return 'الفيزياء';
  return input.sourceSubject || 'منهجية وتخطيط';
}

export function deduplicateQuizzes<T extends { question: string; options: string[] }>(
  items: T[],
  existingSeed: ReadonlyArray<{ question: string }> = [],
): { unique: T[]; duplicateCount: number } {
  const seen = new Set<string>(existingSeed.map((item) => normalizeLiteralText(item.question)));
  const unique: T[] = [];
  let duplicateCount = 0;

  for (const item of items) {
    const key = normalizeLiteralText(item.question);
    if (seen.has(key)) {
      duplicateCount++;
      continue;
    }
    seen.add(key);
    unique.push(item);
  }

  return { unique, duplicateCount };
}

export function deriveQuizTitle(subject: string, raw: RawExtractedQuiz): string {
  const q = raw.question;
  if (subject === 'اللغة الإنجليزية') {
    if (q.includes('I wish')) return 'Grammar: I wish / If only';
    if (q.includes('Passive Voice')) return 'Grammar: Passive Voice';
    if (q.includes('Provided that')) return 'Grammar: Conditional (Provided that)';
    if (q.includes('high time')) return "Grammar: It is high time";
    if (q.includes('Ethics in Business')) return 'Vocabulary: Ethics in Business';
    if (q.includes('Argumentative')) return 'Writing: Argumentative Essay';
    if (q.includes('So + Adjective')) return 'Grammar: So...that / Such...that';
    if (q.includes('Unless')) return 'Grammar: Unless Clause';
    return 'English Baccalaureate Review';
  }
  if (raw.topic && !raw.topic.includes('البلاغة') && !raw.topic.includes('النووية')) {
    return raw.topic.length > 52 ? `${raw.topic.slice(0, 49)}...` : raw.topic;
  }
  const cleanQ = q.replace(/[؟?]/g, '').trim();
  return cleanQ.length > 52 ? `${cleanQ.slice(0, 49)}...` : cleanQ;
}

export function validateQuizItem(item: QuizItem): string[] {
  const errors: string[] = [];
  if (!item.id?.trim()) errors.push('missing id');
  if (!item.subject?.trim()) errors.push('missing subject');
  if (!item.question?.trim()) errors.push('missing question');
  if (!item.explanation?.trim()) errors.push('missing explanation');
  if (!Array.isArray(item.options) || item.options.length !== 4) {
    errors.push('options must have length 4');
  } else if (item.options.some((opt) => !opt?.trim())) {
    errors.push('empty option found');
  }
  if (!Number.isInteger(item.correct) || item.correct < 0 || item.correct > 3) {
    errors.push(`invalid correct index: ${item.correct}`);
  }
  return errors;
}

export function toQuizSchemaItem(raw: RawExtractedQuiz, idPrefix = 'bac-pdf'): QuizItem {
  const subject = classifyQuizSubject(raw);
  const { badge, icon } = getSubjectMeta(subject);
  const cleanOptions = raw.options.map((o) => normalizeLiteralText(o)) as [string, string, string, string];
  return {
    id: `${idPrefix}-${raw.num}`,
    subject,
    badge,
    icon,
    title: deriveQuizTitle(subject, raw),
    question: normalizeLiteralText(raw.question),
    options: cleanOptions,
    correct: raw.correct,
    explanation: normalizeLiteralText(raw.explanation),
  };
}
