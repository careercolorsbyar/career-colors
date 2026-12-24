
export type ChallengeQuestion = {
  label: string;
  title: string;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
  skill: string;
};

export type HomePageContent = {
  portraitImage: string;
  portraitAlt: string;
  founderButtonText: string;
  founderButtonUrl: string;
  aboutButtonText: string;
  aboutButtonUrl: string;
  challengeEyebrow: string;
  challengeHeading: string;
  challengeDescription: string;
  questions: ChallengeQuestion[];
  resultsEyebrow: string;
  resultsHeading: string;
  resultsDisclaimer: string;
  resultsSkillsHeading: string;
  resultsSkills: string[];
};

export const DEFAULT_HOME_CONTENT: HomePageContent = {
  portraitImage: "/images/aastha pic.jpeg",
  portraitAlt: "Portrait of Aastha Rajpal, founder of Career Colors",

  founderButtonText: "Founder",
  founderButtonUrl: "/founder",

  aboutButtonText: "About Us",
  aboutButtonUrl: "/about",

  challengeEyebrow: "Think Beyond the Obvious",
  challengeHeading:
    "There Is More Than One Way to Think. Discover Yours.",
  challengeDescription:
    "How do you approach a problem? Do you follow your first instinct, question assumptions or discover an entirely different perspective? Take this short challenge and explore different ways of thinking.",

  questions: [
    {
      label: "Challenge 1",
      title: "Bat & Ball",
      question:
        "A bat and a ball together cost ₹110. The bat costs ₹100 more than the ball. How much does the ball cost?",
      options: ["₹10", "₹5", "₹15", "₹20"],
      answer: "₹5",
      explanation:
        "If the ball costs ₹5, the bat costs ₹105. Together they cost ₹110.",
      skill: "Challenging assumptions",
    },
    {
      label: "Challenge 2",
      title: "Machines & Widgets",
      question:
        "If 5 machines take 5 minutes to make 5 widgets, how long would 100 machines take to make 100 widgets, assuming all machines work at the same rate?",
      options: [
        "100 minutes",
        "50 minutes",
        "5 minutes",
        "20 minutes",
      ],
      answer: "5 minutes",
      explanation:
        "Each machine produces one widget in 5 minutes. Therefore, 100 machines can produce 100 widgets simultaneously in 5 minutes.",
      skill: "Logical reasoning",
    },
    {
      label: "Challenge 3",
      title: "Lily Pads",
      question:
        "A patch of lily pads doubles in size every day. If it takes 48 days to cover the entire lake, on which day was the lake half covered?",
      options: [
        "24th day",
        "46th day",
        "47th day",
        "48th day",
      ],
      answer: "47th day",
      explanation:
        "The patch doubles every day, so it must have been half the final size one day before the lake was completely covered.",
      skill: "Pattern recognition",
    },
  ],

  resultsEyebrow: "Challenge complete",
  resultsHeading: "There is more than one way to think.",
  resultsDisclaimer:
    "You explored three different ways of approaching a problem. This challenge is a playful reflection—not a scientific measure of intelligence or personality.",
  resultsSkillsHeading: "Thinking skills explored",
  resultsSkills: [
    "Challenging assumptions",
    "Logical reasoning",
    "Pattern recognition",
  ],
};

export type AboutDimension = {
  number: string;
  title: string;
  description: string;
};

export type AboutPageContent = {
  heroEyebrow: string;
  heroHeading: string;
  heroHighlight: string;
  heroEnding: string;
  heroDescription: string;
  exploreButtonText: string;
  exploreButtonUrl: string;
  founderButtonText: string;
  founderButtonUrl: string;
  marqueeWords: string[];
  philosophyKicker: string;
  philosophyHeading: string;
  philosophyHighlight: string;
  philosophyLead: string;
  philosophyParagraphs: string[];
  approachKicker: string;
  approachHeading: string;
  dimensions: AboutDimension[];
};

export const DEFAULT_ABOUT_CONTENT: AboutPageContent = {
  heroEyebrow: "Career guidance & holistic development",
  heroHeading: "Career Guidance ",
  heroHighlight: "That Starts With ",
  heroEnding: "Knowing Yourself",
  heroDescription:
    "Because the right career begins with understanding who you truly are.",
  exploreButtonText: "Explore our approach",
  exploreButtonUrl: "#approach",
  founderButtonText: "Meet Aastha",
  founderButtonUrl: "/founder",
  marqueeWords: [
    "KNOW YOURSELF",
    "GROW WITHIN",
    "SHINE BEYOND"
  ],
  philosophyKicker: "Our philosophy",
  philosophyHeading: "Every child has a unique color.",
  philosophyHighlight: "Let's discover it.",
  philosophyLead:
    "No two individuals are exactly alike. Every child has a unique combination of personality traits, abilities, interests, emotional patterns, values, motivations and aspirations.",
  philosophyParagraphs: [
    "The challenge is not to fit every child into predefined career options, but to understand their individuality and help them find a path where they can grow, contribute and thrive.",
    "We don't just help students choose careers. We help them understand themselves."
  ],
  approachKicker: "Our approach — beyond career counselling",
  approachHeading: "Six dimensions. One complete picture.",
  dimensions: [
    {
      number: "01",
      title: "Self-Discovery & Personality",
      description:
        "Understand personality preferences, behavioural patterns, communication styles and natural tendencies."
    },
    {
      number: "02",
      title: "Aptitude, Abilities & Interests",
      description:
        "Identify cognitive strengths, abilities and potential career directions through structured exploration."
    },
    {
      number: "03",
      title: "Emotional Intelligence",
      description:
        "Build emotional awareness, empathy, resilience, stress management and constructive coping."
    },
    {
      number: "04",
      title: "Core Values & Character",
      description:
        "Encourage integrity, responsibility, compassion, gratitude and ethical decision-making."
    },
    {
      number: "05",
      title: "Confidence & Life Skills",
      description:
        "Develop communication, adaptability, critical thinking, leadership and problem-solving."
    },
    {
      number: "06",
      title: "Career Clarity & Readiness",
      description:
        "Connect strengths and aspirations with educational pathways and actionable career roadmaps."
    }
  ]
};

export type FounderPrinciple = {
  number: string;
  title: string;
  description: string;
};

export type FounderPageContent = {
  heroKicker: string;
  heroTitle: string;
  heroText: string;
  profileImage: string;
  profileAlt: string;
  portraitTag: string;
  biographyKicker: string;
  biographyHeading: string;
  biographyParagraphs: string[];
  highlightLabel: string;
  highlightText: string;
  principlesKicker: string;
  principlesHeading: string;
  principles: FounderPrinciple[];
  ctaKicker: string;
  ctaHeading: string;
};

export const DEFAULT_FOUNDER_CONTENT: FounderPageContent = {
  heroKicker: "About the founder",
  heroTitle: "Meet Aastha Rajpal, Founder & Lead Career Strategist",
  heroText: "Founder & Lead Career Strategist · Career Analyst · Psychometric Assessment & Student Development Professional",
  profileImage: "/images/aastha pic.jpeg",
  profileAlt: "Portrait of Aastha Rajpal, founder of Career Colors",
  portraitTag: "15+ years in education",
  biographyKicker: "The person behind CareerColors",
  biographyHeading: "Guiding potential with clarity and care.",
  biographyParagraphs: [
    "Aastha is an experienced educator and career analyst with over 15 years of experience. Holding an M.Sc. in Mathematics, she combines academic expertise, analytical thinking, psychological insight and a deep understanding of human potential.",
    "Her guiding belief is that education is not merely about achievement—it is about understanding, nurturing and developing the complete individual.",
  ],
  highlightLabel: "Her approach",
  highlightText: "Through CareerColors, psychometric assessment, personality profiling, aptitude and interest analysis, academic understanding and personalized counselling come together to support meaningful choices.",
  principlesKicker: "The guiding philosophy",
  principlesHeading: "Insight becomes meaningful when it serves the individual.",
  principles: [
    { number: "01", title: "Understand the individual", description: "Growth begins by seeing abilities, emotions, values and aspirations together." },
    { number: "02", title: "Look beyond achievement", description: "Education is more than marks—it is about nurturing the complete person." },
    { number: "03", title: "Guide with insight", description: "Assessment, counselling and academic understanding become a practical roadmap." },
  ],
  ctaKicker: "CareerColors",
  ctaHeading: "Know yourself. Grow within. Shine beyond.",
};

export type ContactPageContent = {
  heroKicker: string; heroTitle: string; heroText: string; heroCtaText: string; heroCtaUrl: string;
  formKicker: string; formHeading: string; formDescription: string;
  phone: string; email: string; whatsapp: string; address: string; contactButtonText: string; contactButtonUrl: string;
  fieldLabels: { fullName: string; email: string; phone: string; message: string };
  submitLabel: string; successMessage: string; locationKicker: string; locationHeading: string; mapUrl: string;
};

export const DEFAULT_CONTACT_CONTENT: ContactPageContent = {
  heroKicker: "Contact CareerColors",
  heroTitle: "Contact Career Colors for Career Guidance",
  heroText: "Share your goals or questions. Our team will help you identify the right next step.",
  heroCtaText: "Explore our approach",
  heroCtaUrl: "/#thinking-challenge",
  formKicker: "Send an enquiry",
  formHeading: "Let's understand the person behind the question.",
  formDescription: "Tell us a little about yourself and what support you are looking for.",
  phone: "+91 86073 74405",
  email: "careercolorsbyar@gmail.com",
  whatsapp: "",
  address: "",
  contactButtonText: "Open in Google Maps",
  contactButtonUrl: "https://www.google.com/maps/place/Career+Colors/@29.9545496,76.8897296,17z/",
  fieldLabels: { fullName: "Full name", email: "Email address", phone: "Phone (10 digits)", message: "Message" },
  submitLabel: "Send Enquiry",
  successMessage: "Our counsellor will reach you out soon!",
  locationKicker: "Find us",
  locationHeading: "Career Colors location",
  mapUrl: "https://www.google.com/maps?q=29.9545496,76.8897296&z=17&output=embed",
};

export type PricingStep = { number: string; title: string; description: string };
export type PricingFaq = { question: string; answer: string };
export type PricingPackagePresentation = { id: string; name: string; description: string; features: string[]; ctaLabel: string; visible: boolean; displayOrder: number };
export type PricingPageContent = {
  heroKicker: string; heroHeading: string; heroText: string; marqueeWords: string[];
  packagesKicker: string; packagesHeading: string; packagePresentations: PricingPackagePresentation[];
  howKicker: string; howHeading: string; howText: string; steps: PricingStep[];
  faqKicker: string; faqHeading: string; faqs: PricingFaq[];
  ctaKicker: string; ctaHeading: string; ctaText: string; ctaLabel: string; ctaUrl: string;
};

export const DEFAULT_PRICING_CONTENT: PricingPageContent = {
  heroKicker: "Investment in your future",
  heroHeading: "Choose the right career guidance plan.",
  heroText: "Explore our career counselling packages and take a meaningful step towards understanding your future.",
  marqueeWords: ["CAREER CLARITY", "PERSONALISED GUIDANCE"],
  packagesKicker: "Our packages",
  packagesHeading: "Find the support that fits.",
  packagePresentations: [],
  howKicker: "How it works",
  howHeading: "Your journey towards career clarity.",
  howText: "Four simple steps.",
  steps: [
    { number: "01", title: "Choose a Plan", description: "Select the package that suits your needs." },
    { number: "02", title: "Register", description: "Submit your student registration details." },
    { number: "03", title: "Get Assessed", description: "Complete your assessment where included." },
    { number: "04", title: "Receive Guidance", description: "Get counselling and your relevant reports." },
  ],
  faqKicker: "Good to know",
  faqHeading: "Frequently asked questions.",
  faqs: [
    { question: "Is the psychometric assessment included?", answer: "Yes. It is included at no additional charge in Career Discovery and Complete Career Roadmap." },
    { question: "Can I choose a package according to my needs?", answer: "Yes. You can compare the packages and select the one that best suits your requirements." },
    { question: "Will I receive a personalised report?", answer: "Personalised assessment reports are included in Career Discovery and Complete Career Roadmap." },
    { question: "How do I enrol?", answer: "Select a package, complete student registration and follow the payment instructions provided during enrolment." },
  ],
  ctaKicker: "Need guidance?",
  ctaHeading: "Not sure which plan to choose?",
  ctaText: "Connect with Career Colors to understand which guidance package may be suitable for you.",
  ctaLabel: "Enquire Now",
  ctaUrl: "/contact",
};

export type Testimonial = { name: string; time: string; quote: string; image: string; imageAlt: string; visible: boolean; displayOrder: number };
export type TestimonialsPageContent = {
  heroKicker: string; heroHeading: string; heroText: string; sectionKicker: string; sectionHeading: string;
  googleReviewsLabel: string; googleReviewsUrl: string; testimonials: Testimonial[];
};

export const DEFAULT_TESTIMONIALS_CONTENT: TestimonialsPageContent = {
  heroKicker: "Testimonials",
  heroHeading: "Student and Parent Experiences with Career Guidance",
  heroText: "Experiences shared by students and families guided by CareerColors.",
  sectionKicker: "What families say",
  sectionHeading: "Real journeys. Meaningful outcomes.",
  googleReviewsLabel: "And many more...",
  googleReviewsUrl: "https://www.google.com/search?hl=en-IN&gl=in&q=Career+Colors+House+no.1770+Housing+Board+Sector+3+Kurukshetra+Haryana+136118&ludocid=4339199559152880090#lrd=0x390e41736d8acac3:0x3c37ef024cd6c9da,1",
  testimonials: [
    { name: "Saavi Dawar", time: "a month ago", quote: "It was a valuable counseling session with clarity and direction on the basis of accurate personality observation of Child.\n\nSo much grateful to Aastha Ma'am for listening so calmly and engaging throughout the session, and for giving meaningful step-by-step action plans to score well in upcoming Board exams.\n\nOn the basis of the psychometric test, she gave guidance and resources for the next career move.\n\nThank you so much Aastha Ma'am for helping us understand the strengths and potential of our child more clearly 🙏🏻\nShukrana 🙏🏻", image: "", imageAlt: "", visible: true, displayOrder: 0 },
    { name: "Priyadarshni", time: "2 months ago", quote: "I hadn't talked to someone openly from like years and things in my head were so confusing and blurry + full of uncertainty. I was so nervous but after just seeing her pleasant face I knew I could be open to her.\n\nShe made me feel heard. She didn't judge a thing I said. She comforted me and helped me discover myself. Her career test really helped me a lot.\n\nThank you Aastha mam. Tusii Great hoo... 🗿🙌🏿", image: "", imageAlt: "", visible: true, displayOrder: 1 },
    { name: "Deepa Naraini", time: "7 months ago", quote: "It was amazingly, just magical, an eye-opening session. Aadi and I have been feeling much more positive and hopeful. You showed his strengths.\n\nI truly want to express my gratitude for the warmth, understanding, and guidance you gave us. The way you understood Aadi beyond academics and recognized his individuality touched me deeply. Your encouraging words gave me a lot of emotional strength and reassurance.\n\nAadi also felt very comfortable with you, and that itself means a lot because children like him open up only when they feel genuinely understood and accepted.\n\nThank you for opening new doors for him and guiding us with such kindness and positivity. We feel grateful to have connected with you and look forward to your continued guidance and support in Aadi's journey.\n\nYou two are gems 💎. Aadi is very lucky to have you as mentor 🧿💫♥️ keep spreading this strength and love to us ♥️", image: "", imageAlt: "", visible: true, displayOrder: 2 },
    { name: "Subhash Chand", time: "10 months ago", quote: "Special thanks to Aastha Mam.\n\nRadhey Radhey G 🇮🇳🙏🇮🇳\n\nLife ka bahut sara confusion lagbhag finish ho gaya hai. Aur mujhe bahut achhi guidelines mili hain Aastha Mam se; unhi ki badolat main ab apni life ki 2nd inning (after my retirement) shuru karne ja raha hoon.\n\nSayad mera ye psychometric test ka decision meri life ko puri tarah change kar dega.\n\nAgain thanks.\nRadhey Radhey G", image: "", imageAlt: "", visible: true, displayOrder: 3 },
  ],
};
