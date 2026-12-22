/**
 * Portfolio content and UI configuration.
 * Keep all editable text, links, images, and section data in this file.
 * Empty fields are automatically hidden; empty tabs show "Coming soon".
 */
window.PORTFOLIO_DATA = {
  site: {
    name: "Dhivagar Raja",
    url: "https://dhivagarraja07.github.io/",
    brandMark: "DR",
    documentTitle: "Dhivagar Raja | B.Tech CSE Portfolio",
    metaDescription:
      "Portfolio of Dhivagar Raja, a B.Tech Computer Science and Engineering student building programming fundamentals and practical projects.",
    socialImage: "assets/profile.jpg"
  },

  theme: {
    defaultMode: "dark",
    storageKey: "portfolio-theme-v3",
    labels: {
      switchToLight: "Switch to light mode",
      switchToDark: "Switch to dark mode"
    }
  },

  ui: {
    skipToContent: "Skip to content",
    navAriaLabel: "Primary navigation",
    mobileNavAriaLabel: "Mobile navigation",
    openMenuLabel: "Open navigation menu",
    closeMenuLabel: "Close navigation menu",
    searchPlaceholder: "Search",
    certificateSearchLabel: "Search certificates",
    projectSearchLabel: "Search projects",
    filterAllLabel: "All",
    filterCertificatesLabel: "Filter certificates by category",
    filterProjectsLabel: "Filter projects by category",
    noCertificateResults: "No certificates match your search.",
    noProjectResults: "No projects match your search."
  },

  resume: {
    path: "assets/resume.pdf",
    label: "Download Resume"
  },

  github: {
    username: "dhivagarraja07",
    heading: "Latest Public Repositories",
    eyebrow: "On GitHub",
    loadingText: "Loading public repositories…",
    emptyText: "No public repositories found.",
    errorText: "Repositories could not be loaded right now.",
    noDescriptionText: "No description has been added on GitHub yet.",
    noLanguageText: "Language not detected",
    branchLabel: "Branch",
    updatedLabel: "Updated",
    starsLabel: "Stars",
    forksLabel: "Forks",
    repositoryLinkLabel: "View repository",
    profileLinkLabel: "View all repositories on GitHub"
  },

  hobbies: {
    heading: "Beyond Code",
    eyebrow: "Beyond the Screen",
    items: []
  },

  navigation: [
    { label: "About", href: "#about" },
    { label: "Skills", href: "#skills" },
    { label: "Certificates", href: "#certificates" },
    { label: "Hackathons", href: "#hackathons" },
    { label: "Projects", href: "#projects" },
    { label: "Contact", href: "#contact" }
  ],

  hero: {
    eyebrow: "B.Tech CSE · 2026–2030",
    greeting: "Hi, I'm",
    name: "Dhivagar Raja",
    subtitle: "B.Tech CSE Student | 2026–2030",
    tagline: "Learning to code, one project at a time.",
    buttons: {
      primary: { label: "View My Journey", href: "#showcase" },
      secondary: { label: "Contact Me", href: "#contact" }
    },
    avatar: {
      initials: "DR",
      photoUrl: "assets/profile.jpg",
      photoAlt: "Dhivagar Raja"
    }
  },

  about: {
    heading: "About",
    lead: "Computer Science and Engineering undergraduate focused on building strong programming fundamentals and turning structured learning into practical projects.",
    paragraphs: [
      "I am pursuing my B.Tech in Computer Science and Engineering (2026–2030) at B.S. Abdur Rahman Crescent Institute of Science and Technology, following my schooling at Alwin International Public School, Padappai. My primary focus is mastering core computer science concepts and growing steadily as a disciplined software builder.",
      "I have completed certified C training through EduPyramids, SINE, IIT Bombay (Spoken Tutorial), and I am actively strengthening my foundations in C++ and Python. Alongside programming, I have pursued structured learning in AI fundamentals and API concepts, while gaining hands-on exposure to cybersecurity awareness seminars and collaborative hackathon prototyping such as SecureFlow at the BUILDX Hackathon with Team Nexora.",
      "Outside technical coursework, creative pursuits like drawing and team sports like football help me maintain sharp attention to detail, adaptability, and effective collaboration — qualities I aim to bring into every project I work on."
    ],
    highlightsHeading: "Profile Snapshot",
    highlights: [
      {
        label: "Degree",
        value: "B.Tech CSE · 2026–2030",
        icon: "degree"
      },
      {
        label: "Institution",
        value: "B.S. Abdur Rahman Crescent Institute of Science & Technology",
        icon: "campus"
      },
      {
        label: "Schooling",
        value: "Alwin International Public School, Padappai",
        icon: "school"
      },
      {
        label: "Technical Focus",
        value: "C (Certified), C++, Python & AI Fundamentals",
        icon: "focus"
      }
    ]
  },

  // Sticky left vertical index sidebar
  tabs: [
    { id: "skills", label: "Skills" },
    { id: "certificates", label: "Certificates" },
    { id: "extracurricular", label: "Extracurricular" },
    { id: "hackathons", label: "Hackathons" },
    { id: "projects", label: "Projects" },
    { id: "achievements", label: "Achievements" },
    { id: "experience", label: "Experience" }
  ],

  skills: {
    heading: "Skills",
    subheading: "Technical skills, completed certifications, and areas of active learning.",
    emptyTitle: "Coming soon",
    emptyText: "",
    // Technical skills only — no percentage bars.
    categories: [
      {
        id: "programming",
        category: "Programming Languages",
        summary: "Core languages built through certification, coursework, and practice.",
        icon: "code",
        featured: true,
        items: [
          {
            name: "C",
            badge: "C",
            level: "Completed",
            note: "Certified · EduPyramids, SINE, IIT Bombay"
          },
          {
            name: "C++",
            badge: "C++",
            level: "Basics",
            note: "Foundational syntax & problem solving"
          },
          {
            name: "Python",
            badge: "Py",
            level: "Basics",
            note: "Foundational scripting & concepts"
          }
        ]
      },
      {
        id: "ai-learning",
        category: "AI & Structured Learning",
        summary: "Foundational courses completed on Coursera.",
        icon: "spark",
        items: [
          {
            name: "AI Fundamentals",
            level: "Completed",
            note: "Google (via Coursera) · Dec 2026"
          },
          {
            name: "AI for Brainstorming & Planning",
            level: "Completed",
            note: "Google (via Coursera) · Dec 2026"
          }
        ]
      },
      {
        id: "domain-exposure",
        category: "APIs & Security Exposure",
        summary: "Technical topics explored through certification and campus talks.",
        icon: "shield",
        items: [
          {
            name: "API Concepts",
            level: "Completed",
            note: "Product Space · API for Product Managers"
          },
          {
            name: "Cybersecurity Awareness",
            level: "Seminar",
            note: "AWARE2SECURE · Crescent Cybertronics Club"
          }
        ]
      }
    ]
  },

  certifications: {
    heading: "Certificates",
    emptyTitle: "Coming soon",
    emptyText: "",
    items: [
      {
        id: "c-training-iit-bombay",
        title: "Certificate for the Completion of C Training",
        category: "Programming",
        description:
          "Successfully completed the C test organized at B.S Abdur Rahman Crescent Institute of Science and Technology with course material provided by EduPyramids, SINE, IIT Bombay.",
        issuer: "EduPyramids, SINE, IIT Bombay (Spoken Tutorial)",
        skills: ["C"],
        date: "28 November 2026",
        image: "assets/certificates/c-training-iit-bombay.jpg",
        alt: "Certificate for the Completion of C Training — EduPyramids, SINE, IIT Bombay",
        fileUrl: "",
        fileLabel: "View Certificate"
      },
      {
        id: "google-ai-brainstorming-planning",
        title: "AI for Brainstorming and Planning",
        category: "Course",
        description:
          "Completed an online course authorized by Google and offered through Coursera.",
        issuer: "Google (via Coursera)",
        skills: ["AI"],
        date: "Dec 11, 2026",
        image: "assets/certificates/ai-brainstorming-planning-google.jpg",
        alt: "Google Coursera Certificate — AI for Brainstorming and Planning",
        fileUrl: "https://coursera.org/verify/64D4K8CQXAWV",
        fileLabel: "Verify Certificate"
      },
      {
        id: "google-ai-fundamentals",
        title: "AI Fundamentals",
        category: "Course",
        description:
          "Completed an online course authorized by Google and offered through Coursera.",
        issuer: "Google (via Coursera)",
        skills: ["AI"],
        date: "Dec 11, 2026",
        image: "assets/certificates/ai-fundamentals-google.jpg",
        alt: "Google Coursera Certificate — AI Fundamentals",
        fileUrl: "https://coursera.org/verify/8PFF8Y7HC4AI",
        fileLabel: "Verify Certificate"
      },
      {
        id: "product-space-api-pm",
        title: "API for Product Managers",
        category: "Course",
        description:
          "Certificate of Completion for the \"API Course for Product Managers\" (Certificate ID: PSCERT-C-DQ3DB8).",
        issuer: "Product Space",
        skills: ["APIs"],
        date: "December 10, 2026",
        image: "assets/certificates/api-for-product-managers.jpg",
        alt: "Product Space Certificate — API for Product Managers",
        fileUrl: "",
        fileLabel: "View Certificate"
      }
    ]
  },

  extracurricular: {
    heading: "Extracurricular",
    emptyTitle: "Coming soon",
    emptyText: "",
    items: [
      {
        id: "aware2secure-crescent",
        title: "AWARE2SECURE: Cybersecurity Awareness & Expert Talk",
        description:
          "Attended and participated in the expert talk led by Mr. Srinivas N at Auditorium Seminar Hall 1, covering Offensive Security, AI Red Teaming, Malware Analysis, EDR, VAPT, WAPT, Threat Hunting, Exploit Research, and Attack Surface Management.",
        issuer: "Crescent Cybertronics Security Club",
        skills: ["Cybersecurity"],
        date: "15 October 2026",
        image: "assets/certificates/aware2secure-crescent.jpg",
        alt: "Certificate of Participation — AWARE2SECURE: Cybersecurity Awareness & Expert Talk",
        fileUrl: "",
        fileLabel: "View Certificate"
      },
      {
        id: "constitution-day-quiz-2026",
        title: "Constitution Day Quiz 2026",
        description:
          "Certificate of Participation in the Constitution Day Quiz 2026 acknowledged by MY Bharat/MyGov.",
        issuer: "MY Bharat / MyGov (Ministry of Youth Affairs and Sports)",
        skills: [],
        date: "25 Nov, 2026",
        image: "assets/certificates/constitution-day-quiz-2026.jpg",
        alt: "Certificate of Participation — Constitution Day Quiz 2026",
        fileUrl: "",
        fileLabel: "View Certificate"
      }
    ]
  },

  hackathons: {
    heading: "Hackathons",
    subheading: "Hackathons, coding sprints, and team builds.",
    emptyTitle: "Coming soon",
    emptyText: "",
    // Leave any field empty ("") or [] to hide it — no details are guessed.
    items: [
      {
        id: "buildx-hackathon-secureflow",
        badge: "Participant",
        title: "BUILDX Hackathon",
        organiser:
          "AIC Crescent Innovation Incubation Council & B.S. Abdur Rahman Crescent Institute of Science & Technology",
        project: "SecureFlow — Banking Security Monitoring & API Data Protection",
        team: "Team Nexora (Dhivagar Raja, Aarifa Siddiqua, Ahamed Bacha)",
        date: "",
        description:
          "Security-focused prototype concept for monitoring access activity and identifying sensitive data in API payloads.",
        tools: ["API Security", "Data Protection"],
        image: "assets/hackathons/buildx-certificate.jpg",
        alt: "BUILDX Hackathon — Certificate of Participation (Dhivagar Raja)",
        photos: [
          {
            src: "assets/hackathons/buildx-certificate.jpg",
            caption: "BUILDX Hackathon — Certificate of Participation"
          },
          {
            src: "assets/hackathons/secureflow-dashboard.jpg",
            caption: "SecureFlow AI — Dashboard Overview"
          },
          {
            src: "assets/hackathons/secureflow-risk-analysis.jpg",
            caption: "SecureFlow AI — Risk Analysis"
          }
        ],
        presentationUrl: "assets/hackathons/secureflow-team-nexora.pptx",
        presentationName: "secureflow-team-nexora.pptx",
        presentationLabel: "Download Presentation (PPTX)",
        url: ""
      }
    ]
  },

  projects: {
    heading: "Projects",
    emptyTitle: "Coming soon",
    emptyText: "",
    items: [
      /*
      {
        name: "Project Name",
        description: "A short summary of what the project does.",
        category: "Programming",
        tools: ["C", "Python"],
        image: "assets/projects/project-preview.png",
        imageFit: "cover",
        alt: "Project preview",
        githubUrl: "https://github.com/username/repo",
        liveUrl: ""
      }
      */
    ]
  },

  achievements: {
    heading: "Achievements",
    emptyTitle: "Coming soon",
    emptyText: "",
    items: [
      /*
      {
        badge: "Winner",
        title: "Achievement Title",
        date: "Month YYYY",
        description: "Short summary shown on the card.",
        fullDescription: "Optional longer details shown in the View details modal.",
        image: "assets/achievements/event-photo.jpg",
        alt: "Achievement photo",
        url: ""
      }
      */
    ]
  },

  experience: {
    heading: "Experience",
    emptyTitle: "Coming soon",
    emptyText: "",
    items: [
      /*
      {
        title: "Role Title",
        organisation: "Organisation Name",
        dates: "Month YYYY – Month YYYY",
        description: "Brief description of responsibilities or learning."
      }
      */
    ]
  },

  contact: {
    heading: "Contact",
    formspreeId: "moewkgwg",
    formMessages: {
      sending: "Sending your message…",
      success: "Thanks! Your message has been sent.",
      error: "Your message could not be sent. Please try again later.",
      configure: "Add your Formspree form ID in data.js before sending."
    },
    formLabels: {
      name: "Name",
      email: "Email",
      message: "Message",
      honeypot: "Leave this field empty",
      submit: "Send Message"
    },
    items: [
      {
        type: "email",
        label: "Email",
        value: "dhivagarraja013@gmail.com",
        href: "mailto:dhivagarraja013@gmail.com",
        external: false
      },
      {
        type: "phone",
        label: "Phone",
        value: "9384821700",
        href: "tel:9384821700",
        external: false
      },
      {
        type: "github",
        label: "GitHub",
        value: "github.com/dhivagarraja07",
        href: "https://github.com/dhivagarraja07",
        external: true
      },
      {
        type: "linkedin",
        label: "LinkedIn",
        value: "linkedin.com/in/dhivagar-raja-9a008a419",
        href: "https://www.linkedin.com/in/dhivagar-raja-9a008a419",
        external: true
      }
    ]
  }
};
