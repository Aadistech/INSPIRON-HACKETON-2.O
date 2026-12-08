require('dotenv').config();
const connectDB = require('../config/db');
const Job = require('../models/Job');

const SAMPLE_JOBS = [
  {
    title: 'Frontend Development Intern (Demo)',
    company: 'NovaPay Technologies (Demo)',
    companyLogo: 'https://example.com/logos/novapay.png',
    location: 'Mumbai',
    jobType: 'Internship',
    workMode: 'Hybrid',
    description:
      'Demonstration listing: Build responsive merchant dashboard views and reusable React components for digital payment onboarding.',
    responsibilities: [
      'Implement responsive UI components using React, HTML5, and CSS3.',
      'Integrate REST API endpoints and handle loading and error states.',
      'Collaborate with designers during weekly sprint reviews.',
    ],
    eligibility: 'B.Tech / B.E. / BCA / MCA students with strong JavaScript and React fundamentals.',
    skills: ['React', 'JavaScript', 'HTML5', 'CSS3', 'REST APIs'],
    stipend: '₹25,000 / month',
    stipendMin: 25000,
    deadline: new Date('2027-02-15T23:59:59.000Z'),
    applyUrl: 'https://example.com/demo-apply/internshala/frontend-development-intern',
    sourceName: 'Internshala',
    sourceWebsite: 'https://internshala.com/internships/internship-in-mumbai/',
    externalJobUrl: 'https://example.com/demo-listing/internshala/frontend-development-intern',
    isDemo: true,
    isActive: true,
  },
  {
    title: 'Backend Development Intern (Demo)',
    company: 'LedgerFlow Systems (Demo)',
    companyLogo: 'https://example.com/logos/ledgerflow.png',
    location: 'Bengaluru',
    jobType: 'Internship',
    workMode: 'On-site',
    description:
      'Demonstration listing: Assist in designing Node.js microservices, Express REST endpoints, and MongoDB aggregation pipelines.',
    responsibilities: [
      'Build RESTful APIs using Express.js and Mongoose.',
      'Write input validation rules and unit tests.',
      'Optimize database indexes for transaction queries.',
    ],
    eligibility: 'CS/IT undergraduates graduating in 2027 or 2028 with Node.js project experience.',
    skills: ['Node.js', 'Express', 'MongoDB', 'JavaScript', 'REST APIs'],
    stipend: '₹30,000 / month',
    stipendMin: 30000,
    deadline: new Date('2027-02-20T23:59:59.000Z'),
    applyUrl: 'https://example.com/demo-apply/prosple/backend-development-intern',
    sourceName: 'Prosple',
    sourceWebsite: 'https://in.prosple.com/',
    externalJobUrl: 'https://example.com/demo-listing/prosple/backend-development-intern',
    isDemo: true,
    isActive: true,
  },
  {
    title: 'Python Development Intern (Demo)',
    company: 'InsightMetrics AI (Demo)',
    companyLogo: 'https://example.com/logos/insightmetrics.png',
    location: 'Pune',
    jobType: 'Internship',
    workMode: 'Hybrid',
    description:
      'Demonstration listing: Develop Python automation utilities, ETL workflows, and FastAPI services for analytics clients.',
    responsibilities: [
      'Write clean, modular Python data processing scripts.',
      'Expose internal services via REST endpoints.',
      'Maintain automated test suites and documentation.',
    ],
    eligibility: 'B.E./B.Tech/M.Sc. students proficient in Python and SQL.',
    skills: ['Python', 'FastAPI', 'SQL', 'Pandas', 'Git'],
    stipend: '₹22,000 / month',
    stipendMin: 22000,
    deadline: new Date('2027-02-18T23:59:59.000Z'),
    applyUrl: 'https://example.com/demo-apply/myinternships/python-development-intern',
    sourceName: 'MyInternships',
    sourceWebsite: 'https://myinternships.in/',
    externalJobUrl: 'https://example.com/demo-listing/myinternships/python-development-intern',
    isDemo: true,
    isActive: true,
  },
  {
    title: 'Data Analytics Intern (Demo)',
    company: 'MetricPulse Retail (Demo)',
    companyLogo: 'https://example.com/logos/metricpulse.png',
    location: 'Remote',
    jobType: 'Internship',
    workMode: 'Remote',
    description:
      'Demonstration listing: Query product usage metrics, build cohort dashboards, and communicate actionable findings to product managers.',
    responsibilities: [
      'Write SQL queries to extract weekly funnel reports.',
      'Build interactive visualizations in Power BI and Python.',
      'Validate A/B experiment data integrity.',
    ],
    eligibility: 'Undergraduate or postgraduate students with SQL, Excel, and Python skills.',
    skills: ['SQL', 'Python', 'Power BI', 'Excel', 'Data Visualization'],
    stipend: '₹18,000 / month',
    stipendMin: 18000,
    deadline: new Date('2027-02-10T23:59:59.000Z'),
    applyUrl: 'https://example.com/demo-apply/internshala/data-analytics-intern',
    sourceName: 'Internshala',
    sourceWebsite: 'https://internshala.com/internships/internship-in-mumbai/',
    externalJobUrl: 'https://example.com/demo-listing/internshala/data-analytics-intern',
    isDemo: true,
    isActive: true,
  },
  {
    title: 'UI/UX Design Intern (Demo)',
    company: 'Verve Studio Labs (Demo)',
    companyLogo: 'https://example.com/logos/verve.png',
    location: 'Mumbai',
    jobType: 'Internship',
    workMode: 'Remote',
    description:
      'Demonstration listing: Design accessible SaaS user flows, interactive Figma prototypes, and design system tokens.',
    responsibilities: [
      'Create wireframes and high-fidelity UI screens in Figma.',
      'Conduct structured usability walkthroughs with student testers.',
      'Collaborate with React engineers on responsive layouts.',
    ],
    eligibility: 'Design or engineering students with a portfolio of 2+ web/mobile case studies.',
    skills: ['Figma', 'Wireframing', 'Design Systems', 'Prototyping', 'CSS3'],
    stipend: '₹20,000 / month',
    stipendMin: 20000,
    deadline: new Date('2027-02-25T23:59:59.000Z'),
    applyUrl: 'https://example.com/demo-apply/myinternships/ui-ux-design-intern',
    sourceName: 'MyInternships',
    sourceWebsite: 'https://myinternships.in/',
    externalJobUrl: 'https://example.com/demo-listing/myinternships/ui-ux-design-intern',
    isDemo: true,
    isActive: true,
  },
  {
    title: 'Java Developer (Demo)',
    company: 'FinBridge Core Banking (Demo)',
    companyLogo: 'https://example.com/logos/finbridge.png',
    location: 'Hyderabad',
    jobType: 'Full-Time',
    workMode: 'Hybrid',
    description:
      'Demonstration listing: Graduate full-time Java Developer role building reliable Spring Boot payment microservices.',
    responsibilities: [
      'Develop Spring Boot APIs and background settlement workers.',
      'Optimize relational schemas and write JUnit integration tests.',
      'Participate in agile sprint planning and incident reviews.',
    ],
    eligibility: '2026/2027 B.Tech, M.Tech, or MCA graduates with Java and Spring Boot expertise.',
    skills: ['Java', 'Spring Boot', 'SQL', 'Microservices', 'Docker'],
    stipend: '₹9.5 LPA',
    stipendMin: 79000,
    deadline: new Date('2027-03-01T23:59:59.000Z'),
    applyUrl: 'https://example.com/demo-apply/prosple/java-developer',
    sourceName: 'Prosple',
    sourceWebsite: 'https://in.prosple.com/',
    externalJobUrl: 'https://example.com/demo-listing/prosple/java-developer',
    isDemo: true,
    isActive: true,
  },
  {
    title: 'Software Engineer (Graduate) (Demo)',
    company: 'CloudScale Systems (Demo)',
    companyLogo: 'https://example.com/logos/cloudscale.png',
    location: 'Bengaluru',
    jobType: 'Full-Time',
    workMode: 'Hybrid',
    description:
      'Demonstration listing: Entry-level Software Engineer working across React web consoles and Node.js platform services.',
    responsibilities: [
      'Ship full-stack features for cloud observability dashboards.',
      'Containerize services with Docker and automate CI pipelines.',
      'Improve reliability metrics and code quality.',
    ],
    eligibility: 'Final-year students or fresh graduates (0–1 year experience) in CS/IT.',
    skills: ['React', 'Node.js', 'TypeScript', 'Docker', 'AWS'],
    stipend: '₹12 LPA',
    stipendMin: 100000,
    deadline: new Date('2027-03-05T23:59:59.000Z'),
    applyUrl: 'https://example.com/demo-apply/prosple/software-engineer',
    sourceName: 'Prosple',
    sourceWebsite: 'https://in.prosple.com/',
    externalJobUrl: 'https://example.com/demo-listing/prosple/software-engineer',
    isDemo: true,
    isActive: true,
  },
  {
    title: 'Cybersecurity Intern (Demo)',
    company: 'ShieldNet Security (Demo)',
    companyLogo: 'https://example.com/logos/shieldnet.png',
    location: 'Mumbai',
    jobType: 'Internship',
    workMode: 'On-site',
    description:
      'Demonstration listing: Assist AppSec engineers with OWASP Top 10 assessments, log triage, and vulnerability remediation.',
    responsibilities: [
      'Execute web application security checklists and verify fixes.',
      'Write Python scripts to normalize scanner findings.',
      'Analyze network alerts and document security advisories.',
    ],
    eligibility: 'Students with strong Linux, networking, and web security fundamentals.',
    skills: ['Cybersecurity', 'Linux', 'Networking', 'Python', 'OWASP'],
    stipend: '₹28,000 / month',
    stipendMin: 28000,
    deadline: new Date('2027-02-22T23:59:59.000Z'),
    applyUrl: 'https://example.com/demo-apply/internshala/cybersecurity-intern',
    sourceName: 'Internshala',
    sourceWebsite: 'https://internshala.com/internships/internship-in-mumbai/',
    externalJobUrl: 'https://example.com/demo-listing/internshala/cybersecurity-intern',
    isDemo: true,
    isActive: true,
  },
  {
    title: 'Cloud Computing Intern (Demo)',
    company: 'InfraStack Cloud (Demo)',
    companyLogo: 'https://example.com/logos/infrastack.png',
    location: 'Hyderabad',
    jobType: 'Internship',
    workMode: 'Hybrid',
    description:
      'Demonstration listing: Provision cloud infrastructure with Terraform, manage Kubernetes sandboxes, and automate CI/CD.',
    responsibilities: [
      'Write reusable Terraform modules for staging environments.',
      'Build multi-stage Docker images and monitor cluster health.',
      'Document operational runbooks for engineering squads.',
    ],
    eligibility: 'Engineering students familiar with Linux CLI, Git, and AWS/GCP basics.',
    skills: ['AWS', 'Docker', 'Kubernetes', 'Linux', 'Terraform'],
    stipend: '₹32,000 / month',
    stipendMin: 32000,
    deadline: new Date('2027-02-28T23:59:59.000Z'),
    applyUrl: 'https://example.com/demo-apply/careerconnect/cloud-computing-intern',
    sourceName: 'CareerConnect',
    sourceWebsite: 'https://example.com/careerconnect-direct',
    externalJobUrl: 'https://example.com/demo-listing/careerconnect/cloud-computing-intern',
    isDemo: true,
    isActive: true,
  },
  {
    title: 'Android Development Intern (Demo)',
    company: 'AppForge Mobility (Demo)',
    companyLogo: 'https://example.com/logos/appforge.png',
    location: 'Delhi NCR',
    jobType: 'Internship',
    workMode: 'Hybrid',
    description:
      'Demonstration listing: Build smooth offline-resilient Android features in Kotlin and Jetpack Compose.',
    responsibilities: [
      'Implement Material 3 screens using Jetpack Compose.',
      'Integrate REST APIs using Retrofit and Kotlin Coroutines.',
      'Write unit tests for ViewModels and repositories.',
    ],
    eligibility: 'Students who have built at least one Android app in Kotlin or Java.',
    skills: ['Kotlin', 'Android', 'Jetpack Compose', 'REST APIs', 'Git'],
    stipend: '₹24,000 / month',
    stipendMin: 24000,
    deadline: new Date('2027-02-24T23:59:59.000Z'),
    applyUrl: 'https://example.com/demo-apply/myinternships/android-development-intern',
    sourceName: 'MyInternships',
    sourceWebsite: 'https://myinternships.in/',
    externalJobUrl: 'https://example.com/demo-listing/myinternships/android-development-intern',
    isDemo: true,
    isActive: true,
  },
  {
    title: 'Data Science Intern (Demo)',
    company: 'QuantWave Labs (Demo)',
    companyLogo: 'https://example.com/logos/quantwave.png',
    location: 'Pune',
    jobType: 'Internship',
    workMode: 'Hybrid',
    description:
      'Demonstration listing: Train forecasting models on tabular time-series datasets and benchmark evaluation metrics.',
    responsibilities: [
      'Clean and engineer features using Pandas and NumPy.',
      'Train and evaluate Scikit-Learn models.',
      'Prepare reproducible model performance reports.',
    ],
    eligibility: 'B.Tech/M.Tech/M.Sc. students with statistics, Python, and ML coursework.',
    skills: ['Python', 'Machine Learning', 'Pandas', 'Scikit-Learn', 'SQL'],
    stipend: '₹35,000 / month',
    stipendMin: 35000,
    deadline: new Date('2027-03-02T23:59:59.000Z'),
    applyUrl: 'https://example.com/demo-apply/prosple/data-science-intern',
    sourceName: 'Prosple',
    sourceWebsite: 'https://in.prosple.com/',
    externalJobUrl: 'https://example.com/demo-listing/prosple/data-science-intern',
    isDemo: true,
    isActive: true,
  },
  {
    title: 'Full Stack Development Intern (Demo)',
    company: 'CampusBridge Tech (Demo)',
    companyLogo: 'https://example.com/logos/campusbridge.png',
    location: 'Remote',
    jobType: 'Internship',
    workMode: 'Remote',
    description:
      'Demonstration listing: Own end-to-end product slices across React, Node.js, Express, and MongoDB Atlas.',
    responsibilities: [
      'Build interactive React interfaces connected to Express APIs.',
      'Design Mongoose schemas and REST validation layers.',
      'Participate in asynchronous pull-request reviews.',
    ],
    eligibility: 'Students proficient in MERN stack fundamentals with GitHub project links.',
    skills: ['React', 'Node.js', 'Express', 'MongoDB', 'CSS3'],
    stipend: '₹26,000 / month',
    stipendMin: 26000,
    deadline: new Date('2027-02-27T23:59:59.000Z'),
    applyUrl: 'https://example.com/demo-apply/careerconnect/full-stack-development-intern',
    sourceName: 'CareerConnect',
    sourceWebsite: 'https://example.com/careerconnect-direct',
    externalJobUrl: 'https://example.com/demo-listing/careerconnect/full-stack-development-intern',
    isDemo: true,
    isActive: true,
  },
];

async function seedJobs() {
  try {
    await connectDB();
    let inserted = 0;
    let skipped = 0;

    for (const jobData of SAMPLE_JOBS) {
      const exists = await Job.findOne({
        title: jobData.title,
        company: jobData.company,
        sourceName: jobData.sourceName,
      });

      if (!exists) {
        await Job.create(jobData);
        inserted += 1;
      } else {
        skipped += 1;
      }
    }

    console.log(`Seed complete: ${inserted} jobs inserted, ${skipped} already existed.`);
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  seedJobs();
}

module.exports = { SAMPLE_JOBS, seedJobs };
