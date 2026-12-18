/*
 * Everything a guest reads lives in this one file: names, dates, timings,
 * venues, map links and the lines on each card. Change the words here and
 * the site follows; nothing else needs touching.
 *
 * Source for the dates, timings, venues and family names: the printed
 * kankotri (Gujarati), pages 2 to 4.
 */
window.INVITE = {
  bride: 'Mahek',
  groom: 'Tejas',
  hashtag: '#TejasMahektaRahe',

  tagline: 'Two people, two personalities, one slightly filmy love story… and a lifetime to go!',

  // The two invocations printed at the top of every kankotri page.
  invocation: ['॥ શ્રી ગણેશાય નમઃ ॥', '॥ શ્રી ભુવનેશ્વરી માઁ ॥'],

  // Hastmelap, Indian time. Drives the countdown and the calendar entry.
  weddingAt: '2027-01-29T12:39:00+05:30',
  weddingDay: 'Friday',
  weddingDate: '29 January 2027',

  /*
   * Venues. "Get Directions" opens Google Maps with directions to mapQuery.
   * To pin the exact spot instead, open the venue in Google Maps, tap Share,
   * copy the link and paste it into mapUrl.
   */
  venues: {
    friends: {
      name: 'Friends Banquets',
      area: 'Dahisar (West), Mumbai',
      lines: [
        'H. T. Desai Compound, near Rustomjee International School',
        'Jaywant Sawant Road, Dahisar (West), Mumbai 400 068',
      ],
      mapQuery: 'Friends Banquet, H. T. Desai Compound, Jaywant Sawant Road, Dahisar West, Mumbai 400068',
      mapUrl: '',
    },
    bhatia: {
      name: 'Bhatia Balrakshak Hall',
      area: 'Borivali (West), Mumbai',
      lines: [
        'Gate No. 2, Bhatia Balrakshak Chowk, T.P.S. Road',
        'Opp. Veer Savarkar Garden, Borivali (West), Mumbai 400 092',
      ],
      mapQuery: 'Bhatia Hall, Gate No. 2, Bhatia Bal Rakshak Chowk, TPS Road, opposite Veer Savarkar Garden, Borivali West, Mumbai 400092',
      mapUrl: '',
    },
  },

  // Lines that drift across the opening scene.
  opening: [
    'On the ghats of Kashi, where the Ganga carries every prayer…',
    '…a love story begins, as timeless as Shiva and Parvati.',
  ],

  story: {
    kicker: 'Chapter One',
    title: 'Our Story',
    // Four frames, told in the couple's own line.
    beats: [
      { photo: 'assets/photos/story-1.jpg', scene: 'Scene 1', text: 'Two people', focus: '50% 45%' },
      { photo: 'assets/photos/story-2.jpg', scene: 'Scene 2', text: 'Two personalities', focus: '50% 55%' },
      { photo: 'assets/photos/story-3.jpg', scene: 'Scene 3', text: 'One slightly filmy love story…', focus: '55% 60%' },
      { photo: 'assets/photos/story-4.jpg', scene: 'The climax', text: '…and a lifetime to go!', focus: '48% 78%' },
    ],
  },

  families: {
    kicker: 'Chapter Two',
    title: 'Our Families',
    quote: 'A wedding is not only the meeting of two people, but the sacred coming together of two hearts and two families.',
    bride: {
      role: 'The Bride',
      name: 'Mahek',
      // each line: who she is to them, then their names
      lines: [
        ['Daughter of', 'Smt. Karishma & Shri Bhaveshbhai Nayak'],
        ['Granddaughter of', 'the late Smt. Pratibha Bhagwandas Vitthaldas Nayak'],
      ],
      roots: 'Vadnagar · Mumbai',
    },
    groom: {
      role: 'The Groom',
      name: 'Tejas',
      lines: [
        ['Son of', 'Smt. Vaishaliben & Shri Hirenbhai Mehta'],
      ],
      roots: 'Rajkot · Mumbai',
    },
    blessings: {
      label: 'With the blessings of our elders',
      names: [
        'Late Smt. Maniben Vitthaldas Panchotiya',
        'Late Smt. Pratibhaben Bhagwandas Nayak',
        'Smt. Jyotsnaben Ghanshyam Vyas',
      ],
    },
  },

  events: [
    {
      id: 'mehendi',
      kicker: 'Chapter Three',
      title: 'Ganesh Pooja & Mehendi',
      line: 'With Lord Ganesha’s blessings the celebrations begin, and the henna deepens with love.',
      // Not printed in the kankotri: fill these in and the card completes itself.
      day: '',
      time: '',
      venue: '',
      pending: 'Date, time and venue to be shared soon',
    },
    {
      id: 'haldi',
      kicker: 'Chapter Four',
      title: 'Haldi',
      gu: 'પીઠી',
      line: 'A golden morning of turmeric, laughter and blessings.',
      day: 'Thursday, 28 January 2027',
      time: '10:30 AM',
      venue: 'friends',
      also: [
        ['Mandap Muhurat', '7:30 AM'],
        ['Grah Shanti', '8:00 AM'],
        ['Lunch', '12:30 PM'],
      ],
    },
    {
      id: 'sangeet',
      kicker: 'Chapter Five',
      title: 'Sangeet Sandhya',
      gu: 'સંગીત સંધ્યા',
      line: 'A night of sur, taal and dhamaal. We will twirl in garba, dance, sing and gather a bagful of memories. Come dressed to dazzle!',
      day: 'Thursday, 28 January 2027',
      time: '6:00 PM',
      venue: 'friends',
      also: [
        ['Rudu Mameru', '4:30 PM'],
        ['Dinner', '7:30 PM'],
      ],
    },
    {
      id: 'wedding',
      kicker: 'Chapter Six',
      title: 'The Wedding',
      gu: 'શુભ લગ્ન',
      line: 'Seven steps around the sacred fire, seven promises, and the beginning of forever.',
      day: 'Friday, 29 January 2027',
      time: '',
      venue: 'bhatia',
      schedule: [
        ['Jaan Aagman', '10:30 AM'],
        ['Hastmelap', '12:39 PM'],
        ['Swaruchi Bhojan', '1:00 PM'],
      ],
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
    line: 'A joyous occasion is at our doorstep. Come, and bring your love.',
    photo: 'assets/photos/couple-lanterns.jpg',
    photoFocus: '50% 52%',
    hosts: 'Bhavesh & Karishma Nayak',
    hostsNote: 'and family',
    awaiting: {
      label: 'Eagerly awaiting you',
      names: [
        'Tushar & Bhavna Nayak',
        'Kaushal & Tejal Purohit',
        'Parth · Heer · Supreet · Radhika',
      ],
    },
    little: {
      label: 'A special call from the little ones',
      names: 'Heer, Parth, Supreet, Radhika, Shraddha, Vedika, Mahi, Rahi & Pakhi',
    },
  },
};
