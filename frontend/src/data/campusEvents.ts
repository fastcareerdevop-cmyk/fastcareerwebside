interface EventItem {
  id: number;
  title: string;
  category: 'Placement Drives & Summits' | 'Learning & Masterclasses' | 'Strategy & Innovation' | 'Annual Milestones & Awards';
  categoryIcon: string;
  date: string;
  location: string;
  imageUrl: string;
  shortDesc: string;
  fullDesc: string;
  participants: string;
  highlights: string[];
}

// 100% Real Campus & Event Photos Only (Zero AI / Stock Images)
export const campusEvents: EventItem[] = [
  {
    id: 101,
    title: 'PHD Chamber Executive Leadership & Secretariat Conclave',
    category: 'Placement Drives & Summits',
    categoryIcon: '',
    date: 'August 2026',
    location: 'PHD Chamber of Commerce & Industry, New Delhi',
    imageUrl: '/team_photos/team_photo_2.jpg',
    shortDesc: 'Executive secretariat panel featuring Geeta Poduval (Secretary, IOA), S. Kapur, and industry leadership during corporate talent summit.',
    fullDesc: 'High-level delegation and secretariat roundtable discussing CA placement policies, corporate partnerships, and industry skill alignment at the PHD Chamber of Commerce & Industry.',
    participants: 'Senior Leadership & Secretariat Delegates',
    highlights: ['Executive Secretariat Roundtable', 'Industry Policy Alignment', 'Corporate Partnership Mandates']
  },
  {
    id: 102,
    title: 'PHD Chamber National Recruitment & Career Presentation',
    category: 'Placement Drives & Summits',
    categoryIcon: '',
    date: 'July 2026',
    location: 'PHD Chamber Main Auditorium, New Delhi',
    imageUrl: '/team_photos/team_photo_4.jpg',
    shortDesc: 'Keynote presentation and corporate address to a packed house of finance professionals and CA candidates.',
    fullDesc: 'Keynote presentation and interactive session at PHD Chamber auditorium explaining corporate placement roadmaps, financial advisory careers, and recruitment drives.',
    participants: '300+ Industry Professionals & Candidates',
    highlights: ['Corporate Offerings Presentation', 'Executive Panel Q&A', 'National Hiring Roadmap']
  },
  {
    id: 103,
    title: 'Candidate Orientation & Technical Grooming Assembly',
    category: 'Learning & Masterclasses',
    categoryIcon: '',
    date: 'June 2026',
    location: 'New Delhi',
    imageUrl: '/team_photos/team_photo_5.jpg',
    shortDesc: 'Full auditorium of qualified CA candidates and finance professionals attending technical orientation and interview preparation.',
    fullDesc: 'High-engagement training session where hundreds of CA finalists and young professionals gathered to learn interview strategies, technical standards, and corporate etiquette.',
    participants: '250+ Qualified Candidates & Mentors',
    highlights: ['Interactive Technical Grooming', 'Corporate Interview Strategies', '1-on-1 Profile Mentorship']
  },
  {
    id: 104,
    title: 'National Executive Boardroom & Circular Summit Hall',
    category: 'Strategy & Innovation',
    categoryIcon: '',
    date: 'May 2026',
    location: 'Executive Council Hall, New Delhi',
    imageUrl: '/team_photos/team_photo_3.jpg',
    shortDesc: 'State-of-the-art circular boardroom setup for corporate strategy sessions, candidate selection panels, and employer briefings.',
    fullDesc: 'FAST Careers executive boardroom equipped with individual delegate microphones and documentation tables for high-stakes corporate hiring strategies.',
    participants: 'Board Members & Executive Partners',
    highlights: ['Circular Council Boardroom', 'Delegate Microphone System', 'Strategic Talent Sourcing Blueprint']
  },
  {
    id: 105,
    title: 'FAST Careers Corporate Event Hall & Reception Venue',
    category: 'Placement Drives & Summits',
    categoryIcon: '',
    date: 'April 2026',
    location: 'Corporate Convention Center, New Delhi',
    imageUrl: '/team_photos/team_photo_1.jpg',
    shortDesc: 'Banquet & reception setup for FAST Careers executive candidate registration and corporate employer briefing.',
    fullDesc: 'Our venue setup team preparing the grand auditorium and registration counters for national employer-candidate networking events.',
    participants: 'Operations & Event Coordination Team',
    highlights: ['Executive Registration Counters', 'Grand Banquet Setup', 'Employer Networking Lounge']
  },
  {
    id: 106,
    title: 'FAST Careers Recruitment Team & Celebration Assembly',
    category: 'Annual Milestones & Awards',
    categoryIcon: '',
    date: 'September 2026',
    location: 'New Delhi',
    imageUrl: '/team_photos/team_photo_9.jpg',
    shortDesc: 'Joyous gathering of FAST Careers recruitment leads, headcount strategists, and executive mentors celebrating candidate success.',
    fullDesc: 'Group photograph of our core talent recruitment specialists and executive partners celebrating high candidate placement volume and team milestone successes.',
    participants: 'Entire Recruitment & Leadership Team',
    highlights: ['Team Excellence Celebration', 'Recruitment Leads Assembly', 'Placement Victory Moment']
  },
  {
    id: 107,
    title: 'Tiered Executive Auditorium Masterclass & Case Study Session',
    category: 'Learning & Masterclasses',
    categoryIcon: '',
    date: 'August 2026',
    location: 'Management Institute Hall, New Delhi',
    imageUrl: '/team_photos/team_photo_6.jpg',
    shortDesc: 'Intensive case study presentation and corporate finance breakdown in a tiered executive auditorium.',
    fullDesc: 'Young finance aspirants seated in tiered auditorium desks participating in technical lectures, statutory audit case files, and corporate policy discussions.',
    participants: '150+ CA Candidates & Instructors',
    highlights: ['Tiered Auditorium Masterclass', 'Corporate Finance Case Studies', 'Interactive Lecture Modules']
  },
  {
    id: 108,
    title: 'National Finance Candidates Interactive Seminar & Q&A',
    category: 'Learning & Masterclasses',
    categoryIcon: '',
    date: 'July 2026',
    location: 'Corporate Learning Center, New Delhi',
    imageUrl: '/team_photos/team_photo_7.jpg',
    shortDesc: 'Interactive Q&A session with candidates evaluating IND AS financial reporting standards and mock interview preparations.',
    fullDesc: 'An interactive classroom seminar where candidates engage directly with senior faculty on career guidance, technical evaluation, and corporate interview prep.',
    participants: '180+ Candidates & Mentors',
    highlights: ['IND AS Standards Seminar', 'Mock Interview Prep', 'Live Q&A Forum']
  },
  {
    id: 109,
    title: 'Delegate Registration & Executive Networking Corridor',
    category: 'Placement Drives & Summits',
    categoryIcon: '',
    date: 'June 2026',
    location: 'Grand Convention Corridor, New Delhi',
    imageUrl: '/team_photos/team_photo_8.jpg',
    shortDesc: 'Candidates and talent leads reviewing candidate dossiers and scheduling interview slots in the convention corridor.',
    fullDesc: 'Networking and profile verification corridor where candidates and corporate recruiters discuss interview schedules and document evaluation.',
    participants: 'Delegates & Sourcing Managers',
    highlights: ['Dossier Review Lounge', 'Interview Slot Scheduling', 'Executive Networking']
  },
  {
    id: 110,
    title: 'Grand 5-Star Hotel Atrium CA Placement Drive',
    category: 'Placement Drives & Summits',
    categoryIcon: '',
    date: 'October 2026',
    location: '5-Star Hotel Atrium, New Delhi',
    imageUrl: '/team_photos/team_photo_10.jpg',
    shortDesc: 'Bird’s-eye view of our mega national placement drive hosted in a grand 5-star hotel atrium with 40+ corporate desks.',
    fullDesc: 'A panoramic view of the 5-star convention atrium where hundreds of CA candidates and corporate HR teams gathered for on-the-spot interviews and employer networking.',
    participants: '500+ Candidates & Corporate HRs',
    highlights: ['Grand Hotel Atrium Venue', '40+ Corporate Desks', 'Live Candidate Networking']
  },
  {
    id: 111,
    title: 'Corporate Candidate Interview Queue & Networking Hall',
    category: 'Placement Drives & Summits',
    categoryIcon: '',
    date: 'September 2026',
    location: 'Convention Hall Corridor, New Delhi',
    imageUrl: '/team_photos/team_photo_11.jpg',
    shortDesc: 'Young CA finalists and corporate candidates lined up for Big 4 and Fortune 500 interview rounds.',
    fullDesc: 'Candidates dressed in formal business attire preparing their resume dossiers and awaiting their scheduled interview turns with corporate hiring managers.',
    participants: '300+ Qualified Candidates',
    highlights: ['Formal Business Attire', 'Fast-Track Interview Lines', 'On-the-Spot Evaluation']
  },
  {
    id: 112,
    title: 'Grand Ballroom CA Finalist Masterclass Assembly',
    category: 'Learning & Masterclasses',
    categoryIcon: '',
    date: 'August 2026',
    location: 'Grand Ballroom, New Delhi',
    imageUrl: '/team_photos/team_photo_12.jpg',
    shortDesc: 'Hundreds of CA candidates attending a high-impact technical masterclass on financial modeling and IND AS.',
    fullDesc: 'Full ballroom audience of finance candidates attentively taking notes during the annual FAST Careers technical orientation and resume building session.',
    participants: '400+ Candidates & Industry Experts',
    highlights: ['Full Ballroom Assembly', 'Technical Lecture Notes', 'Career Mentorship']
  }
];
