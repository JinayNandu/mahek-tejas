/*
 * The Gujarati editions. The same cards as js/content.js, carrying the words
 * of the printed kankotri exactly as they are printed there (pages 2 to 4),
 * spelling included. Change the Gujarati words here and nowhere else.
 */
window.INVITE = {
  bride: 'મહેક',
  groom: 'તેજસ',
  hashtag: '#TejasMahektaRahe',

  // Hastmelap, Indian time: the moment the countdown on the last card counts down to.
  weddingAt: '2027-01-29T12:39:00+05:30',

  // The small words: buttons and labels. `digits` writes the countdown in Gujarati numerals.
  ui: {
    eyebrow: 'શુભ લગ્\u200Dન',
    dateA: '૨૯ · ૦૧ · ૨૦૨૭',
    dateB: 'મુંબઈ',
    openMusic: 'સંગીત સાથે ખોલો',
    openQuiet: 'સંગીત વગર ખોલો',
    openDirect: 'સીધા આમંત્રણ પર જાઓ',
    skip: 'આગળ વધો',
    home: 'હોમ',
    music: 'સંગીત',
    musicOn: 'સંગીત ચાલુ',
    invitation: 'આમંત્રણ',
    venue: 'શુભ સ્થળ',
    directions: 'સ્થળનો નકશો',
    calendar: 'કેલેન્ડરમાં ઉમેરો',
    replay: 'ફરી જુઓ',
    days: 'દિવસ',
    hours: 'કલાક',
    minutes: 'મિનિટ',
    digits: '૦૧૨૩૪૫૬૭૮૯',
  },

  // The two invocations printed at the top of every kankotri page.
  invocation: ['॥ શ્રી ગણેશાય નમઃ ॥', '॥ શ્રી ભુવનેશ્વરી માઁ ॥'],

  /*
   * Venues, as printed. The map button opens Google Maps with directions to
   * mapQuery; to pin the exact spot instead, paste the venue's Google Maps
   * share link into mapUrl.
   */
  venues: {
    friends: {
      label: 'શુભ સ્થળ',
      name: 'ફ્રેન્ડસ બેન્કવેટ્સ',
      lines: [
        'એચ. ટી. દેસાઈ કમ્પાઉન્ડ, રૂસ્તમજી ઈન્ટરનેશનલ સ્કૂલની પાસે,',
        'જયવંત સાવંત રોડ, દહિસર (વેસ્ટ), મુંબઈ – ૪૦૦ ૦૬૮.',
      ],
      mapQuery: 'Friends Banquet, H. T. Desai Compound, Jaywant Sawant Road, Dahisar West, Mumbai 400068',
      mapUrl: '',
    },
    bhatia: {
      label: 'શુભ લગ્\u200Dન સ્થળ',
      name: 'ભાટીયા બાલરક્ષક હૉલ ગેટ નં. ૨,',
      lines: [
        'ભાટીયા બાલરક્ષક ચોક, ટી.પી.એસ. રોડ,',
        'વીર સાવરકર ગાર્ડનની સામે, મધુર સોસાયટી,',
        'બોરીવલી (પશ્ચિમ), મુંબઈ – ૪૦૦ ૦૯૨.',
      ],
      mapQuery: 'Bhatia Hall, Gate No. 2, Bhatia Bal Rakshak Chowk, TPS Road, opposite Veer Savarkar Garden, Borivali West, Mumbai 400092',
      mapUrl: '',
    },
  },

  // Words that drift across the opening scene: two lines of the kankotri.
  opening: [
    'અમારી કુળદેવી શ્રી ભુવનેશ્વરી માતાની અસીમ કૃપાથી…',
    'રૂડો પ્રસંગ આવ્યો અમ આંગણે આવજો તમે હેત લઈ',
  ],

  // The first card: the invitation, as on page 2 of the kankotri (see js/content.js for the kinds of line).
  invitation: [
    ['ask', 'સુજ્ઞ મહાશય શ્રી,'],
    ['text', 'સહર્ષ જણાવવાંનું કે અમારી કુળદેવી શ્રી ભુવનેશ્વરી માતાની અસીમ કૃપાથી'],
    ['of', 'સ્વ. પ્રતિભા ભગવાનદાસ વિઠ્ઠલદાસ નાયકની પૌત્રી'],
    ['name', 'ચિ. મહેક'],
    ['of', 'અ.સૌ. કરિશ્મા અને ભાવેશભાઈ નાયકની સુપુત્રી, વડનગર નિવાસી, હાલ મુંબઈ'],
    ['join', 'ના શુભ લગ્\u200Dન'],
    ['name', 'ચિ. તેજસ'],
    ['of', 'અ.સૌ. વૈશાલીબેન અને શ્રી હિરેનભાઈ મહેતાના સુપુત્ર, રાજકોટ નિવાસી, હાલ મુંબઈ'],
    ['strong', 'સાથે સંવત ૨૦૮૩ ના પોષ વદ આઠમ શુક્રવાર, તા. ૨૯-૧-૨૦૨૭ ના શુભદિને નિરધાર્યા છે.'],
    ['text', 'અમારા કુટુંબને આ શુભદિને મહેકતું રાખીને સાસરીમાં મહેક પ્રસરાવવા જઈ રહેલી અમારી લાડલી દીકરીના શુભ પ્રસંગે નવદંપતિને આશીર્વાદ આપવા પધારી શોભામાં અભિવૃધ્ધિ કરશોજી.'],
    ['label', 'શુભ લગ્\u200Dન સ્થળ'],
    ['place', [
      'ભાટીયા બાલરક્ષક હૉલ ગેટ નં. ૨,',
      'ભાટીયા બાલરક્ષક ચોક, ટી.પી.એસ. રોડ,',
      'વીર સાવરકર ગાર્ડનની સામે, મધુર સોસાયટી,',
      'બોરીવલી (પશ્ચિમ), મુંબઈ – ૪૦૦ ૦૯૨.',
    ]],
  ],

  /*
   * The cards that follow the invitation (see js/content.js for what each entry is).
   * Two more here:  lead   a small heading over the paragraphs
   *                 extra  a heading and a few names that belong to one of the day's events
   */
  events: [
    {
      id: 'haldi',
      title: 'માંગલિક પ્રસંગો',
      text: [
        'દીકરી તો ઘરની રોનક અને માતાપિતાના હૃદયનો અભિન્ન ટુકડો કહેવાય.',
        'આજે અમારી મહેક પોતાના નવા જીવનના સેવેલા સ્વપ્નાઓ સાથે એક નવી સફરે પ્રસ્થાન કરી રહી છે.',
      ],
      photo: 'assets/photos/haldi.jpg',
      photoFocus: '52% 70%',
      photoWide: true,
      day: 'સંવત ૨૦૮૩ ના પોષ વદ સાતમ ને ગુરૂવાર, તા. ૨૮-૧-૨૦૨૭',
      schedule: [
        ['મંડપ મુહૂર્ત', 'સવારે ૭.૩૦ કલાકે'],
        ['ગ્રહશાંતી', 'સવારે ૮.૦૦ કલાકે'],
        ['પીઠી', 'સવારે ૧૦.૩૦ કલાકે'],
        ['ભોજન સમારંભ', 'બપોરે ૧૨.૩૦ કલાકે'],
      ],
      key: 'પીઠી',
      venue: 'friends',
    },
    {
      id: 'sangeet',
      title: 'સંગીત સંધ્યા',
      lead: 'ટહુકો',
      text: [
        'અમારી મહેકની સંગીત સંધ્યા છે, સૂર, તાલ અને ધમાલની રાત છે,',
        'ગરબે ઘૂમીશું, નાચીશું, ગાઈશું, યાદોની ઝોળી ભરી લઈશું',
        'સજી – ધજીને આવજો, અમારી સાથે રમવા જરૂર પધારજો.',
      ],
      photo: 'assets/photos/sangeet.jpg',
      photoFocus: '50% 100%',
      day: 'ગુરૂવાર, તા. ૨૮-૧-૨૦૨૭',
      schedule: [
        ['રૂડુ મામેરૂ', 'સાંજે ૪.૩૦ કલાકે'],
        ['સંગીત સંધ્યા', 'સાંજે ૬.૦૦ કલાકે'],
        ['સ્વરૂચિ ભોજન', 'સાંજે ૭.૩૦ કલાકે'],
      ],
      key: 'સંગીત સંધ્યા',
      extra: {
        label: 'રૂડુ મામેરૂ',
        names: [
          'શ્રી પ્રકાશચંદ્ર શ. વ્યાસ',
          'અ.સૌ. ઈન્દીરા પ્ર. વ્યાસ',
          'શ્રી મનીષ પ્ર. વ્યાસ',
          'અ.સૌ. મોનિકા મ. વ્યાસ',
          'શ્રી મૌલિક પ્ર. વ્યાસ',
          'અ.સૌ. સુનીતા મૌ. વ્યાસ',
        ],
      },
      venue: 'friends',
    },
    {
      id: 'wedding',
      title: 'શુભ લગ્\u200Dન',
      text: [
        'લગ્\u200Dન એટલે માત્ર બે વ્યક્તિનું મિલન નહીં, બે હૃદય અને બે પરિવાર વચ્ચેનું પવિત્ર મિલન.',
        'સપ્તપદીનાં સાત પગલાં એટલે સાથ, સન્માન, વિશ્વાસ અને સમર્પણનાં સાત વચનો.',
        'અગ્\u200Dનિની સાક્ષીએ લેવાતા ફેરા ધર્મ, અર્થ, કામ અને મોક્ષના માર્ગે જીવનભર સાથ આપવાનો પવિત્ર સંકલ્પ.',
      ],
      photo: 'assets/photos/wedding.jpg',
      photoFocus: '50% 100%',
      day: 'સંવત ૨૦૮૩ ના પોષ વદ આઠમ શુક્રવાર, તા. ૨૯-૧-૨૦૨૭',
      schedule: [
        ['જાન આગમન', 'સવારે ૧૦.૩૦ કલાકે'],
        ['હસ્તમેળાપ', 'બપોરે ૧૨.૩૯ કલાકે'],
        ['સ્વરૂચિ ભોજન', 'બપોરે ૧.૦૦ કલાકે'],
      ],
      key: 'હસ્તમેળાપ',
      venue: 'bhatia',
      calendar: {
        title: 'મહેક અને તેજસ: શુભ લગ્\u200Dન',
        // 10:30 AM to 3:00 PM IST, written in UTC.
        start: '20270129T050000Z',
        end: '20270129T093000Z',
      },
    },
  ],

  // The last card: the couplet, the parents' blessing and their names, then everyone who signs the kankotri.
  regards: {
    gu: 'રૂડો પ્રસંગ આવ્યો અમ આંગણે આવજો તમે હેત લઈ',
    verse: [
      'એકબીજાનો આનંદ બની, આધાર બની શ્રેષ્ઠ મિત્ર બનજો,',
      'તમારા વહાલથી ઘર ભરાયેલું રહે, સ્નેહથી સંબંધ મહેકતો રહે,',
      'પ્રેમને સમજણથી, સમજણને ધીરજથી, ધીરજને વિશ્વાસથી સીંચતા રહેજો.',
      'તમારા સંસારમાં સુખ, શાંતિ અને સૌભાગ્યની મહેક સદા પ્રસરતી રહે,',
      'એવા અમારા વહાલભર્યા અંતરના આશીર્વાદ.',
    ],
    photo: 'assets/photos/couple-lanterns.jpg',
    photoFocus: '50% 52%',
    hosts: 'ભાવેશ – કરિશ્મા નાયક',
    groups: [
      {
        label: 'સ્નેહાધીન',
        names: [
          'સ્વ. મણીબેન વિઠ્ઠલદાસ પાંચોટિયા',
          'સ્વ. પ્રતિભાબેન ભગવાનદાસ નાયક',
          'અ.સૌ. જ્યોત્સનાબેન ઘનશ્યામ વ્યાસ',
        ],
      },
      {
        label: 'દર્શનાભિલાષી',
        names: [
          'શ્રી તુષાર ભગવાનદાસ નાયક',
          'અ.સૌ. ભાવના તુષાર નાયક',
          'શ્રી કૌશલ મહેન્દ્રભાઈ પુરોહિત',
          'અ.સૌ. તેજલ કૌશલ પુરોહિત',
          'કુમાર પાર્થ તુષાર નાયક',
          'કુમારી હીર ભાવેશ નાયક',
          'કુમાર સુપ્રીત કૌશલ પુરોહિત',
          'કુમારી રાધિકા કૌશલ પુરોહિત',
        ],
      },
      {
        label: 'શુભેચ્છક',
        names: ['હીર, પાર્થ, સુપ્રીત, રાધિકા, શ્રદ્ધા, વેદિકા, માહી, રાહી અને પાખી'],
      },
    ],
    countdown: 'શુભ લગ્\u200Dનને બાકી',
  },
};
