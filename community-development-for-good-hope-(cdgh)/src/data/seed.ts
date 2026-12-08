import type {
  ImpactMetric,
  LeadershipMember,
  MediaItem,
  OrgSettings,
  PostItem,
  ProgramItem,
} from '../types';

export const INITIAL_ORG_SETTINGS: OrgSettings = {
  orgName: 'Community Development For Good Hope (CDGH)',
  tagline: 'Empowering Futures, Inspiring Change',
  location: 'Kakuma Refugee Camp, Turkana West, Kenya',
  registrationStatusSummary:
    'Certificate of Registration in progress · Active collaboration with Disability Inclusion Community (DICB)',
  registrationDetail:
    'Community Development For Good Hope (CDGH) is a grassroots community-based organization operating in Kakuma Refugee Camp and Turkana West host communities. CDGH is currently completing the process to obtain its own independent Certificate of Registration and delivers community programming in collaboration with Disability Inclusion Community (DICB).',
  collaboratingPartnerName: 'Disability Inclusion Community (DICB)',
  contactEmail: 'info@cdgh-kakuma.org',
  whatsappNumber: '+254700000000',
  phoneNumber: '+254 700 000 000',
  socialLinks: {
    facebook: 'https://facebook.com',
    linkedin: 'https://linkedin.com',
    x: 'https://x.com',
    youtube: 'https://youtube.com',
  },
  donationsEnabled: false,
  donationNotice:
    'CDGH is currently finalizing formal institutional banking and mobile money documentation. Online payment gateways remain inactive until approved by organizational leadership. Prospective donors and foundations can submit a sponsorship inquiry or pledge intent below.',
  mpesaPaybill: 'Pending Official Allocation',
  mpesaAccount: 'CDGH-KAKUMA',
  bankName: 'Pending Official Organizational Account',
  bankAccountName: 'Community Development For Good Hope (CDGH)',
  bankAccountNumber: 'To be confirmed upon registration completion',
  bankSwift: 'To be confirmed',
  externalDonationUrl: '',
};

export const INITIAL_LEADERSHIP: LeadershipMember[] = [
  {
    id: 'lead-1',
    fullName: 'Bisimwa Sadiki Prosper',
    roleTitle: 'Founder and Chief Executive Officer',
    bio: 'Leads CDGH strategic direction, community mobilization, partner relations, and grassroots program delivery across refugee and host communities in Kakuma and Turkana West.',
    photoUrl: '/src/assets/images/leadership_founder_portrait_1796671644947.jpg',
    displayOrder: 1,
    needsRoleConfirmation: false,
    verificationNote: 'Confirmed in CDGH Organization Profile and leadership brief.',
  },
  {
    id: 'lead-2',
    fullName: 'Kalulu Ibrahim',
    roleTitle: 'Secretary (Role Confirmation Pending)',
    bio: 'Coordinates organizational documentation, governance records, and stakeholder correspondence in collaboration with CDGH leadership.',
    photoUrl: '',
    displayOrder: 2,
    needsRoleConfirmation: true,
    verificationNote:
      'Profile review note: Listed twice as Secretary in the initial profile document; confirm final governance titles with the Founder in Admin.',
  },
  {
    id: 'lead-3',
    fullName: 'DICB & Community Liaison Desk',
    roleTitle: 'Collaborative Operations & Safeguarding Coordination',
    bio: 'Supports inclusive community outreach, disability inclusion alignment, and field safeguarding verification alongside Disability Inclusion Community (DICB).',
    photoUrl: '',
    displayOrder: 3,
    needsRoleConfirmation: false,
    verificationNote: 'Represents joint community coordination pending independent registration.',
  },
];

export const INITIAL_PROGRAMS: ProgramItem[] = [
  {
    id: 'prog-1',
    slug: 'education-vulnerable-children',
    indexOrder: 1,
    title: 'Education & Support for Orphaned and Vulnerable Children',
    pillarCategory: 'Education and Learning',
    summary:
      'Expanding access to foundational learning, school supplies, and mentorship for orphaned and vulnerable children in refugee and host communities.',
    fullDescription:
      'Orphaned and vulnerable children in Kakuma Refugee Camp and neighboring Turkana West settlements face severe barriers to consistent schooling. CDGH works directly with caregivers, local educators, and community elders to keep vulnerable children enrolled, equipped with learning materials, and supported academically.',
    targetCommunities: 'Orphaned and vulnerable children (OVCs) in Kakuma and host settlements',
    keyActivities: [
      'Identification and school retention follow-up for orphaned and vulnerable children',
      'Provision of exercise books, learning kits, and basic academic support',
      'Community tutoring and caregiver engagement sessions',
    ],
    locationScope: 'Kakuma Refugee Camp & Turkana West',
    coverImageUrl: '/src/assets/images/program_classroom_education_1796671644234.jpg',
    isFeatured: true,
    isPublished: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'prog-2',
    slug: 'classroom-construction-infrastructure',
    indexOrder: 2,
    title: 'Construction & Development of Classrooms for Children',
    pillarCategory: 'Education and Learning',
    summary:
      'Building safe, dignified, weather-resilient learning spaces to reduce overcrowding and protect children during study hours.',
    fullDescription:
      'Overcrowded and temporary shelters undermine learning continuity and child safety in Turkana West. CDGH mobilizes community labor, partner grants, and local materials to construct and upgrade safe community classrooms where children can learn with dignity.',
    targetCommunities: 'School-age children and community learning centers in Kakuma',
    keyActivities: [
      'Site assessment and community-led classroom construction planning',
      'Development of accessible, ventilated learning structures and desks',
      'Handover and maintenance coordination with local education committees',
    ],
    locationScope: 'Kakuma Refugee Camp & Turkana West',
    coverImageUrl: '/src/assets/images/hero_kakuma_learning_1796671644083.jpg',
    isFeatured: true,
    isPublished: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'prog-3',
    slug: 'youth-digital-skills-development',
    indexOrder: 3,
    title: 'Youth Development & Digital Skills Training',
    pillarCategory: 'Digital Skills Development',
    summary:
      'Equipping displaced and host-community youth with practical computer literacy, digital tools, and online readiness for modern work.',
    fullDescription:
      'Young people in Kakuma possess strong talent but lack structured access to devices, training curricula, and digital mentorship. CDGH partners with educators and institutional supporters to deliver hands-on digital literacy, productivity software, and foundational tech workshops.',
    targetCommunities: 'Refugee and host-community youth (ages 15–30)',
    keyActivities: [
      'Hands-on foundational computer literacy and office software workshops',
      'Guided mentorship in digital communication, research, and remote readiness',
      'Safe supervised access to shared training equipment and peer learning',
    ],
    locationScope: 'Kakuma Refugee Camp, Turkana West',
    coverImageUrl: '/src/assets/images/program_digital_skills_1796671645256.jpg',
    isFeatured: true,
    isPublished: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'prog-4',
    slug: 'entrepreneurship-sustainable-livelihoods',
    indexOrder: 4,
    title: 'Entrepreneurship & Sustainable Livelihood Programs',
    pillarCategory: 'Entrepreneurship and Economic Empowerment',
    summary:
      'Supporting community-led micro-enterprises, vocational skills, and financial literacy to foster self-reliance.',
    fullDescription:
      'Long-term dignity requires shifting from emergency dependency to sustainable household income. CDGH supports aspiring entrepreneurs with practical business planning, cooperative formation, vocational skills, and small-scale livelihood resilience.',
    targetCommunities: 'Youth, caregivers, and vulnerable households in Turkana West',
    keyActivities: [
      'Micro-enterprise planning and basic bookkeeping workshops',
      'Cooperative savings groups and peer accountability circles',
      'Vocational skill-building aligned with local Kakuma market needs',
    ],
    locationScope: 'Kakuma & Host Communities',
    coverImageUrl: '/src/assets/images/program_women_livelihood_1796671645113.jpg',
    isFeatured: false,
    isPublished: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'prog-5',
    slug: 'women-widows-empowerment',
    indexOrder: 5,
    title: 'Women & Widows Empowerment Programs',
    pillarCategory: 'Women and Community Empowerment',
    summary:
      'Strengthening economic independence, peer solidarity, and community voice for widows and women-headed households.',
    fullDescription:
      'Widows and single mothers in displacement contexts carry disproportionate economic and caregiving burdens. CDGH creates supportive women-led circles combining practical livelihood training, literacy, rights awareness, and mutual aid.',
    targetCommunities: 'Widows, women-headed households, and vulnerable women',
    keyActivities: [
      'Women-led livelihood cooperatives and tailoring/craft skills exchange',
      'Peer support networks addressing social isolation and household resilience',
      'Community leadership participation and advocacy workshops',
    ],
    locationScope: 'Kakuma Refugee Camp & Turkana West',
    coverImageUrl: '',
    isFeatured: false,
    isPublished: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'prog-6',
    slug: 'youth-empowerment-mentorship',
    indexOrder: 6,
    title: 'Youth Empowerment & Community Leadership',
    pillarCategory: 'Youth Empowerment',
    summary:
      'Building civic leadership, peaceful coexistence, and constructive life-skills pathways between refugee and host youth.',
    fullDescription:
      'CDGH engages young people as active contributors to peacebuilding and community problem-solving in Turkana West. Through youth forums, sports/cultural dialogue, and peer mentorship, participants build confidence and collaborative leadership.',
    targetCommunities: 'Youth across Kakuma Refugee Camp and host communities',
    keyActivities: [
      'Refugee and host-community youth dialogue and peaceful coexistence forums',
      'Life-skills coaching, public speaking, and civic project volunteering',
      'Peer mentorship linking older youth with school-age learners',
    ],
    locationScope: 'Kakuma & Turkana West',
    coverImageUrl: '',
    isFeatured: false,
    isPublished: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'prog-7',
    slug: 'disability-inclusion-dicb',
    indexOrder: 7,
    title: 'Disability Inclusion & Accessible Participation',
    pillarCategory: 'Disability Inclusion',
    summary:
      'Advancing dignity, accessibility, and equal participation for persons with disabilities in collaboration with DICB.',
    fullDescription:
      'Persons with disabilities often face compounded exclusion in humanitarian settings. Working closely with Disability Inclusion Community (DICB), CDGH integrates accessibility awareness, inclusive community dialogues, and targeted household referrals across all programs.',
    targetCommunities: 'Persons with disabilities and their caregivers',
    keyActivities: [
      'Joint inclusive community dialogues coordinated with DICB',
      'Accessibility advocacy within community learning and livelihood spaces',
      'Targeted referrals and social inclusion support for families',
    ],
    locationScope: 'Kakuma Refugee Camp & Turkana West',
    coverImageUrl: '/src/assets/images/program_inclusion_community_1796671644592.jpg',
    isFeatured: true,
    isPublished: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'prog-8',
    slug: 'child-protection-psychosocial-humanitarian',
    indexOrder: 8,
    title: 'Child Protection, Psychosocial Support & Humanitarian Assistance',
    pillarCategory: 'Child Protection and Safeguarding',
    summary:
      'Safeguarding vulnerable children, providing psychosocial community care, and coordinating urgent community assistance.',
    fullDescription:
      'Displacement, trauma, and economic hardship place children and families at heightened risk. CDGH upholds strict child safeguarding standards while offering community-based psychosocial support, protection awareness, and coordinated humanitarian relief for acute household needs.',
    targetCommunities: 'At-risk children, trauma-affected families, and vulnerable elders',
    keyActivities: [
      'Community child protection awareness and safeguarding referral pathways',
      'Structured psychosocial wellbeing groups and safe community spaces',
      'Targeted humanitarian assistance and advocacy for vulnerable residents',
    ],
    locationScope: 'Kakuma Refugee Camp, Turkana West',
    coverImageUrl: '',
    isFeatured: false,
    isPublished: true,
    updatedAt: '2026-12-01',
  },
];

export const INITIAL_IMPACT_METRICS: ImpactMetric[] = [
  {
    id: 'imp-1',
    label: 'Core Program Pillars',
    valueText: '8 Programs',
    statusLabel: 'Verified from Profile',
    reportingPeriod: 'Current Mandate',
    sourceNote: 'Education, Classrooms, Digital Skills, Livelihoods, Women, Youth, Disability Inclusion, Child Protection.',
  },
  {
    id: 'imp-2',
    label: 'Total Beneficiaries Reached',
    valueText: '',
    statusLabel: 'Pending Verified Reporting',
    reportingPeriod: 'Baseline Audit',
    sourceNote: 'Awaiting verified beneficiary count from CDGH leadership records.',
  },
  {
    id: 'imp-3',
    label: 'Orphaned & Vulnerable Children Supported',
    valueText: '',
    statusLabel: 'Pending Verified Reporting',
    reportingPeriod: 'Baseline Audit',
    sourceNote: 'To be published once verified attendance registers are compiled.',
  },
  {
    id: 'imp-4',
    label: 'Youth Trained in Digital Skills',
    valueText: '',
    statusLabel: 'Pending Verified Reporting',
    reportingPeriod: 'Baseline Audit',
    sourceNote: 'Awaiting verified cohort records from program coordinators.',
  },
];

export const INITIAL_POSTS: PostItem[] = [
  {
    id: 'post-1',
    title: 'CDGH Launches Institutional Partnership & Accountability Portal',
    category: 'announcement',
    excerpt:
      'Establishing a transparent digital gateway for international NGOs, foundations, volunteers, and community partners in Kakuma.',
    body: 'Community Development For Good Hope (CDGH) has launched its official web portal to share verified program mandates, safeguarding commitments, and collaboration pathways from Kakuma Refugee Camp, Turkana West. While CDGH completes its independent Certificate of Registration, all community programming continues in transparent collaboration with Disability Inclusion Community (DICB).',
    authorName: 'Bisimwa Sadiki Prosper',
    coverImageUrl: '/src/assets/images/hero_kakuma_learning_1796671644083.jpg',
    attachmentUrl: '',
    publishedAt: '2026-12-01',
    isPublished: true,
  },
  {
    id: 'post-2',
    title: 'Call for Digital Education Partners & Technical Mentors',
    category: 'opportunity',
    excerpt:
      'Inviting NGOs, foundations, and volunteer instructors to strengthen youth digital literacy in Turkana West.',
    body: 'CDGH welcomes institutional partnerships and remote or on-site volunteer mentors supporting youth digital skills training in Kakuma. Priority needs include refurbished laptops, structured foundational digital curricula, and trainer-of-trainers fellowships.',
    authorName: 'CDGH Programs Desk',
    coverImageUrl: '/src/assets/images/program_digital_skills_1796671645256.jpg',
    attachmentUrl: '',
    publishedAt: '2026-11-24',
    isPublished: true,
  },
  {
    id: 'post-3',
    title: 'Joint Community Inclusion Consultations with DICB',
    category: 'activity',
    excerpt:
      'Community elders, women leaders, and persons with disabilities gathered in Kakuma to co-design accessible outreach.',
    body: 'Working alongside Disability Inclusion Community (DICB), CDGH convened community consultations to identify physical and social barriers limiting access to education and livelihoods for persons with disabilities and widows across Turkana West.',
    authorName: 'CDGH & DICB Coordination Team',
    coverImageUrl: '/src/assets/images/program_inclusion_community_1796671644592.jpg',
    attachmentUrl: '',
    publishedAt: '2026-11-15',
    isPublished: true,
  },
  {
    id: 'post-4',
    title: 'Governance, Safeguarding & Registration Status Brief',
    category: 'report',
    excerpt:
      'Foundational accountability note outlining CDGH target groups, safeguarding standards, and registration timeline.',
    body: 'This institutional brief outlines CDGH’s child protection and adult safeguarding protocols, consent requirements for field photography and personal stories, and current operational coordination with DICB while independent Kenyan CBO registration is finalized.',
    authorName: 'CDGH Governance & Safeguarding Desk',
    coverImageUrl: '',
    attachmentUrl: '',
    publishedAt: '2026-11-08',
    isPublished: true,
  },
];

export const INITIAL_MEDIA: MediaItem[] = [
  {
    id: 'media-1',
    title: 'Community Learning Center & Classrooms (Illustrative Scene)',
    caption:
      'Illustrative visual representing classroom construction and safe learning environments in Turkana West. Replaceable by verified CDGH field photographs in Admin.',
    mediaType: 'photo',
    mediaUrl: '/src/assets/images/hero_kakuma_learning_1796671644083.jpg',
    programId: 'prog-2',
    consentVerified: true,
    isIllustrative: true,
    capturedDate: '2026-12-01',
  },
  {
    id: 'media-2',
    title: 'Youth Digital Skills Hub (Illustrative Scene)',
    caption:
      'Illustrative visual representing youth digital literacy and peer-guided technology training. Replaceable by verified CDGH cohort photographs.',
    mediaType: 'photo',
    mediaUrl: '/src/assets/images/program_digital_skills_1796671645256.jpg',
    programId: 'prog-3',
    consentVerified: true,
    isIllustrative: true,
    capturedDate: '2026-12-01',
  },
  {
    id: 'media-3',
    title: 'Women & Widows Cooperative Workshop (Illustrative Scene)',
    caption:
      'Illustrative visual representing sustainable livelihood and cooperative skill-building for women and widows.',
    mediaType: 'photo',
    mediaUrl: '/src/assets/images/program_women_livelihood_1796671645113.jpg',
    programId: 'prog-5',
    consentVerified: true,
    isIllustrative: true,
    capturedDate: '2026-12-01',
  },
  {
    id: 'media-4',
    title: 'Inclusive Community Dialogue (Illustrative Scene)',
    caption:
      'Illustrative visual representing disability-inclusive community consultation in collaboration with DICB.',
    mediaType: 'photo',
    mediaUrl: '/src/assets/images/program_inclusion_community_1796671644592.jpg',
    programId: 'prog-7',
    consentVerified: true,
    isIllustrative: true,
    capturedDate: '2026-12-01',
  },
];
