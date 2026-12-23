/* BELOW: everything the client will want to change lives here.
   All prices, dates, places left and contact details are sample data. */
window.BELOW = {
  courses: [
    { id: 'first',      name: 'First breath',      depth: 10, days: 1,  price: 140,  who: 'No experience needed', pitch: 'Feel what one calm breath can do.', gets: ['Pool session in the morning', 'Your first line in the sea', 'All the kit to borrow', 'Photos of your dive'] },
    { id: 'beginner',   name: 'Beginner course',   depth: 20, days: 4,  price: 690,  who: 'Most people start here', pitch: 'From the pool to 20 metres in four days.', gets: ['Everything in First breath', 'Three days in open water', 'Ear and breathing training', 'Rescue basics', 'Certificate to 20 metres'] },
    { id: 'freefall',   name: 'Free fall course',  depth: 30, days: 5,  price: 840,  who: 'For certified divers', pitch: 'Learn to stop swimming and let the sea take you.', gets: ['Everything in Beginner', 'Four days on the line', 'Free fall coaching', 'Video of every dive', 'Certificate to 30 metres'] },
    { id: 'deep',       name: 'Deep course',       depth: 40, days: 6,  price: 980,  who: 'After 20 logged dives', pitch: 'Forty metres, on the line, with your coach.', gets: ['Two coaches on the line', 'Certificate to 40 metres'] },
    { id: 'instructor', name: 'Instructor course', depth: 40, days: 12, price: 1650, who: 'Learn to teach it', pitch: 'Make the sea your job.', gets: ['Teach real classes with us', 'Licence to teach to 20 metres'] }
  ],
  events: [
    { id: 'mantas',   name: 'Morning with the mantas',    days: 1, price: 140, depth: 10, time: '3 hours', pitch: 'They glide in to be cleaned. You just float.' },
    { id: 'sardines', name: 'Sardine run at first light', days: 1, price: 95,  depth: 5, time: '2 hours', pitch: 'Thousands of them, turning as one.' },
    { id: 'moon',     name: 'Full moon night dive',       days: 1, price: 120, depth: 8, time: '2 hours', pitch: 'One torch, one breath, and the moon above you.' },
    { id: 'liberty',  name: 'Sunrise on the wreck',       days: 1, price: 110, depth: 12, time: '3 hours', pitch: 'A cargo ship that became a reef.' },
    { id: 'bluehole', name: 'Blue Hole weekend',          days: 2, price: 260, depth: 20, time: '2 days', pitch: 'Reef first, then nothing but blue under you.' },
    { id: 'cave',     name: 'Cave light day',             days: 1, price: 130, depth: 10, time: '4 hours', pitch: 'Swim through the light as it falls in.' }
  ],
  places: {
    maldives: { name: 'Maldives', country: 'South Ari Atoll', at: [3.50, 72.90], spot: [3.5290, 72.9265], meet: 'Dive jetty, Dhigurah', zone: 'Indian/Maldives' },
    dahab:    { name: 'Dahab',    country: 'Egypt',       at: [28.50, 34.52],  spot: [28.4990, 34.5190], meet: 'Lighthouse beach, Dahab',        zone: 'Africa/Cairo' },
    moalboal: { name: 'Moalboal', country: 'Philippines', at: [9.95, 123.37],  spot: [9.9487, 123.3668], meet: 'Panagsama beach, Moalboal',      zone: 'Asia/Manila' },
    tulamben: { name: 'Tulamben', country: 'Bali',        at: [-8.27, 115.59], spot: [-8.2744, 115.5926], meet: 'Wreck beach car park, Tulamben', zone: 'Asia/Makassar' },
    gozo:     { name: 'Gozo',     country: 'Malta',       at: [36.05, 14.19],  spot: [36.0535, 14.1915], meet: 'Inland Sea, Dwejra',             zone: 'Europe/Malta' }
  },
  /* who leads the hosted dives. invented people with sample details, one for each place */
  leaders: {
    maldives: { name: 'Aisha Naseer', role: 'Master instructor', years: 11 },
    moalboal: { name: 'Rico Santos',  role: 'Dive guide',        years: 14 },
    dahab:    { name: 'Karim Adel',   role: 'Head of training',  years: 19 },
    tulamben: { name: 'Made Ayu',     role: 'Wreck guide',       years: 8 },
    gozo:     { name: 'Luca Vella',   role: 'Cave guide',        years: 16 }
  },
  /* what, where, first day (YYYY-MM-DD), start times in local time, places left */
  sessions: [
    ['first',      'dahab',    '2027-01-09', ['08:00', '13:00'], 4],
    ['beginner',   'dahab',    '2027-01-14', ['07:30'], 3],
    ['freefall',   'dahab',    '2027-01-19', ['07:30'], 2],
    ['beginner',   'moalboal', '2027-01-25', ['07:00'], 4],
    ['mantas',     'maldives', '2027-01-23', ['07:30'], 6],
    ['sardines',   'moalboal', '2027-01-30', ['06:00'], 6],
    ['first',      'dahab',    '2027-02-06', ['08:00', '13:00'], 6],
    ['beginner',   'dahab',    '2027-02-11', ['07:30'], 4],
    ['moon',       'dahab',    '2027-02-20', ['18:30'], 8],
    ['freefall',   'dahab',    '2027-02-23', ['07:30'], 4],
    ['first',      'dahab',    '2027-03-06', ['08:00', '13:00'], 6],
    ['beginner',   'maldives', '2027-02-25', ['08:00'], 4],
    ['beginner',   'dahab',    '2027-03-09', ['07:30'], 4],
    ['liberty',    'tulamben', '2027-03-14', ['05:45'], 5],
    ['deep',       'dahab',    '2027-03-15', ['07:00'], 3],
    ['beginner',   'moalboal', '2027-03-25', ['07:00'], 4],
    ['mantas',     'maldives', '2027-03-27', ['07:30'], 6],
    ['bluehole',   'dahab',    '2027-04-03', ['08:00'], 10],
    ['first',      'dahab',    '2027-04-10', ['08:00', '13:00'], 6],
    ['beginner',   'dahab',    '2027-04-15', ['07:30'], 4],
    ['freefall',   'dahab',    '2027-04-20', ['07:30'], 4],
    ['instructor', 'dahab',    '2027-04-26', ['07:00'], 4],
    ['first',      'dahab',    '2027-05-08', ['08:00', '13:00'], 6],
    ['beginner',   'tulamben', '2027-05-13', ['07:00'], 4],
    ['moon',       'dahab',    '2027-05-20', ['19:30'], 8],
    ['freefall',   'gozo',     '2027-05-25', ['08:30'], 4],
    ['cave',       'gozo',     '2027-06-05', ['10:00', '14:00'], 8],
    ['beginner',   'gozo',     '2027-06-10', ['08:30'], 4],
    ['sardines',   'moalboal', '2027-06-19', ['06:00'], 8]
  ],
  /* the gallery of past dives, in the same order as the photos in gallery-art.js. sample captions */
  past: [
    { name: 'First morning in the water', where: 'Moalboal, Philippines', when: '14 Nov 2026', depth: 2, by: 'Rico', group: 6, water: 28, text: 'Nobody wanted to go first. Ten minutes later nobody wanted to get out.' },
    { name: 'Down the line together', where: 'Dahab, Egypt', when: '3 Oct 2026', depth: 18, by: 'Karim', group: 4, water: 25, text: 'Two divers, one line, and a slow count of twenty on the way down.' },
    { name: 'Over the coral garden', where: 'Dahab, Egypt', when: '4 Oct 2026', depth: 6, by: 'Lena', group: 6, water: 25, text: 'The reef starts two fin kicks from the beach. Lena stayed over it for an hour.' },
    { name: 'Side by side with a manta', where: 'South Ari Atoll, Maldives', when: '21 Nov 2026', depth: 9, by: 'Aisha', group: 5, water: 29, text: 'It came up from the blue, turned once around her, and stayed for four passes.' },
    { name: 'Last evening on board', where: 'South Ari Atoll, Maldives', when: '22 Nov 2026', depth: 0, by: 'Aisha', group: 5, water: 29, text: 'Five days, nineteen dives and one very late dinner.' },
    { name: 'Ten seconds after 20 metres', where: 'Gozo, Malta', when: '12 Sep 2026', depth: 20, by: 'Luca', group: 4, water: 21, text: 'Her first time past 20 metres. She came up laughing.' },
    { name: 'All good?', where: 'Tulamben, Bali', when: '24 Oct 2026', depth: 5, by: 'Made', group: 2, water: 28, text: 'The sign you will use most. It is a question and an answer.' },
    { name: 'Inside the sardine run', where: 'Moalboal, Philippines', when: '15 Nov 2026', depth: 7, by: 'Rico', group: 6, water: 28, text: 'About a million fish, and they open up like a curtain when you swim in.' },
    { name: 'Past the old wreck', where: 'Tulamben, Bali', when: '25 Oct 2026', depth: 12, by: 'Made', group: 4, water: 27, text: 'She sank in 1942 and turned into a garden. You can reach her on a first dive.' },
    { name: 'Drying in the sun', where: 'South Ari Atoll, Maldives', when: '21 Nov 2026', depth: 0, by: 'Aisha', group: 5, water: 29, text: 'Same line, same fins, same deck. Ready again at six.' },
    { name: 'The way back up', where: 'Dahab, Egypt', when: '4 Oct 2026', depth: 15, by: 'Karim', group: 4, water: 25, text: 'The best part of any dive is the light coming back.' },
    { name: 'Tea after the last dive', where: 'Moalboal, Philippines', when: '15 Nov 2026', depth: 0, by: 'Rico', group: 6, water: 28, text: 'Wet hair, hot tea, and everyone tells the same story twice.' },
    { name: 'A turtle says hello', where: 'South Ari Atoll, Maldives', when: '22 Nov 2026', depth: 4, by: 'Aisha', group: 5, water: 29, text: 'She ate, she looked, she swam on. We stayed still and let her pass.' },
    { name: 'Night on the wall', where: 'Dahab, Egypt', when: '3 Oct 2026', depth: 8, by: 'Karim', group: 4, water: 23, text: 'Torches on, voices low. The coral opens up to feed after dark.' },
    { name: 'Light in the cave', where: 'Gozo, Malta', when: '13 Sep 2026', depth: 10, by: 'Luca', group: 4, water: 20, text: 'From eleven to noon the sun falls straight through the roof.' },
    { name: 'Someone goes first', where: 'Moalboal, Philippines', when: '14 Nov 2026', depth: 0, by: 'Rico', group: 6, water: 28, text: 'Someone always does. Then everyone does.' }
  ],
  /* what floats in the water along her swim. at: screens down, left: where it starts, as a share of the width (leave it out for the margin).
     tip: one of the four lessons below, a click opens the full text */
  facts: [
    { at: .90, label: 'Before you dive', tip: 'relax', text: 'Float, let your shoulders drop, and breathe slowly.' },
    { at: 2.40, label: 'With a turtle', nums: [['1.7×', 'pressure'], ['59%', 'lung size'], ['28°', 'water']], tip: 'turtle', title: 'Swim beside it, never above.', text: 'Above is its way to air.' },
    { at: 3.30, left: .67, label: 'On the way down', tip: 'equalise', text: 'Push a little air up from your throat, early and often.' },
    { at: 3.98, left: .54, label: '15 metres down', nums: [['2.5×', 'pressure'], ['40%', 'lung size'], ['26°', 'water']], title: 'Red is the first colour to go.', bars: [['Red', 9, '#ff7a6b'], ['Orange', 30, '#ffb45c'], ['Yellow', 45, '#ffe58a'], ['Green', 60, '#8fe6ac'], ['Blue', 84, '#7cc9ff']] },
    { at: 5.66, label: 'On every dive', nums: [['3.5×', 'pressure'], ['29%', 'lung size'], ['24°', 'water']], tip: 'buddy', text: 'One dives, one watches. At every depth.' }
  ],
  zoomOut: 1.55,      // screens of scroll from the photo gallery out to the globe
  /* the gear shelf. sample prices. every kind shares its text, facts and sizes below. the black piece is in the photo of the room, the other colours lie exactly on top of it: img/bay/id.webp. the first of each kind makes the full kit */
  gear: [
    { id: 'suit-black', kind: 'suit', color: 'Black', hex: '#1d1f21', name: 'Two piece suit', price: 240 },
    { id: 'suit-navy', kind: 'suit', color: 'Navy', hex: '#24345c', name: 'Two piece suit', price: 240 },
    { id: 'suit-olive', kind: 'suit', color: 'Olive', hex: '#565a42', name: 'Open cell suit', price: 310 },
    { id: 'mask-black', kind: 'mask', color: 'Black', hex: '#1d1f21', name: 'Low volume mask', price: 65 },
    { id: 'mask-blue', kind: 'mask', color: 'Blue', hex: '#22568a', name: 'Low volume mask', price: 65 },
    { id: 'mask-red', kind: 'mask', color: 'Red', hex: '#92302a', name: 'Low volume mask', price: 65 },
    { id: 'mask-white', kind: 'mask', color: 'White', hex: '#e4e5e3', name: 'Wide view mask', price: 80 },
    { id: 'watch-black', kind: 'watch', color: 'Black', hex: '#1d1f21', name: 'Dive watch', price: 320 },
    { id: 'watch-white', kind: 'watch', color: 'White', hex: '#e4e5e3', name: 'Dive watch', price: 320 },
    { id: 'watch-red', kind: 'watch', color: 'Red', hex: '#92302a', name: 'Dive watch', price: 335 },
    { id: 'fins-black', kind: 'fins', color: 'Carbon', hex: '#1d1f21', name: 'Long carbon fins', price: 290 },
    { id: 'fins-blue', kind: 'fins', color: 'Blue', hex: '#22568a', name: 'Long fins', price: 165 },
    { id: 'fins-red', kind: 'fins', color: 'Red', hex: '#92302a', name: 'Long fins', price: 165 },
    { id: 'fins-white', kind: 'fins', color: 'White', hex: '#e4e5e3', name: 'Glass fibre fins', price: 220 },
    { id: 'belt-black', kind: 'belt', color: 'Black', hex: '#1d1f21', name: 'Rubber weight belt', price: 55 },
    { id: 'belt-blue', kind: 'belt', color: 'Blue', hex: '#22568a', name: 'Rubber weight belt', price: 55 },
    { id: 'belt-sand', kind: 'belt', color: 'Sand', hex: '#b0a084', name: 'Rubber weight belt', price: 55 },
    { id: 'snorkel-black', kind: 'snorkel', color: 'Black', hex: '#1d1f21', name: 'Simple snorkel', price: 25 },
    { id: 'snorkel-blue', kind: 'snorkel', color: 'Blue', hex: '#22568a', name: 'Simple snorkel', price: 25 },
    { id: 'snorkel-red', kind: 'snorkel', color: 'Red', hex: '#92302a', name: 'Simple snorkel', price: 25 },
    { id: 'snorkel-white', kind: 'snorkel', color: 'White', hex: '#e4e5e3', name: 'Soft snorkel', price: 30 }
  ],
  kinds: {
    suit: { text: 'Warm, soft and close. The hood keeps the cold out of your ears.', facts: [['3 mm', 'thick'], ['24°', 'and up'], ['2', 'pieces']], sizes: ['XS', 'S', 'M', 'L', 'XL'], size: 'M' },
    fins: { text: 'One slow kick takes you a long way, so you save your breath.', facts: [['80 cm', 'blade'], ['680 g', 'each'], ['Soft', 'flex']], sizes: ['38 to 39', '40 to 41', '42 to 43', '44 to 45'], size: '40 to 41' },
    mask: { text: 'Sits close to your face, so it takes very little air to equalise.', facts: [['90 ml', 'inside'], ['160°', 'view'], ['160 g', 'weight']] },
    snorkel: { text: 'One soft tube and nothing that can break. Take it out before you dive.', facts: [['42 cm', 'long'], ['21 mm', 'wide'], ['95 g', 'weight']] },
    belt: { text: 'Grips your hips head down and opens with one pull.', facts: [['4 kg', 'weights'], ['1 pull', 'release'], ['110 cm', 'long']] },
    watch: { text: 'Shows your depth, your time down and how long to rest.', facts: [['100 m', 'depth'], ['30 h', 'battery'], ['Vibrates', 'alarm']] }
  },
  /* the dive: what the dial stops at. depth in metres. keep four levels: her route in route.js has four legs */
  levels: [
    { depth: 5,  name: 'The reef',  where: 'The reef',     title: 'Coral gardens, right below you.', text: 'Warm water, and sunlight all the way down.' },
    { depth: 10, name: 'Squeeze',   where: 'The drop-off', title: 'Your lungs are now half the size.', text: 'The water presses in. You stay soft, and let it.' },
    { depth: 20, name: 'Mantas',    where: 'Open blue',    title: 'Mantas glide in from the blue.',  text: 'They visit the reef so small fish can clean them.' },
    { depth: 30, name: 'Free fall', where: 'Free fall',    title: 'Stop swimming. You fall.',         text: 'Your heart slows down to save air.', heart: true }
  ],
  lessons: {
    relax: {
      title: 'The breath starts on your back',
      text: ['Good dives begin with two or three quiet minutes on the surface. You float, let your shoulders drop, and breathe the way you do just before sleep.',
             'Breathing hard and fast does not give you more oxygen. It hides the urge to breathe, which is your warning signal. So we never do it.',
             'The last breath is full but easy. Belly first, then chest. Then you turn and go.']
    },
    equalise: {
      title: 'Your ears set the pace',
      text: ['Water presses on your eardrums from the first metre. You push a little air up from your throat to meet it, with your nose pinched shut.',
             'Do it early and often, before you feel anything. If it hurts, stop, go up a metre and try again. Never push through pain.',
             'Nearly everyone can learn it. It is the skill we spend the most time on, starting dry in the classroom.']
    },
    buddy: {
      title: 'Nobody dives alone',
      text: ['One person dives and one person watches. Your buddy meets you on the way up and stays with you for thirty seconds after you surface.',
             'That rule holds in a pool, in a bath and in the calmest sea in the world. It is the one that keeps the sport safe.',
             'You will learn to be the buddy before you learn to go deep.']
    },
    turtle: {
      title: 'How to meet a turtle',
      text: ['Green turtles graze on seagrass and come up to breathe every few minutes. If you are calm, they carry on as if you were not there.',
             'Stay beside it, never above it, because above is the way to its next breath. Keep a few metres away and let it choose to come closer.',
             'Do not touch. Do not chase. The best encounters are the ones where you stop moving.']
    }
  },
  faq: [
    ['Do I need to be a strong swimmer?', 'You should be able to swim 100 metres without stopping, at your own pace. You do not need to be fast.'],
    ['How old do I have to be?', 'Eighteen, or sixteen with a parent’s signed permission.'],
    ['I can only hold my breath for 30 seconds.', 'That is a normal place to start. It grows quickly once you learn to relax.'],
    ['Do I need a medical check?', 'You fill in a health form when you book. If you answer yes to anything, a doctor has to sign it before you dive.'],
    ['What if the weather is bad?', 'We move the session or the place. If neither works, you choose a new date or get your money back.']
  ]
};
