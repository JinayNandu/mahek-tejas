/*
 * Everything a guest reads lives in this one file: names, dates, timings,
 * venues, map links and the words on each card. Change the words here and
 * the site follows; nothing else needs touching.
 *
 * The cards carry the couple's own wording. The wedding-day timings come
 * from the printed kankotri (Gujarati).
 */
window.INVITE = {
  bride: 'Mahek',
  groom: 'Tejas',
  hashtag: '#TejasMahektaRahe',

  // Hastmelap, Indian time: the moment the countdown on the last card counts down to.
  weddingAt: '2027-01-29T12:39:00+05:30',

  // The small words: buttons and labels.
  ui: {
    eyebrow: 'The wedding of',
    dateA: '29 · 01 · 2027',
    dateB: 'Mumbai',
    openMusic: 'Open with music',
    openQuiet: 'Open without music',
    openDirect: 'Go straight to the invitation',
    skip: 'Skip',
    home: 'Home',
    music: 'Music',
    musicOn: 'Music on',
    invitation: 'The invitation',
    venue: 'Venue',
    directions: 'Get Directions',
    calendar: 'Add to calendar',
    replay: 'Replay',
    days: 'days',
    hours: 'hours',
    minutes: 'minutes',
  },

  // The two invocations printed at the top of every kankotri page.
  invocation: ['॥ શ્રી ગણેશાય નમઃ ॥', '॥ શ્રી ભુવનેશ્વરી માઁ ॥'],

  /*
   * Venues. "Get Directions" opens Google Maps with directions to mapQuery.
   * To pin the exact spot instead, open the venue in Google Maps, tap Share,
   * copy the link and paste it into mapUrl.
   */
  venues: {
    friends: {
      name: 'Friends Banquets',
      lines: [
        'H. T. Desai Compound, Near Rustomjee International School,',
        'Jaywant Sawant Road, Dahisar (West), Mumbai',
      ],
      mapQuery: 'Friends Banquet, H. T. Desai Compound, Jaywant Sawant Road, Dahisar West, Mumbai 400068',
      mapUrl: '',
    },
    bhatia: {
      name: 'Bhatia Balrakshak Vidyalaya Society',
      lines: [
        'Bhatia Bal Rakshak Chowk, TPS Rd, Opp. Veer Savarkar Garden,',
        'Madhur Society, Borivali West, Mumbai, Maharashtra 400092',
      ],
      mapQuery: 'Bhatia Hall, Gate No. 2, Bhatia Bal Rakshak Chowk, TPS Road, opposite Veer Savarkar Garden, Borivali West, Mumbai 400092',
      mapUrl: '',
    },
  },

  // Words that drift across the opening scene, one sentence at a time.
  opening: [
    'From friends sharing countless stories to two hearts dreaming of one future, our journey has been nothing short of magical.',
    'With Shiv and Parvati’s blessings, here’s to our happily ever after.',
  ],

  /*
   * The first card: the invitation itself, line by line in the order it is read.
   * Each line says what kind it is, which decides how it is set:
   *   label   a small heading in gold capitals      strong  names in bold
   *   ask     a sentence in italics                 text    a plain sentence
   *   name    the bride or the groom, written large of      who they are the child of
   *   join    a linking word between gold rules     date    the day, set large
   *   place   the address, one entry per line
   */
  invitation: [
    ['label', 'With the divine blessings of our elders'],
    ['strong', ['Late Shri. Bhagwandas Nayak and', 'Smt. Pratibhaben Bhagwandas Nayak']],
    ['ask', 'We warmly invite you to bless and celebrate the wedding of our beloved daughter'],
    ['name', 'Mahek'],
    ['of', '(Daughter of Smt. Karishmaben Bhaveshbhai Nayak and Shri. Bhaveshbhai Bhagwandas Nayak)'],
    ['join', 'with'],
    ['name', 'Tejas'],
    ['of', '(Son of Smt. Vaishaliben Hirenbhai Mehta and Shri. Hirenbhai Mehta)'],
    ['join', 'on'],
    ['date', '29th January, 2027'],
    ['place', ['Bhatia Balrakshak Vidyalaya Society,', 'TPS Rd, Opp. Veer Savarkar Garden,', 'Borivali West, Mumbai - 400092']],
  ],

  /*
   * The cards that follow the invitation, in this order. On each:
   *   text      the paragraphs, as written
   *   photo     a picture of the couple (photoFocus: which part to keep in the arch;
   *             photoWide: a broad arch, for a picture taken sideways)
   *   schedule  what happens and when; `key` names the row to pick out
   *   venue     one of the venues above
   */
  events: [
    {
      id: 'haldi',
      title: 'Haldi',
      gu: 'પીઠી',
      text: [
        'A daughter is the light that brightens her home and forever holds a special place in her parents’ hearts. As our beloved Mahek gets ready to begin a beautiful new chapter, our hearts are filled with love, happiness and countless blessings for her.',
        'And now, it’s time to add a little sunshine, colour and haldi to the celebrations! We warmly invite you to join us, share our joy and make this special day even more memorable with your love and blessings.',
      ],
      photo: 'assets/photos/haldi.jpg',
      photoFocus: '52% 70%',
      photoWide: true,
      day: 'Thursday, 28th January 2027',
      schedule: [
        ['Mandap Muhurat', '7:30 am'],
        ['Grah Shanti', '8:00 am'],
        ['Pithi', '10:30 am'],
        ['Lunch', '12:30 pm'],
      ],
      key: 'Pithi',
      venue: 'friends',
    },
    {
      id: 'sangeet',
      title: 'Sangeet',
      gu: 'સંગીત સંધ્યા',
      text: [
        'A celebration filled with music, dance, laughter and endless joy! An evening to sway to melodies, twirl to the beats of Garba, sing along and create memories that will stay with us forever.',
        'So, put on your festive best, bring your dancing shoes and join us as we celebrate this special occasion with lots of love, laughter and togetherness!',
      ],
      photo: 'assets/photos/sangeet.jpg',
      photoFocus: '50% 100%',
      day: 'Thursday, 28th January 2027',
      schedule: [
        ['Sangeet Sandhya', '6:00 pm'],
        ['Dinner', '7:30 pm'],
      ],
      key: 'Sangeet Sandhya',
      venue: 'friends',
    },
    {
      id: 'wedding',
      title: 'The Wedding',
      gu: 'શુભ લગ્ન',
      text: [
        'Marriage is not merely the union of two individuals, but a sacred union of two hearts and two families. The seven steps of the Saptapadi are seven vows of companionship, respect, trust and devotion. The pheras taken with the sacred fire as witness are a holy pledge to walk together for life on the path of Dharma, Artha, Kama and Moksha.',
      ],
      photo: 'assets/photos/wedding.jpg',
      photoFocus: '50% 100%',
      day: 'Friday, 29th January 2027',
      schedule: [
        ['Baarat Arrival', '10:30 am'],
        ['Hastmelap', '12:39 pm'],
        ['Lunch', '1:00 pm'],
      ],
      key: 'Hastmelap',
      venue: 'bhatia',
      calendar: {
        title: 'Mahek & Tejas: The Wedding',
        // 10:30 AM to 3:00 PM IST, written in UTC.
        start: '20270129T050000Z',
        end: '20270129T093000Z',
      },
    },
  ],

  regards: {
    kicker: 'With Love',
    title: 'Warm Regards',
    gu: 'રૂડો પ્રસંગ આવ્યો અમ આંગણે, આવજો તમે હેત લઈ',
    photo: 'assets/photos/couple-lanterns.jpg',
    photoFocus: '50% 52%',
    hosts: 'Bhavesh, Karishma & Heer Nayak',
    hostsNote: 'and family',
    // each group: a small heading, then the names (one entry per line)
    groups: [
      { label: 'Eagerly awaiting your presence', names: ['Tushar & Bhavna Nayak', 'Kaushal & Tejal Purohit'] },
      { label: 'A special call from the sunshine of our family', names: ['Paarth, Supreet, Radhika, Raahi, Maahi, Pakhi, Shraddha & Vedica'] },
    ],
    countdown: 'Days to go',
  },
};
