// All copy and numbers below are taken from
// uploads/Abhishek Sharma Portfolio.pdf, uploads/Work-Portfolio_v2_Sept'26.pdf
// and his public LinkedIn profile (linkedin.com/in/azzbhishk) — including the
// experience history, article, volunteering, education and languages.
// Nothing is invented. Still missing: email, GitHub, phone, address — hidden.

export const profile = {
  firstName: 'Abhishek',
  fullName: 'Abhishek Sharma',
  roleLines: ['Growth strategy &', 'full-funnel marketing'],
  roleFull: 'Growth Strategy, Full-Funnel Marketing & Creative Direction',
  quote: {
    lead: 'Growth isn’t louder ads — it’s ',
    strong: ['being found first', 'earning the click'],
    tail: '.',
  },
  resume: '/media/Abhishek-Sharma-Portfolio.pdf',
  email: null,
  github: null,
  linkedin: 'https://www.linkedin.com/in/azzbhishk/',
  // Fill with real values only. Left empty = the UI hides them.
  portrait: '/media/portrait.webp',
};

export const menu = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'journey', label: 'Journey' },
  { id: 'experience', label: 'Experience' },
  { id: 'beyond', label: 'Beyond' },
  { id: 'contact', label: 'Contact' },
];

export const why = {
  kicker: 'Why me',
  title: ['Growth that', 'earns ', 'real results'],
  sentence:
    'Predictable scaling backed by multi-variant creative testing and intent-led SEO.',
  sentenceAccent: 'intent-led SEO',
  counters: [
    { value: 891, suffix: '%', decimals: 0, caption: 'Peak revenue growth' },
    { value: 250, suffix: '+', decimals: 0, caption: '#1 SERP rankings' },
    { value: 10, suffix: 'M+', decimals: 0, caption: 'Targeted reach' },
    { value: 8.17, suffix: 'x', decimals: 2, caption: 'Top ad ROAS' },
  ],
  hint: 'Scroll to open the door',
};

export const about = {
  label: 'About me',
  statement: [
    { text: 'I build growth engines that ' },
    { text: 'rank first, convert, and compound', accent: true },
    { text: '.' },
  ],
  paragraph:
    'Growth strategy, full-funnel marketing and creative direction across hospitality, D2C and B2B enterprise — 891% peak ROI and 250+ top SERPs, backed by multi-variant creative testing.',
  caption: 'Abhishek Sharma — Executive Portfolio // 2026',
  facts: [
    { label: 'Focus', value: 'Hospitality · D2C · B2B Enterprise' },
    { label: 'Practice', value: 'Brand Strategy · Paid Performance · SEO Dominance · Creative Direction · Web & CRO' },
    { label: 'Channels', value: 'Google Search · Meta Ads · High-Intent SEO' },
    { label: 'Education', value: 'MBA, Indian School of Business · BBA, UPES' },
    { label: 'Method', value: 'The 4-phase growth framework' },
    { label: 'Creative', value: 'Editorial photo · 3D modelling · Content strategy' },
  ],
};

// 8 films for the curved reel — sources: Work-Portfolio_v2_Sept'26.pdf
export const films = [
  {
    id: 'kumaon',
    kind: 'Hospitality · SEO, SEM, Social, Email',
    title: 'The Kumaon',
    line: 'First on Google for 250+ keywords — ahead of the OTA portals.',
    site: 'https://thekumaon.com',
  },
  {
    id: 'mrs',
    kind: 'Heritage hospitality · Google Ads, Meta Ads, SEO',
    title: 'MRS Group',
    line: '520% web traffic and 179 ad groups tested across Suryagarh and Narendra Bhawan.',
    site: null,
  },
  {
    id: 'there',
    kind: 'D2C fashion · Google Ads, Social Media',
    title: 'THERE! Denim',
    line: '891% revenue growth in 60 days and 10M+ people reached on a lean ₹1.5L budget.',
    site: 'https://www.thereyougo.in/',
  },
  {
    id: 'hob',
    kind: 'Skincare & cosmetics · Google Ads, Social Media',
    title: 'House of Beauty',
    line: '8.17x Meta ROAS and a 24.3% lift in conversion rate.',
    site: 'https://houseofbeautyindia.com/',
  },
  {
    id: 'metaval',
    kind: 'B2B engineering · SEO, Google Ads, Web',
    title: 'Metaval',
    line: '5X organic traffic and domain authority from 5 to 61.',
    site: 'https://metaval.com',
  },
  {
    id: 'pink',
    kind: 'Lifestyle retail · Google Ads, Social Media',
    title: 'Pink Palette',
    line: '183% revenue growth in 28 days with a 45% lift in site traffic.',
    site: 'https://www.pinkpalette.in/',
  },
  {
    id: 'bluebook',
    kind: 'Boutique stay · Google Ads, Social Media',
    title: 'Blue Book at Gethia',
    line: '42% online revenue surge and a 33.5% lift in total occupancy.',
    site: null,
  },
  {
    id: 'junoon',
    kind: 'Fine dining · Google Ads, Social Media',
    title: 'Junoon Bar & Kitchen',
    line: '2,760 event sign-ups at an average cost per acquisition of ₹36.23.',
    site: null,
  },
];

// Top 3 from the resume — one at a time on the Core-projects stage
export const coreProjects = [
  {
    id: 'kumaon',
    kind: 'Hospitality · SEO, SEM, Social, Email',
    name: 'The Kumaon',
    hook: 'First on Google, before the OTAs.',
    beats: [
      {
        key: 'The problem',
        text: 'OTA portals owned the first page for a luxury Himalayan retreat — and the commissions that came with every booking.',
      },
      {
        key: 'What I built',
        text: 'An intent-led SEO programme across 250+ high-intent keywords, social and email marketing, and architectural content direction.',
      },
      {
        key: 'The result',
        text: 'Ranks first on over 250 selected keywords and above the OTA platforms — direct bookings that save the commission fee.',
      },
    ],
    stack: ['SEO', 'SEM', 'Social Media', 'Email Marketing', 'Creative Direction'],
    link: { label: 'Visit thekumaon.com', href: 'https://thekumaon.com' },
    mock: 'kumaon',
  },
  {
    id: 'there',
    kind: 'D2C fashion · Google Ads, Social Media',
    name: 'THERE! Denim',
    hook: '891% revenue growth in 60 days.',
    beats: [
      {
        key: 'The problem',
        text: 'A lean monthly ad budget of ₹1.5L and a new denim label that few people had heard of.',
      },
      {
        key: 'What I built',
        text: '91 ad groups tested across Google Ads and social media, with spend scaling behind the variants that converted.',
      },
      {
        key: 'The result',
        text: '891% revenue growth in two months, 10M+ people reached and an average cost per acquisition of ₹251.24.',
      },
    ],
    stack: ['Google Ads', 'Social Media Ads', 'Creative Testing', 'Conversion Optimisation'],
    link: { label: 'Visit thereyougo.in', href: 'https://www.thereyougo.in/' },
    mock: 'there',
  },
  {
    id: 'metaval',
    kind: 'B2B engineering · SEO, Google Ads, Web',
    name: 'Metaval',
    hook: 'Authority 5 → 61. 231 contracts won.',
    beats: [
      {
        key: 'The problem',
        text: 'A family-owned industrial engineering firm founded in 1967, competing online with multinational legacy rivals.',
      },
      {
        key: 'What I built',
        text: 'SEO across 120+ specialised product lines, Google Ads, a redesigned website and 3D product models.',
      },
      {
        key: 'The result',
        text: '5X organic traffic, domain authority up from 5 to 61, and 231 direct contract conversions across four countries.',
      },
    ],
    stack: ['SEO', 'Google Ads', 'Website Design & Development', '3D Modelling'],
    link: { label: 'Visit metaval.com', href: 'https://metaval.com' },
    mock: 'metaval',
  },
];

// Skills — every ball is a term that appears in the two PDFs
export const skillGroups = {
  black: {
    label: 'Strategy & creative',
    items: ['Brand Strategy', 'Content Strategy', 'Creative Direction', 'Editorial Photo', '3D Modelling', 'CRO'],
  },
  blue: {
    label: 'Performance & paid',
    items: ['Paid Performance', 'Google Ads', 'Meta Ads', 'YouTube Ads', 'Social Media Ads', 'Email Marketing'],
  },
  white: {
    label: 'Search & web',
    items: ['SEO', 'SEM', 'Website Design', 'Website Development', 'Content Development', 'Social Media Marketing'],
  },
};

// Journey dial — the resume's 4-phase growth framework (+ the next step)
export const journey = {
  label: 'Journey',
  title: ['The 4-phase ', 'growth framework'],
  milestones: [
    { period: 'Phase 01', title: 'Audit & Positioning', where: 'Where the growth is', line: 'Discover white space and SERP gaps.' },
    { period: 'Phase 02', title: 'Creative & CRO', where: 'Where the click converts', line: 'Build conversion-focused visual assets.' },
    { period: 'Phase 03', title: 'Full-Funnel Launch', where: 'Where the engine starts', line: 'Scale high-intent paid and organic engines.' },
    { period: 'Phase 04', title: 'Revenue Scale', where: 'Where it compounds', line: 'Double down on top-performing cohorts.' },
    { period: 'Next', title: 'Your growth story', where: 'Phase 05', line: 'Have an idea? Let’s build it calmly.' },
  ],
};

// Experience — the ten roles listed on LinkedIn (linkedin.com/in/azzbhishk),
// current roles first (latest start first), then the completed ones (latest
// end first). Titles, companies and dates are as shown on the profile; the one
// typo on the profile ("Maketing") is written the intended way.
export const experience = {
  label: 'Experience',
  title: ['Ten roles, ', 'one throughline'],
  roles: [
    { title: 'Digital Marketing Manager', company: 'Suryagarh, Jaisalmer', period: 'Jan 2021 — Present', now: true },
    { title: 'Digital Marketing Manager', company: 'Narendra Bhawan, Bikaner', period: 'Jan 2021 — Present', now: true },
    { title: 'Digital Marketing Manager', company: 'Mary Budden Estate', period: 'Jan 2021 — Present', now: true },
    { title: 'Search Engine Optimization Manager', company: 'The Kumaon', period: 'Jun 2017 — Present', now: true },
    { title: 'Digital Marketing Manager', company: 'Metaval Global', period: 'Mar 2022 — Nov 2025', now: false },
    { title: 'SEO & SEM Manager', company: 'Savikalpa Sciences', period: 'Jun 2021 — Apr 2024', now: false },
    { title: 'Digital Marketing Specialist', company: 'OFactor Communication LLP', period: 'Oct 2018 — Mar 2020', now: false },
    { title: 'Digital Marketing Intern', company: 'Nurturing Green', period: 'Jun 2017 — Sep 2017', now: false },
    { title: 'Digital Marketing Strategist', company: 'Accessorize Surprise', period: 'Dec 2015 — Jan 2017', now: false },
    { title: 'Digital Marketing Specialist', company: 'Carchief.com', period: 'Jan 2015 — Dec 2015', now: false },
  ],
};

// Beyond the résumé — the rest of the LinkedIn profile: the article he
// published, volunteering, education and languages, plus his audience there.
export const beyond = {
  label: 'Beyond the résumé',
  title: ['Off the clock, ', 'on the record'],
  writing: {
    kicker: 'Writing',
    title: '8 Digital Marketing Trends To Watch Out For In 2016',
    meta: 'LinkedIn Pulse · Feb 28, 2016',
    href: 'https://www.linkedin.com/pulse/8-digital-marketing-trends-watch-out-2016-abhishek-sharma',
    cta: 'Read the article',
  },
  cards: [
    {
      kicker: 'Volunteering',
      items: [
        {
          title: 'Volunteer',
          line: 'The International Award for Young People',
          meta: 'Apr 2011 — Feb 2012 · 11 months · Social services',
        },
      ],
    },
    {
      kicker: 'Education',
      items: [
        { title: 'MBA, Digital Marketing & Analytics', line: 'Indian School of Business', meta: '' },
        { title: 'BBA, Digital Marketing', line: 'UPES, Dehradun', meta: '2015 — 2018' },
      ],
    },
    {
      kicker: 'Languages',
      items: [{ title: 'English · Hindi', line: '', meta: '' }],
    },
  ],
  community: {
    followers: '904',
    connections: '500+',
    note: 'followers · connections on LinkedIn',
  },
};

// Recognition — 6 achievements (verbatim from the resume), then a register with
// two tabs: certifications (from LinkedIn) and the selected engagements.
export const recognition = {
  label: 'Recognition',
  title: ['The numbers, ', 'and the paper.'],
  achievements: [
    { value: 891, prefix: '', suffix: '%', decimals: 0, caption: 'Peak revenue growth', sub: 'Surged within 60 days of campaign launch.' },
    { value: 250, prefix: '', suffix: '+', decimals: 0, caption: '#1 SERP rankings', sub: 'Outranked aggregator OTA portals.' },
    { value: 10, prefix: '', suffix: 'M+', decimals: 0, caption: 'Targeted reach', sub: 'High-intent customer impressions.' },
    { value: 8.17, prefix: '', suffix: 'x', decimals: 2, caption: 'Top ad ROAS', sub: 'Sustained social return on ad spend.' },
    { value: 5, prefix: '', suffix: 'X', decimals: 0, caption: 'Organic traffic jump', sub: 'Metaval · high-intent industrial search volume.' },
    { value: 231, prefix: '', suffix: '', decimals: 0, caption: 'Direct contract conversions', sub: 'Metaval · enterprise leads turned into signed revenue.' },
  ],
  certTitle: 'Certifications',
  // Names and issuers exactly as listed under Licenses & Certifications on LinkedIn
  certifications: [
    { name: 'Digital Marketing & Analytics', issuer: 'Indian School of Business · 2022' },
    { name: 'Content Marketing Certified', issuer: 'HubSpot Academy · 2020' },
    { name: 'The Fundamentals of Digital Marketing', issuer: 'Google · 2020' },
    { name: 'Certified Digital Marketing Master (CDMM)', issuer: 'Vskills · 2015' },
    { name: 'Certified Email Marketing Master', issuer: 'Digital Vidya · 2015' },
    { name: 'Certified Inbound Marketing Master', issuer: 'Digital Vidya · 2015' },
    { name: 'Certified Search Engine Marketing Master', issuer: 'Digital Vidya · 2015' },
    { name: 'Certified Search Engine Optimization Master', issuer: 'Digital Vidya · 2015' },
    { name: 'Certified Social Media Marketing Master', issuer: 'Digital Vidya · 2015' },
    { name: 'Certified Web Analytics Master', issuer: 'Digital Vidya · 2015' },
  ],
  registerTitle: 'Selected engagements',
  register: [
    { name: 'The Kumaon', issuer: 'Hospitality · SEO, SEM, Social, Email' },
    { name: 'MRS Group — Suryagarh & Narendra Bhawan', issuer: 'Heritage hospitality · Google Ads, Meta Ads, SEO' },
    { name: 'THERE! Denim', issuer: 'D2C fashion · Google Ads, Social Media' },
    { name: 'House of Beauty', issuer: 'Skincare & cosmetics · Google Ads, Social Media' },
    { name: 'Metaval', issuer: 'B2B engineering · SEO, Google Ads, Web' },
    { name: 'Blue Book at Gethia', issuer: 'Boutique stay · Google Ads, Social Media' },
    { name: 'Minus 30', issuer: 'Artisanal F&B · SEO, SEM, Social Media, Web' },
    { name: 'Oxirich Group', issuer: 'Real estate · Google Ads, YouTube Ads, Social Media' },
  ],
};
