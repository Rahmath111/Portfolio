/* ------------------------------------------------------------------
   Single source of truth for all portfolio content.
   Edit this file to update the site — both the desktop and the
   mobile experience read from here.
------------------------------------------------------------------- */
window.PORTFOLIO = {
  profile: {
    name: 'Rahmath Nisha G',
    firstName: 'Nisha',
    role: 'Software Developer',
    location: 'Chennai, Tamil Nadu, India',
    city: 'Chennai',
    available: true,
    photo: 'assets/profile/nisha.jpg',
    resume: 'assets/resume/G%20Rahmath%20Nisha%20-%20Software%20Developer.pdf',
    email: 'rahmathnisha0502@gmail.com',
    phone: '+91 95972 79682',
    phoneHref: 'tel:+919597279682',
    linkedin: 'https://www.linkedin.com/in/rahmath-nisha01',
    linkedinHandle: 'rahmath-nisha01',
    github: 'https://github.com/Rahmath111',
    githubHandle: 'Rahmath111',
    source: 'https://github.com/Rahmath111/Portfolio',
    headline: 'I design, build and deploy mobile and web apps that feel intuitive, polished and useful.',
    summary:
      'Mobile and web developer with 1+ year of experience across Flutter, Dart, Java, PHP, React, Node.js and Laravel, from design and development through to deployment. ' +
      'I’ve built e-commerce, LMS and billing applications with a focus on clean code, performance and user-friendly solutions. ' +
      'Currently at Teksinfo Global Services, building UBill, an AI-powered billing and GST filing app.',
    now: { text: 'Building UBill', org: 'Teksinfo Global Services', project: 'ubill' }
  },

  stats: [
    { value: '1+', label: 'Years experience' },
    { value: '6', label: 'Projects' },
    { value: '8.6', label: 'CGPA' }
  ],

  focus: [
    { icon: 'fa-solid fa-pen-ruler', title: 'Design', text: 'Clean, responsive interfaces planned in Figma and built to feel right on phones, tablets and desktops.' },
    { icon: 'fa-solid fa-code', title: 'Development', text: 'Mobile and web apps with Flutter, Laravel, Next.js and Node.js, backed by REST APIs, databases and BLoC architecture.' },
    { icon: 'fa-solid fa-rocket', title: 'Deployment', text: 'Taking apps live on Plesk: DNS, SSL, databases and server maintenance, plus performance tuning after launch.' }
  ],

  experience: [
    {
      role: 'Junior Flutter Developer',
      company: 'Teksinfo Global Services',
      location: 'Chennai, Tamil Nadu',
      period: 'Feb 2026 — Present',
      current: true,
      projects: ['ubill', 'vanilla'],
      highlight: 'Building UBill, an AI-powered billing and financial compliance application.',
      points: [
        'Contributing to GST/TDS, invoicing, payroll, and inventory workflows.',
        'Implementing BLoC architecture for scalable state management and modular Flutter development.',
        'Integrating and optimizing REST APIs for reliable backend communication and responsive performance.',
        'Developed the Vanilla Beans e-commerce website and admin panel with Next.js, Node.js and MongoDB.'
      ],
      tags: ['Flutter', 'BLoC', 'Next.js', 'Node.js', 'MongoDB']
    },
    {
      role: 'Application & Website Developer',
      company: 'ADSSAN',
      location: 'Trichy, Tamil Nadu',
      period: 'Aug 2025 — Jan 2026',
      projects: ['emedque', 'rockfort', 'andhi'],
      points: [
        'Developed and deployed eMedQue, a PHP MBBS question bank with an admin dashboard, authentication, and database management.',
        'Built the Flutter e-commerce app for Rockfort Grocery with payment integration, dynamic products, and API-driven architecture.',
        'Worked on the Andhi Naturals e-commerce website.',
        'Managed end-to-end SDLC, backend integration, performance optimization, and Plesk deployment including DNS, SSL, databases, and server maintenance.'
      ],
      tags: ['Flutter', 'PHP', 'Payments', 'Plesk']
    },
    {
      role: 'Flutter Developer Intern',
      type: 'Internship',
      company: 'Priyonix',
      location: 'Thanjavur, Tamil Nadu',
      period: 'Jun 2025 — Jul 2025',
      projects: ['lms'],
      points: [
        'Developed a full-scale LMS mobile app with authentication, course modules, video streaming, assignments, and progress tracking.',
        'Integrated REST APIs and local storage, building responsive UI with structured Flutter architecture and clean coding practices.'
      ],
      tags: ['Flutter', 'LMS', 'REST APIs', 'Local Storage']
    }
  ],

  /* Add real screenshots by dropping images into assets/screenshots/
     and listing them in `screenshots`, e.g. ['assets/screenshots/ubill-1.png'].
     `links` accepts any of: web, android, ios. */
  projects: [
    {
      id: 'ubill',
      name: 'UBill',
      short: 'UBill',
      tagline: 'Billing, accounting & GST filing software',
      org: 'Teksinfo Global Services',
      period: 'Feb 2026 — Present',
      kind: 'mobile',
      platform: 'Flutter · Android, iOS & Web',
      domain: 'FinTech',
      icon: 'fa-solid fa-file-invoice-dollar',
      colors: ['#34d399', '#059669'],
      summary:
        'UBill is AI-powered billing, accounting and GST filing software for businesses, live on Android, iOS and the web. I work on the Flutter app, building the core business workflows that teams rely on every day.',
      features: [
        'GST/TDS, invoicing, payroll and inventory workflows',
        'BLoC architecture for scalable state management and modular features',
        'REST API integration, optimized for reliable communication and responsive performance'
      ],
      stack: ['Flutter', 'Dart', 'BLoC', 'REST APIs'],
      links: {
        web: 'https://bill.ubill.tech/',
        android: 'https://play.google.com/store/apps/details?id=com.ubill.tech',
        ios: 'https://apps.apple.com/in/app/ubill/id6759592535'
      },
      screenshots: []
    },
    {
      id: 'vanilla',
      name: 'Vanilla Beans',
      short: 'Vanilla',
      tagline: 'Gourmet vanilla beans — retail & bulk supply',
      org: 'Teksinfo Global Services',
      period: 'Feb 2026 — Present',
      kind: 'web',
      platform: 'E-commerce website',
      domain: 'E-Commerce',
      icon: 'fa-solid fa-seedling',
      colors: ['#e7c58f', '#a16207'],
      summary:
        'An online store selling natural vanilla beans (Gourmet, Grade A and Grade B pods from India and Madagascar) to home bakers and food manufacturers, with bulk supply enquiries and an admin panel for running the store. Built with Next.js, Node.js and MongoDB.',
      features: [
        'Product catalogue by grade and origin',
        'Retail ordering and bulk-supply enquiries',
        'Admin panel for managing the store',
        'Fast, SEO-friendly pages for organic search'
      ],
      stack: ['Next.js', 'Node.js', 'MongoDB'],
      links: { web: 'https://vanillabeans.in/' },
      screenshots: []
    },
    {
      id: 'emedque',
      name: 'eMedQue',
      short: 'eMedQue',
      tagline: 'MBBS question bank for exam preparation',
      org: 'ADSSAN',
      period: 'Aug 2025 — Jan 2026',
      kind: 'web',
      platform: 'Web platform · Android app',
      domain: 'Medical Education',
      icon: 'fa-solid fa-stethoscope',
      colors: ['#fb7185', '#e11d48'],
      summary:
        'eMedQue is an MBBS question bank that helps medical students practise for exams, available on the web and Android. I built the PHP platform and its admin dashboard, deployed it and maintained the server.',
      features: [
        'Admin dashboard for managing questions and content',
        'Authentication and database management',
        'Deployed on Plesk — DNS, SSL, databases and server maintenance'
      ],
      stack: ['PHP', 'MySQL', 'Bootstrap', 'Plesk', 'DNS & SSL'],
      links: {
        web: 'https://emedque.com/',
        android: 'https://play.google.com/store/apps/details?id=com.newemedque.app.adssan'
      },
      screenshots: []
    },
    {
      id: 'rockfort',
      name: 'Rockfort Grocery',
      short: 'Rockfort',
      tagline: 'Online grocery store — app & website',
      org: 'ADSSAN',
      period: 'Aug 2025 — Jan 2026',
      kind: 'mobile',
      platform: 'Flutter app · Website',
      domain: 'E-Commerce',
      icon: 'fa-solid fa-basket-shopping',
      colors: ['#a3e635', '#4d7c0f'],
      summary:
        'Rockfort Grocery lets customers browse and order groceries from an Android app or the website. I built the Flutter shopping app on an API-driven architecture, with dynamic product management and integrated payments.',
      features: [
        'Dynamic product catalogue served from APIs',
        'Cart, checkout and payment gateway integration',
        'API-driven architecture with backend integration',
        'Performance optimization across the app'
      ],
      stack: ['Flutter', 'Dart', 'REST APIs', 'Payments', 'Laravel'],
      links: {
        web: 'https://rockfortgrocery.com/',
        android: 'https://play.google.com/store/apps/details?id=com.rockfortcustomer.app'
      },
      screenshots: []
    },
    {
      id: 'andhi',
      name: 'Andhi Naturals',
      short: 'Andhi',
      tagline: 'Online store with catalogue, cart & checkout',
      org: 'ADSSAN',
      period: 'Aug 2025 — Jan 2026',
      kind: 'web',
      platform: 'E-commerce website',
      domain: 'E-Commerce',
      icon: 'fa-solid fa-leaf',
      colors: ['#5eead4', '#0d9488'],
      summary:
        'Andhi Naturals is an online store with a product catalogue, cart and checkout. I worked on the website and its deployment on Plesk.',
      features: [
        'Product catalogue, cart and checkout',
        'Responsive storefront for mobile and desktop',
        'Deployed on Plesk with DNS and SSL'
      ],
      stack: ['Laravel', 'PHP', 'MySQL', 'Plesk'],
      links: { web: 'https://andhinaturals.com/' },
      screenshots: []
    },
    {
      id: 'lms',
      name: 'LMS App',
      short: 'LMS',
      tagline: 'Courses, video lessons & progress tracking',
      org: 'Priyonix',
      period: 'Jun — Jul 2025',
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
    }
  ],

  skills: {
    core: [
      { name: 'Flutter', icon: 'fa-solid fa-mobile-screen-button' },
      { name: 'Laravel', icon: 'fa-brands fa-laravel' },
      { name: 'Next.js', icon: 'fa-solid fa-n' },
      { name: 'Node.js', icon: 'fa-brands fa-node-js' },
      { name: 'MySQL', icon: 'fa-solid fa-database' }
    ],
    groups: [
      { name: 'Programming Languages', icon: 'fa-solid fa-terminal', items: ['Java', 'Dart', 'PHP', 'JavaScript', 'SQL'] },
      { name: 'Frameworks & Libraries', icon: 'fa-solid fa-layer-group', items: ['HTML5', 'CSS3', 'Flutter', 'Laravel (Basic)', 'React.js', 'React Native', 'Node.js', 'Next.js', 'Bootstrap'] },
      { name: 'Mobile & Web Development', icon: 'fa-solid fa-mobile-screen', items: ['Android App Development', 'Cross-Platform Development', 'Responsive Web Design', 'REST API Integration', 'BLoC Architecture'] },
      { name: 'Databases', icon: 'fa-solid fa-database', items: ['MySQL', 'Firebase', 'MongoDB'] },
      { name: 'Deployment & Integrations', icon: 'fa-solid fa-cloud-arrow-up', items: ['Plesk Deployment', 'DNS & SSL', 'Server Maintenance', 'Payment Gateways', 'Video Streaming', 'Admin Panels'] },
      { name: 'Developer & Technical Tools', icon: 'fa-solid fa-screwdriver-wrench', items: ['Android Studio', 'Xcode', 'Visual Studio Code', 'Git', 'GitHub', 'Postman', 'Plesk', 'Figma', 'Power BI', 'MS Office'] }
    ],
    domains: ['FinTech', 'EdTech', 'E-Commerce', 'Medical Education']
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
