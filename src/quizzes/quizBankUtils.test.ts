import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyQuizSubject,
  deduplicateQuizzes,
  toQuizSchemaItem,
  validateQuizItem,
} from './quizBankUtils';

test('reclassifies biology/protein/immunity questions under Physics header into العلوم الطبيعية', () => {
  const subject = classifyQuizSubject({
    sourceSubject: 'العلوم الفيزيائية',
    question: 'ما هو دور المستقبلات الغشائية النوعية المذكورة في التحولات النووية.pdf؟',
    options: [
      'السماح بالتعرف المزدوج والتكامل البنيوي مع المولدات والجزئيات المنشطة.',
      'التثبيط المباشر لجميع التفاعلات الإنزيمية الخلوية دون استثناء.',
      'منع النقل الفعال للأيونات عبر الغشاء الهيولي في حالة الراحة.',
      'تفكيك السلاسل الببتيدية المكونة للأجسام المضادة.',
    ],
    explanation:
      'تؤمن المستقبلات الغشائية النوعية (مثل TCR, BCR, CD4, CD8) التعرف المزدوج أو المباشر مع محددات الضد.',
  });
  assert.equal(subject, 'العلوم الطبيعية');
});

test('reclassifies English grammar questions under Arabic header into اللغة الإنجليزية', () => {
  const subject = classifyQuizSubject({
    sourceSubject: 'اللغة العربية',
    question: 'What is the central focus of the rule or lesson in أفضل ملخص في اللغة العربية .pdf?',
    options: [
      'Mastering grammar structure, vocabulary, and written comprehension for Baccalaureate exam.',
      'Memorizing biological cell functions in foreign terms.',
      'Solving differential equations and chemical reactions.',
      'Studying geographic maps without context.',
    ],
    explanation:
      'This source focuses on building clear language skills, grammatical precision, and text analysis techniques for the national exam.',
  });
  assert.equal(subject, 'اللغة الإنجليزية');
});

test('deduplicateQuizzes removes literal duplicates including whitespace differences and keeps distinct stems', () => {
  const seed = [{ question: 'سؤال قديم موجود مسبقاً؟' }];
  const incoming = [
    { question: '  سؤال   قديم موجود مسبقاً؟ ', options: ['أ', 'ب', 'ج', 'د'] },
    { question: 'ما هو الشكل الأسي للعدد المركب z؟', options: ['أ', 'ب', 'ج', 'د'] },
    { question: 'ما هو الشكل الأسي للعدد المركب z؟', options: ['أ', 'ب', 'ج', 'د'] },
    { question: 'ما هو مؤتمر الصومام 1956؟', options: ['أ', 'ب', 'ج', 'د'] },
  ];
  const { unique, duplicateCount } = deduplicateQuizzes(incoming, seed);
  assert.equal(unique.length, 2);
  assert.equal(duplicateCount, 2);
});

test('toQuizSchemaItem produces a valid BAC_QUIZZES_DATA entry', () => {
  const item = toQuizSchemaItem({
    num: 32,
    sourceSubject: 'التاريخ والجغرافيا',
    topic: 'أهم الشخصيات والتواريخ',
    question: 'ما هو الهدف الحقيقي من مشروع مارشال 1947؟',
    options: ['احتواء الشيوعية', 'دعم دول الجنوب', 'تطوير الزراعة', 'إنهاء الحرب'],
    correct: 0,
    explanation: 'استخدمت الولايات المتحدة مشروع مارشال لربط اقتصاد أوروبا بأمريكا.',
  });
  assert.equal(item.id, 'bac-pdf-32');
  assert.equal(item.subject, 'التاريخ والجغرافيا');
  assert.equal(item.badge, 'تاريخ وجغرافيا BAC');
  assert.deepEqual(validateQuizItem(item), []);
});

test('classifies chemistry, mechanics, and nuclear questions into الفيزياء and photosynthesis/pHi/genetics into العلوم الطبيعية', () => {
  assert.equal(
    classifyQuizSubject({
      question: 'ما هي الصيغة العامة للأحماض الكربوكسيلية؟',
      options: ['C_n H_{2n+1} COOH', 'C_n H_{2n} COOH', 'C_n H_{2n+2} COOH', 'C_n H_{2n-1} COOH'],
      explanation: 'الصيغة العامة للأحماض الكربوكسيلية هي C_n H_{2n+1} COOH.',
    }),
    'الفيزياء',
  );
  assert.equal(
    classifyQuizSubject({
      question: 'ينص القانون الأول لكبلر على أن مسار حركة كوكب حول الشمس هو مسار:',
      options: ['إهليليجي تمثل الشمس أحد محرقيه', 'دائري منتظم', 'حلزوني', 'مستقيم'],
      explanation: 'القانون الأول لكبلر (قانون المدارات) ينص على أن الكواكب تدور في مدارات إهليليجية.',
    }),
    'الفيزياء',
  );
  assert.equal(
    classifyQuizSubject({
      question: 'في وسط ذو pH أقل من pHi للحمض الأميني (وسط حامضي بالنسبة له)، كيف يسلك الحمض الأميني؟',
      options: ['يسلك سلوك أساس (يكتسب بروتون H+ وتصبح شحنته موجبة)', 'يسلك سلوك حمض', 'متعادل', 'مؤكسد'],
      explanation: 'في الوسط الحامضي (pH < pHi) يسلك الحمض الأميني سلوك أساس.',
    }),
    'العلوم الطبيعية',
  );
  assert.equal(
    classifyQuizSubject({
      question: 'ما هي رامزات التوقف (Stop Codons) التي لا تشفر لأي حمض أميني؟',
      options: ['UAA, UAG, UGA', 'UAA, UAG, UGG', 'AUG, UUA, UGA', 'UAA, UAG, AUG'],
      explanation: 'توجد ثلاث رامزات توقف في جدول الشفرة الوراثية هي UAA و UAG و UGA.',
    }),
    'العلوم الطبيعية',
  );
  assert.equal(
    classifyQuizSubject({
      question: 'يحسب التركيز المولي للمحلول التجاري (C0) بدلالة النقاوة والكثافة بالعلاقة:',
      options: ['C0 = (10 * P * d) / M', 'b', 'c', 'd'],
      explanation: 'حيث P النقاوة و d الكثافة و M الكتلة المولية.',
    }),
    'الفيزياء',
  );
  assert.equal(
    classifyQuizSubject({
      question: 'تنتقل الإلكترونات في الدارة الخارجية للعمود الكهربائي من:',
      options: ['القطب السالب إلى القطب الموجب', 'b', 'c', 'd'],
      explanation: 'تتحرر الإلكترونات عند القطب السالب.',
    }),
    'الفيزياء',
  );
});
