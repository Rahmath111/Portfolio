/* ------------------------------------------------------------------
   Single source of truth for all portfolio content.
   Edit this file to update the site — both the desktop and the
   mobile experience read from here.
------------------------------------------------------------------- */
window.PORTFOLIO = {
  profile: {
    name: 'Rahmath Nisha G',
    firstName: 'Nisha',
    role: 'Flutter Developer',
    location: 'Chennai, Tamil Nadu, India',
    city: 'Chennai',
    available: true,
    photo: 'assets/profile/nisha.jpg',
    resume: 'assets/resume/G%20Rahmath%20Nisha.pdf',
    email: 'rahmathnisha0502@gmail.com',
    phone: '+91 95972 79682',
    phoneHref: 'tel:+919597279682',
    linkedin: 'https://www.linkedin.com/in/rahmath-nisha',
    linkedinHandle: 'rahmath-nisha',
    github: 'https://github.com/Rahmath111',
    githubHandle: 'Rahmath111',
    source: 'https://github.com/Rahmath111/Portfolio',
    headline: 'I build mobile apps that feel intuitive, polished, and useful.',
    summary:
      'Flutter developer combining mobile-first thinking, clean UI systems and practical product execution. ' +
      'Currently a Junior Flutter Developer at Teksinfo Global Services, building UBill — an AI-powered billing and financial compliance app.',
    now: { text: 'Building UBill', org: 'Teksinfo Global Services', project: 'ubill' }
  },

  stats: [
    { value: '3', label: 'Companies' },
    { value: '5', label: 'Projects' },
    { value: '8.6', label: 'CGPA' }
  ],

  focus: [
    { icon: 'fa-solid fa-mobile-screen-button', title: 'Mobile apps', text: 'Cross-platform Flutter apps with BLoC state management and a modular, scalable structure.' },
    { icon: 'fa-solid fa-plug', title: 'API integration', text: 'REST APIs, Firebase, local storage and payment gateways wired up reliably and fast.' },
    { icon: 'fa-solid fa-rocket', title: 'End-to-end delivery', text: 'From UI to deployment — backend integration, performance tuning, DNS, SSL and servers.' }
  ],

  experience: [
    {
      role: 'Junior Flutter Developer',
      company: 'Teksinfo Global Services',
      location: 'Chennai, Tamil Nadu',
      period: 'Current',
      current: true,
      project: 'ubill',
      highlight: 'Building UBill, an AI-powered billing and financial compliance application.',
      points: [
        'Contributing to GST/TDS, invoicing, payroll, and inventory workflows.',
        'Implementing BLoC architecture for scalable state management and modular Flutter development.',
        'Integrating and optimizing REST APIs for reliable backend communication and responsive performance.'
      ],
      tags: ['Flutter', 'BLoC', 'REST APIs', 'FinTech']
    },
    {
      role: 'Application & Website Developer',
      company: 'ADSSAN',
      location: 'Trichy, Tamil Nadu',
      period: 'Sep 2025 — Jan 2026',
      projects: ['mbbs', 'shop', 'food'],
      points: [
        'Developed and deployed a PHP MBBS Question Bank with an admin dashboard, authentication, and database management.',
        'Built Flutter e-commerce and food-ordering apps with payment integration, dynamic products, and API-driven architecture.',
        'Managed end-to-end SDLC, backend integration, performance optimization, and Plesk deployment including DNS, SSL, databases, and server maintenance.'
      ],
      tags: ['Flutter', 'PHP', 'Payments', 'Plesk']
    },
    {
      role: 'Flutter Developer',
      company: 'Priyonix',
      location: 'Thanjavur, Tamil Nadu',
      period: 'Jun 2025 — Sep 2025',
      projects: ['lms'],
      points: [
        'Developed a full-scale LMS mobile app with authentication, course modules, video streaming, assignments, and progress tracking.',
        'Integrated REST APIs and local storage, building responsive UI with structured Flutter architecture and clean coding practices.'
      ],
      tags: ['Flutter', 'LMS', 'REST APIs', 'Local Storage']
    }
  ],

  /* Add real screenshots by dropping images into assets/screenshots/
     and listing them in `screenshots`, e.g. ['assets/screenshots/ubill-1.png'] */
  projects: [
    {
      id: 'ubill',
      name: 'UBill',
      short: 'UBill',
      tagline: 'AI-powered billing & financial compliance',
      org: 'Teksinfo Global Services',
      period: 'Current',
      kind: 'mobile',
      domain: 'FinTech',
      icon: 'fa-solid fa-file-invoice-dollar',
      colors: ['#34d399', '#059669'],
      summary:
        'UBill is an AI-powered billing and financial compliance application for businesses. I work on the Flutter app, building the core business workflows that teams rely on every day.',
      features: [
        'GST/TDS, invoicing, payroll and inventory workflows',
        'BLoC architecture for scalable state management and modular features',
        'REST API integration, optimized for reliable communication and responsive performance'
      ],
      stack: ['Flutter', 'Dart', 'BLoC', 'REST APIs'],
      screenshots: []
    },
    {
      id: 'lms',
      name: 'LMS App',
      short: 'LMS',
      tagline: 'Courses, video lessons & progress tracking',
      org: 'Priyonix',
      period: 'Jun — Sep 2025',
      kind: 'mobile',
      domain: 'EdTech',
      icon: 'fa-solid fa-book-open',
      colors: ['#818cf8', '#4f46e5'],
      summary:
        'A full-scale learning management mobile app: students sign in, follow course modules, stream video lessons, submit assignments and track their progress.',
      features: [
        'Authentication and course modules',
        'Video streaming, assignments and progress tracking',
        'REST APIs with local storage for a responsive experience',
        'Structured Flutter architecture and clean coding practices'
      ],
      stack: ['Flutter', 'Dart', 'REST APIs', 'Local Storage', 'Video Streaming'],
      screenshots: []
    },
    {
      id: 'shop',
      name: 'E-Commerce App',
      short: 'Shop',
      tagline: 'Dynamic catalogue with integrated payments',
      org: 'ADSSAN',
      period: 'Sep 2025 — Jan 2026',
      kind: 'mobile',
      domain: 'E-Commerce',
      icon: 'fa-solid fa-bag-shopping',
      colors: ['#f472b6', '#db2777'],
      summary:
        'A Flutter shopping app with a dynamic, API-driven product catalogue and an integrated payment flow, delivered end to end from UI to backend integration.',
      features: [
        'Dynamic products served from APIs',
        'Payment gateway integration',
        'API-driven architecture with backend integration',
        'Performance optimization across the app'
      ],
      stack: ['Flutter', 'Dart', 'REST APIs', 'Payments'],
      screenshots: []
    },
    {
      id: 'food',
      name: 'Food Ordering App',
      short: 'Food',
      tagline: 'From menu to checkout, with payments',
      org: 'ADSSAN',
      period: 'Sep 2025 — Jan 2026',
      kind: 'mobile',
      domain: 'Food Delivery',
      icon: 'fa-solid fa-utensils',
      colors: ['#fdba74', '#ea580c'],
      summary:
        'A Flutter food-ordering app with dynamic menus, cart and checkout, and payment integration on an API-driven architecture.',
      features: [
        'Dynamic menus and products from APIs',
        'Cart, checkout and payment integration',
        'API-driven architecture with backend integration'
      ],
      stack: ['Flutter', 'Dart', 'REST APIs', 'Payments'],
      screenshots: []
    },
    {
      id: 'mbbs',
      name: 'MBBS Question Bank',
      short: 'MBBS QB',
      tagline: 'Exam-prep platform with an admin dashboard',
      org: 'ADSSAN',
      period: 'Sep 2025 — Jan 2026',
      kind: 'web',
      domain: 'Medical Education',
      icon: 'fa-solid fa-stethoscope',
      colors: ['#fb7185', '#e11d48'],
      summary:
        'A PHP web platform for MBBS question practice, with an admin dashboard for managing content. I built it, deployed it and maintained the server.',
      features: [
        'Admin dashboard for managing questions and content',
        'Authentication and database management',
        'Deployed on Plesk — DNS, SSL, databases and server maintenance'
      ],
      stack: ['PHP', 'Databases', 'Authentication', 'Plesk', 'DNS & SSL'],
      screenshots: []
    }
  ],

  skills: {
    core: [
      { name: 'Flutter', icon: 'fa-solid fa-mobile-screen-button' },
      { name: 'Dart', icon: 'fa-solid fa-bullseye' },
      { name: 'BLoC', icon: 'fa-solid fa-diagram-project' },
      { name: 'REST APIs', icon: 'fa-solid fa-plug' },
      { name: 'Firebase', icon: 'fa-solid fa-fire' }
    ],
    groups: [
      { name: 'Mobile', icon: 'fa-solid fa-mobile-screen', items: ['Flutter', 'Dart', 'BLoC', 'Responsive UI', 'Local Storage', 'Clean Architecture'] },
      { name: 'Backend & Data', icon: 'fa-solid fa-server', items: ['REST APIs', 'Firebase', 'PHP', 'Databases', 'Authentication'] },
      { name: 'Integrations', icon: 'fa-solid fa-credit-card', items: ['Payments', 'Video Streaming', 'Admin Dashboards'] },
      { name: 'Web', icon: 'fa-solid fa-code', items: ['HTML', 'CSS', 'JavaScript'] },
      { name: 'Deployment & Tools', icon: 'fa-solid fa-cloud-arrow-up', items: ['Plesk', 'DNS & SSL', 'Git'] }
    ],
    domains: ['FinTech', 'EdTech', 'E-Commerce', 'Food Delivery', 'Medical Education']
  },

  education: [
    {
      degree: 'B.Tech in Information Technology',
      school: 'JJ College of Engineering and Technology',
      period: '2021 — 2025',
      grade: 'CGPA 8.6'
    }
  ]
};
