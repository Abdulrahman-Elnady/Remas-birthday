/**
 * ─────────────────────────────────────────────────────────────
 *  EVERYTHING EDITABLE LIVES IN THIS FILE
 *  Bilingual fields are { ar, en }. Leave a string empty ('') to hide it.
 *  Photos: drop files into /public/photos and list them under `gallery`.
 * ─────────────────────────────────────────────────────────────
 */
export type Bi = { ar: string; en: string }
const bi = (ar: string, en: string): Bi => ({ ar, en })

export const site = {
  /* Arabic amount: 'minimal' = a few highlights only; 'balanced' = short titles and labels, the letter and key
     lines in Arabic (long paragraphs English-only); 'full' = every Arabic text. */
  language: { arabic: 'balanced' as 'minimal' | 'balanced' | 'full' },

  /* ── Access ── 4-digit code shown before the opening scene. Note: this is a front-end
   gate (a polite lock), not real security. */
  pin: '1234',

  /* ── Who ── (leave empty to keep the name out of the page) */
  name: { ar: 'ريماس', en: 'Remas' } as Bi,
  /** Shown in the final scene, e.g. "26 November". Leave '' to hide. */
  birthdayDate: { ar: '', en: '' } as Bi,

  opening: {
    line: bi('عيد ميلاد سعيد يا ريماس!', 'Happy birthday, Remas!'),
    sub: bi('هدية صغيرة لطبيبة المستقبل.', 'A small gift for our future doctor.'),
    button: bi('افتحي الهدية', 'Open your gift'),
    tag: bi('طبيبة المستقبل', 'Future Doctor'),
  },

  hero: {
    title: bi('طبيبة العائلة القادمة.', 'The future doctor of the family.'),
    subtitle: bi('حلمٌ كبير، وإصرارٌ جميل، وعائلةٌ فخورة بكِ.', ''),
    intro: bi('كل طبيبٍ عظيم يبدأ بحلمٍ كبير.', 'Every great doctor starts with a big dream.'),
    portrait: '/study/portrait.webp',
    doctor: bi('', ''),
  },

  /* Gallery — files live in /public/photos. Add, remove or swap freely. */
  gallery: {
    title: bi('ذكريات', 'Memories'),
    intro: bi('', ''),
    items: [
      { src: '/photos/portrait.webp', caption: bi('كما تبدو في لوحتها', 'As she appears in her portrait'), tilt: -3 },
      { src: '/photos/lantern.webp', caption: bi('الضوء الدافئ', 'Warm light'), tilt: 2.5 },
      { src: '/photos/books.webp', caption: bi('الكتب والمعرفة', 'Books and knowledge'), tilt: -2 },
      { src: '/photos/sea.webp', caption: bi('الطبيعة والبحر', 'Nature and the sea'), tilt: 3 },
      { src: '/photos/architecture.webp', caption: bi('العمارة العتيقة', 'Old architecture'), tilt: -2.5 },
      { src: '/photos/details.webp', caption: bi('التفاصيل البسيطة', 'Simple details'), tilt: 2 },
      { src: '/photos/soft-colors.webp', caption: bi('ألوان ناعمة', 'Soft colors'), tilt: -3 },
      { src: '/photos/calm-place.webp', caption: bi('هدوء المكان', 'A quiet place'), tilt: 2.5 },
    ],
  },

  birthday: {
    headline: bi('', 'Another year. Another chapter. Still wonderfully you.'),
    arabic: bi('سنة جديدة من الحكايات الجميلة… وسنة جديدة تكون فيها الحياة ألطف معك.', ''),
    cake: {
      title: bi('تمنّي أمنية', 'Make a wish'),
      button: bi('اطفئي الشموع', 'Blow out the candles'),
      done: bi('إن شاء الله تتحقق', 'May it come true'),
    },
    scratch: {
      title: bi('اكشطي المفاجأة', 'Scratch for a surprise'),
      prize: bi('اطلبي مفاجأتكِ مني! 🎁', 'Your surprise: ask me for it! 🎁'),
    },
    readAgain: bi('اقرئيها مرة أخرى', 'Read it again'),
    cardHint: bi('اضغطي لفتح الرسالة', 'Tap to open your letter'),
    letter: {
      greeting: bi('إلى ريماس، في يوم ميلادكِ،', 'To Remas, on your birthday,'),
      paragraphs: [
        bi('كل عام وأنتِ بخير يا ريماس! صنعتُ لكِ هدية صغيرة: مطربوكِ المفضلون وحلمكِ الكبير.',
           'Happy birthday, Remas! I made you a small gift: your favorite singers and your big dream.'),
        bi('أنا فخورٌ بكِ، وأعلم أنكِ ستصبحين طبيبة بإذن الله.',
           'I’m proud of you, and I know you’ll become a doctor, God willing.'),
        bi('أتمنى لكِ عامًا مليئًا بالفرح والنجاح.',
           'Wishing you a year full of joy and success.'),
      ],
      closing: bi('وعقبال ما نقول لكِ: يا دكتورة!', 'Soon we’ll call you Doctor!'),
      signature: bi('', ''), // e.g. bi('من ابن عمكِ', 'From your cousin')
    },
  },

  finale: {
    sentence: bi(
      'كل حلمٍ كبير يبدأ بخطوة صغيرة.',
      'Every big dream starts with one small step.',
    ),
    end: bi('عيد ميلاد سعيد.', 'Happy Birthday.'),
    signature: bi('صُنع بعناية في عيد ميلادكِ.', 'Made with care, for your birthday.'),
    doctor: bi('د. ريماس', 'Dr. Remas'),
  },

  /* ── Her calling (doctor theme) ── */
  calling: {
    title: bi('حلمها الكبير', 'Her Calling'),
    subtitle: bi('طبيبة المستقبل', 'A doctor in the making'),
    plate: bi('ما يحمله الطبيب في قلبه', 'What a Doctor Carries'),
    note: bi('أمنياتٌ لرحلتها القادمة.', 'Wishes for the road ahead.'),
    // x / y: percent on the heart drawing. ty: where the note hangs.
    qualities: [
      { side: 'left', x: 38, y: 40, ty: 24, label: bi('الرحمة', 'Compassion') },
      { side: 'left', x: 46, y: 72, ty: 76, label: bi('الصبر', 'Patience') },
      { side: 'right', x: 82, y: 14, ty: 24, label: bi('العلم', 'Knowledge') },
      { side: 'right', x: 74, y: 62, ty: 76, label: bi('الإصرار', 'Perseverance') },
    ],
    rx: {
      title: bi('وصفة للعام القادم', 'A Prescription for the Year Ahead'),
      items: [
        bi('الشجاعة: جرعة يوميًا', 'Courage: one dose daily'),
        bi('الصبر: عند الحاجة', 'Patience: as needed'),
        bi('الفضول: بلا حدود', 'Curiosity: unlimited'),
        bi('الراحة: بأمر الطبيب', 'Rest: doctor’s orders'),
        bi('الضحك: بكثرة', 'Laughter: generously'),
      ],
      stamp: bi('معتمدة', 'Approved'),
      sign: bi('كُتبت بعناية', 'Prescribed with care'),
    },
  },

  /* ── Birthday medical report (playful) ── */
  report: {
    clinic: bi('مركز ريماس الطبي', 'Remas Medical Center'),
    title: bi('تقرير طبي: عيد ميلاد', 'Birthday Medical Report'),
    fields: [
      { label: bi('الاسم', 'Name'), value: bi('ريماس', 'Remas') },
      { label: bi('الحالة', 'Condition'), value: bi('عامٌ أكبر', 'One year older') },
      { label: bi('العلاج', 'Treatment'), value: bi('كعكة وعائلة، يوميًا', 'Cake and family, daily') },
      { label: bi('التوقعات', 'Prognosis'), value: bi('دكتورة، قريبًا', 'Doctor, one day') },
    ],
    labsTitle: bi('نتائج التحاليل', 'Lab Results'),
    labs: [
      { name: bi('السعادة', 'Happiness'), value: 100 },
      { name: bi('الضحك', 'Laughter'), value: 100 },
      { name: bi('الطموح', 'Ambition'), value: 100 },
      { name: bi('حب الكعكة', 'Love of cake'), value: 100 },
    ],
    verdict: bi('ممتاز', 'Excellent'),
    id: {
      role: bi('طبيبة المستقبل', 'Future Doctor'),
      back: [bi('صالحة مدى الحياة', 'Valid for life'), bi('الكعك: بلا حدود', 'Cake access: unlimited'), bi('الأحضان: مسموحة', 'Hugs: authorized')],
    },
    note: bi('ملاحظة الطبيب: احتفلي!', 'Doctor’s note: celebrate!'),
    sign: bi('الطبيبة المشرفة: د. ريماس (تحت التدريب)', 'Chief physician: Dr. Remas (in training)'),
  },

  /* ── Her favorite singers ──
   * For each one: put an mp3 in /public/voices and set `song.src` (e.g. '/voices/ramy.mp3')
   * and the song's title. With no file, that card shows the singer only (no play button). */
  voices: {
    title: bi('أصواتها المفضلة', 'Her Favorite Voices'),
    intro: bi('اضغطي على الأسطوانة للتشغيل.', 'Press a record to play.'),
    singers: [
      { name: bi('رامي صبري', 'Ramy Sabry'), song: { title: bi('', 'Demo tune one'), src: 'voices/demo1.mp3' } },
      { name: bi('تامر عاشور', 'Tamer Ashour'), song: { title: bi('', 'Demo tune two'), src: 'voices/demo2.mp3' } },
      { name: bi('فضل شاكر', 'Fadl Shaker'), song: { title: bi('', 'Demo tune three'), src: 'voices/demo3.mp3' } },
    ],
    /* The three demo tunes above are placeholders: replace src and title with her singers' real songs. */
    /* "Name that song": appears by itself once at least two singers above have an mp3.
       She hears a few seconds of a song and picks which one it is. */
    game: {
      title: bi('خمّني الأغنية', 'Name That Song'),
      intro: bi('', 'Hear a few seconds. Pick the song.'),
      clipSeconds: 8,
      start: bi('ابدئي', 'Start'),
      play: bi('شغّلي المقطع', 'Play the clip'),
      replay: bi('أعيدي', 'Replay'),
      next: bi('التالي', 'Next'),
      again: bi('مرة أخرى', 'Play again'),
      right: bi('صحيح!', 'Correct!'),
      wrong: bi('ليس تمامًا', 'Not quite'),
      /* Grade by number of correct answers, from best to worst. `min` is the share correct (0 to 1). */
      grades: [
        { min: 1, label: bi('سمّيعة حقيقية', 'Diagnosis: true fan'), confetti: true },
        { min: .5, label: bi('أذن ممتازة', 'Diagnosis: excellent ear'), confetti: false },
        { min: 0, label: bi('حاولي مرة أخرى', 'Prescription: more listening'), confetti: false },
      ],
    },
  },

  /* ── iPhone lock screen shown before the gift (notifications + swipe up) ── */
  lock: {
    hint: 'Swipe up to open',
    notes: [
      { app: 'Family', icon: '💜', title: 'Happy birthday, Remas! 🎂', body: 'Everyone is thinking of you today.' },
      { app: 'Gift', icon: '🎁', title: 'A small gift is waiting', body: 'Swipe up to open it.' },
      { app: 'Calendar', icon: '🩺', title: 'Now: your birthday', body: 'Dr. Remas is off duty today.' },
    ],
  },

  /* ── Book-opening scene (under the portrait) ── */
  bookScene: {
    title: bi('طبيبة المستقبل', 'A Future Doctor'),
    text: bi('', ''),
    notes: [bi('حلمٌ كبير', 'a big dream'), bi('إصرارٌ جميل', 'beautiful persistence'), bi('عائلةٌ فخورة', 'a proud family'), bi('مستقبلٌ مشرق', 'a bright future')],
  },

  /* ── DNA scene ── */
  dna: {
    title: bi('مكتوبٌ في جيناتها', 'It’s in her DNA.'),
    sub: bi('', 'Future doctor, confirmed by science*'),
    note: '*not peer reviewed',
  },

  /* ── The Road to Dr. Remas ── */
  road: {
    title: bi('الطريق إلى د. ريماس', 'The Road to Dr. Remas'),
    intro: bi('', ''),
    stops: [
      { icon: 'dream', title: bi('الحلم', 'The Dream'), text: bi('حلمٌ كبير.', 'A big dream.') },
      { icon: 'study', title: bi('الدراسة', 'The Studies'), text: bi('سهرٌ طويل، وكتبٌ كثيرة.', 'Late nights, big books.') },
      { icon: 'exam', title: bi('الامتحانات', 'The Exams'), text: bi('كل امتحانٍ خطوةٌ أقرب.', 'Every exam, one step closer.') },
      { icon: 'train', title: bi('التدريب', 'The Training'), text: bi('تعلّمٌ للشفاء.', 'Learning to heal.') },
      { icon: 'doctor', title: bi('د. ريماس', 'Dr. Remas'), text: bi('العائلة كلها تحتفل.', 'The whole family celebrates.') },
    ],
  },

  /* ── Family wishes wall ──
   * Add short messages and the section appears. Leave `items` empty to hide it.
   * Example: { from: bi('ماما', 'Mom'), text: bi('كل سنة وانتِ طيبة يا قلبي', 'Happy birthday, my dear') } */
  wishes: {
    title: bi('أمنيات العائلة', 'Wishes from the Family'),
    intro: bi('', ''),
    items: [] as { from: Bi; text: Bi }[],
  },

  /* ── Her name in calligraphy (writes itself, and she can save it as a wallpaper).
     The outlines are drawn for the Arabic name ريماس. If you change `name`, the site shows it as plain text instead. ── */
  calligraphy: {
    title: bi('اسمكِ', 'Your Name'),
    intro: bi('', 'Written just for you.'),
    name: 'ريماس',
    sub: bi('', 'Remas'),
    again: bi('اكتبيه مجددًا', 'Write again'),
    save: bi('احفظيه خلفية', 'Save as wallpaper'),
    hint: bi('', 'Then set it as your wallpaper.'),
    filename: 'remas-calligraphy-wallpaper.png',
  },

  /* ── X-ray the gift: she drags across the box and sees what is inside. Keep three items (they match the three drawings:
     a cake, a heart held in arms, a family). ── */
  xray: {
    title: bi('أشعة الهدية', 'X-ray the Gift'),
    intro: bi('', 'Slide across to see what is inside.'),
    hint: bi('', 'Drag to scan'),
    header: bi('', 'Contents'),
    items: [bi('كعكة', 'Cake'), bi('أحضان بلا حدود', 'Hugs, unlimited'), bi('عائلة فخورة', 'One proud family')],
    done: bi('', 'Scan complete. Handle with love.'),
  },

  /* ── Doctor's handwriting: a scribbled prescription that turns readable as she scrolls. One entry per line. ── */
  handwriting: {
    title: bi('خط الأطباء', 'Doctor’s Handwriting'),
    intro: bi('', 'Famously unreadable. Let’s decode it.'),
    lines: [
      bi('كل عام وأنتِ بخير', 'Happy birthday, Remas!'),
      bi('', 'Take one dose of joy daily.'),
      bi('', 'Two slices of cake, with family.'),
      bi('', 'Refills: unlimited.'),
    ],
    sign: bi('', 'Prescribed with love, by your family'),
    decoded: bi('تم فك الشفرة', 'Decoded'),
  },

  /* ── Draw your heartbeat: what she draws becomes her signature in the finale (kept on her phone only). ── */
  heartbeat: {
    title: bi('نبضكِ', 'Your Heartbeat'),
    intro: bi('', 'Draw one beat. It becomes your signature.'),
    hint: bi('', 'Draw with your finger'),
    saved: bi('', 'Saved. Look for it in the finale.'),
    clear: bi('امسحي', 'Clear'),
    classic: bi('نبضة كلاسيكية', 'Use a classic beat'),
  },

  /* ── The constellation of Dr. Remas: connect the stars to draw the Rod of Asclepius. ── */
  constellation: {
    title: bi('كوكبتكِ', 'Your Constellation'),
    intro: bi('', 'Connect the stars in order.'),
    done: bi('', 'The stars agree.'),
    skip: bi('', 'Light them up for me'),
  },

  /* ── Patient chart (the playful twin of the birthday report, about her) ──
     value: a number counts up; any text (like '∞') is shown as is. fill: 0 to 100, how full the dial is. */
  chart: {
    title: bi('ملف المريضة', 'Patient Chart'),
    kicker: bi('', 'Observation chart'),
    fields: [
      { label: bi('المريضة', 'Patient'), value: bi('ريماس', 'Remas') },
      { label: bi('الجناح', 'Ward'), value: bi('جناح الاحتفال', 'Birthday Ward') },
      { label: bi('المشرفون', 'Attending'), value: bi('العائلة كلها', 'The whole family') },
    ],
    vitalsTitle: bi('العلامات الحيوية', 'Vital Signs'),
    vitals: [
      { label: bi('اللطف', 'Kindness'), value: 98 as number | string, unit: '/100', fill: 98, note: bi('', 'Dangerously high') },
      { label: bi('تحمّل الكعك', 'Cake Tolerance'), value: '∞' as number | string, unit: '', fill: 100, note: bi('', 'No upper limit found') },
      { label: bi('الطموح', 'Ambition'), value: 100 as number | string, unit: '/100', fill: 100, note: bi('', 'Stable and rising') },
      { label: bi('الأحضان', 'Hugs needed'), value: 24 as number | string, unit: 'h/day', fill: 100, note: bi('', 'Per the family') },
    ],
    status: bi('مستقرة ومتألقة', 'Stable and shining'),
    stamp: bi('جاهزة للكعك', 'Cleared for cake'),
    note: bi('', 'Doctor’s remarks: keep going, we’re proud.'),
  },

  /* ── The shareable lock-screen card ("Dr. Remas"): drawn as a picture she can save as a wallpaper.
     The top third is left calm on purpose, so the phone's own clock sits nicely there. ── */
  card: {
    title: bi('بطاقتكِ', 'Your Card'),
    intro: bi('', 'A lock screen made for you.'),
    kicker: bi('', 'Off duty today'),
    line: bi('طبيبة المستقبل، فخر العائلة.', 'Future doctor. The family’s pride.'),
    foot: bi('', 'Happy birthday, Remas'),
    save: bi('احفظي البطاقة', 'Save the card'),
    hint: bi('', 'Then set it as your wallpaper.'),
    filename: 'dr-remas-lock-screen.png',
  },

  /* ── Smile unfolding (inside the "future doctor" hero, driven by scrolling) ──
     With no photos set, her one portrait stays untouched while the light around it warms up as she scrolls,
     and the line below appears. With BOTH photos set it becomes a real crossfade from neutral to smiling
     (same crop for both: 498 x 863 pixels' proportions, e.g. 996 x 1726; files in /public/study, written like
     '/study/neutral.webp'). `focus` keeps the same point centered in both. */
  smile: {
    neutral: '',
    smiling: '',
    focus: '50% 32%',
    line: bi('بعض اللحظات جميلة، وبعض الابتسامات تجعلها لا تُنسى.', 'Some moments are beautiful. Some smiles make them unforgettable.'),
    lineLight: bi('بعض اللحظات جميلة، وبعض الأشخاص يجعلونها لا تُنسى.', 'Some moments are beautiful. Some people make them unforgettable.'),
  },

  /* The song starts when she taps "Enter Her World" (browsers only allow sound after a tap),
     with a button to pause it. Put a file in /public/music and set its path; '' disables music. */
  music: { src: '/music/song.mp3' as string, label: bi('الموسيقى', 'Music') },

  chapters: [
    { id: 'portrait', label: bi('اللوحة', 'Portrait') },
    { id: 'road', label: bi('الطريق', 'The Road') },
    { id: 'calling', label: bi('حلمها', 'Her Calling') },
    { id: 'wishes', label: bi('الأمنيات', 'Wishes') },
    { id: 'memories', label: bi('الذكريات', 'Memories') },
    { id: 'voices', label: bi('الأصوات', 'Voices') },
    { id: 'birthday', label: bi('عيد الميلاد', 'Birthday') },
    { id: 'finale', label: bi('الختام', 'Finale') },
    { id: 'keepsake', label: bi('هديتكِ', 'Keepsake') },
  ],

}
export type Site = typeof site
