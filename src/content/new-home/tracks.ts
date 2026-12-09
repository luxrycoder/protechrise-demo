// The 13 tracks with their 12-week modules.
// Snapshot from protechrise.com's public API and content; src/lib/new-home/data.ts refreshes the live parts at request time.
import type { Track } from "./types";

export const TRACKS: Track[] = [
  {
    "slug": "frontend",
    "name": "Frontend Development",
    "category": "Engineering",
    "blurb": "Build modern, responsive websites and web interfaces from scratch.",
    "color": "#2563EB",
    "applied": 804,
    "modules": [
      {
        "title": "Internet, HTML and CSS",
        "weeks": "Weeks 1-2",
        "summary": "How the web works, then building and styling pages.",
        "topics": [
          "How the internet, HTTP, domains, DNS and hosting work",
          "How browsers load a page",
          "Semantic HTML, forms and links",
          "CSS: selectors, the box model, flexbox, grid, responsive layout",
          "A CSS framework (Tailwind)"
        ]
      },
      {
        "title": "JavaScript",
        "weeks": "Weeks 3-5",
        "summary": "The language that makes pages interactive.",
        "topics": [
          "Variables, types, control flow and functions",
          "Arrays, objects and modern syntax",
          "The DOM and events",
          "Asynchronous code: promises and async/await",
          "Fetching data from an API",
          "Introduction to TypeScript"
        ]
      },
      {
        "title": "Git and package managers",
        "weeks": "Week 6",
        "summary": "Saving, sharing and organising your code.",
        "topics": [
          "Git basics: commits, branches, merging",
          "GitHub and pull requests",
          "Package managers and a build tool (Vite)"
        ]
      },
      {
        "title": "A framework: React",
        "weeks": "Weeks 7-9",
        "summary": "Building interfaces from components.",
        "topics": [
          "Components, props and state",
          "Hooks and handling events",
          "Lists, forms and routing",
          "Calling APIs from components"
        ]
      },
      {
        "title": "Web APIs and basic testing",
        "weeks": "Week 10",
        "summary": "Working with browser features and checking your code.",
        "topics": [
          "Browser storage and other web APIs",
          "Unit tests with Vitest",
          "Linting and formatting"
        ]
      },
      {
        "title": "Accessibility and performance",
        "weeks": "Week 11",
        "summary": "Making sites usable by everyone, and fast.",
        "topics": [
          "Accessible HTML and keyboard use",
          "Screen-reader basics",
          "Measuring speed with browser DevTools and Lighthouse",
          "Common web security risks (OWASP)"
        ]
      },
      {
        "title": "Deploy a portfolio project",
        "weeks": "Week 12",
        "summary": "Ship something real.",
        "topics": [
          "Planning and building a portfolio site",
          "Deploying it online",
          "Presenting your work"
        ]
      }
    ]
  },
  {
    "slug": "backend",
    "name": "Backend Development",
    "category": "Engineering",
    "blurb": "Build scalable APIs and server-side applications with industry-standard tools.",
    "color": "#7C3AED",
    "applied": 634,
    "modules": [
      {
        "title": "JavaScript, Node.js and Git",
        "weeks": "Weeks 1-2",
        "summary": "The language and tools for server code.",
        "topics": [
          "JavaScript refresher and Node.js basics",
          "Modules, the file system and environment variables",
          "Git and GitHub basics"
        ]
      },
      {
        "title": "SQL and relational databases",
        "weeks": "Weeks 3-4",
        "summary": "Storing and querying data.",
        "topics": [
          "Tables, keys and relationships",
          "SQL queries, joins and aggregates",
          "Transactions and indexes",
          "PostgreSQL in practice"
        ]
      },
      {
        "title": "Express and building APIs",
        "weeks": "Weeks 5-6",
        "summary": "Serving data over HTTP.",
        "topics": [
          "HTTP, status codes and REST design",
          "Routes, middleware and error handling",
          "Validating input",
          "Documenting an API (OpenAPI)"
        ]
      },
      {
        "title": "Authentication and basic security",
        "weeks": "Week 7",
        "summary": "Keeping users and data safe.",
        "topics": [
          "Passwords, hashing and sessions",
          "Tokens (JWT) and authorization",
          "Common web attacks and how to prevent them"
        ]
      },
      {
        "title": "Testing",
        "weeks": "Week 8",
        "summary": "Proving your code works.",
        "topics": [
          "Unit tests",
          "Integration tests of API routes"
        ]
      },
      {
        "title": "Caching and basic CI/CD",
        "weeks": "Week 9",
        "summary": "Faster responses and automated delivery.",
        "topics": [
          "Caching basics",
          "Automated tests and builds on every push"
        ]
      },
      {
        "title": "Deployed API project",
        "weeks": "Weeks 10-12",
        "summary": "Build and ship an API.",
        "topics": [
          "Designing the project",
          "Building with a database and authentication",
          "Deploying and demonstrating it"
        ]
      }
    ]
  },
  {
    "slug": "cloud",
    "name": "Cloud Computing",
    "category": "Engineering",
    "blurb": "Deploy and manage cloud infrastructure with AWS, Azure, and GCP fundamentals.",
    "color": "#D97706",
    "applied": 486,
    "modules": [
      {
        "title": "Cloud concepts, with AWS and Google Cloud equivalents",
        "weeks": "Weeks 1-2",
        "summary": "What the cloud is and why teams use it.",
        "topics": [
          "Public, private and hybrid cloud",
          "Shared responsibility model",
          "IaaS, PaaS, SaaS and serverless",
          "Benefits: scalability, availability, reliability, security",
          "Consumption-based pricing",
          "Azure, AWS and Google Cloud terms side by side"
        ]
      },
      {
        "title": "Identity and access",
        "weeks": "Weeks 3-4",
        "summary": "Who can do what.",
        "topics": [
          "Directory services (Microsoft Entra ID)",
          "Single sign-on and multifactor authentication",
          "Role-based access control",
          "Zero Trust and defence in depth"
        ]
      },
      {
        "title": "Compute, networking and storage",
        "weeks": "Weeks 5-6",
        "summary": "Core building blocks.",
        "topics": [
          "Regions, availability zones, resource groups and subscriptions",
          "Virtual machines, containers and functions",
          "Virtual networks, subnets, DNS and VPN",
          "Storage services, tiers and redundancy"
        ]
      },
      {
        "title": "Databases",
        "weeks": "Week 7",
        "summary": "Managed data services.",
        "topics": [
          "Relational and non-relational options",
          "Choosing a managed database",
          "Backups and moving data to the cloud"
        ]
      },
      {
        "title": "Serverless",
        "weeks": "Week 8",
        "summary": "Running code without managing servers.",
        "topics": [
          "Functions and event-driven design",
          "When serverless fits and when it does not"
        ]
      },
      {
        "title": "Monitoring and governance",
        "weeks": "Week 9",
        "summary": "Keeping cost, rules and health under control.",
        "topics": [
          "Cost factors, the pricing calculator and tags",
          "Azure Policy and resource locks",
          "Azure Monitor, Service Health and Advisor",
          "Portal, Cloud Shell, CLI and infrastructure as code"
        ]
      },
      {
        "title": "Deployed cloud project",
        "weeks": "Weeks 10-12",
        "summary": "Build and run something in the cloud.",
        "topics": [
          "Designing the architecture",
          "Deploying and securing it",
          "Reviewing cost and monitoring",
          "Optional: prepare for the AZ-900 exam"
        ]
      }
    ]
  },
  {
    "slug": "mobile",
    "name": "Mobile Development",
    "category": "Engineering",
    "blurb": "Build iOS and Android apps with React Native and Flutter.",
    "color": "#7C3AED",
    "applied": 379,
    "modules": [
      {
        "title": "Dart basics and your development environment",
        "weeks": "Weeks 1-2",
        "summary": "The language and tools.",
        "topics": [
          "Setting up Flutter and an emulator",
          "Variables, types, control flow and functions",
          "Object-oriented Dart, async/await"
        ]
      },
      {
        "title": "Flutter widgets and layouts",
        "weeks": "Weeks 3-4",
        "summary": "Building screens.",
        "topics": [
          "Stateless and stateful widgets",
          "Layout widgets, styling and responsive design",
          "Navigation between screens"
        ]
      },
      {
        "title": "Assets, Git and design principles",
        "weeks": "Week 5",
        "summary": "Organising a real app.",
        "topics": [
          "Images, fonts and other assets",
          "Git and GitHub",
          "Basic design principles and code structure"
        ]
      },
      {
        "title": "State management",
        "weeks": "Week 6",
        "summary": "Sharing data across the app.",
        "topics": [
          "Why state management matters",
          "Provider or Riverpod basics"
        ]
      },
      {
        "title": "Storing data on the device",
        "weeks": "Week 7",
        "summary": "Remembering things.",
        "topics": [
          "Shared preferences",
          "Local database (SQLite)",
          "Introduction to Firebase"
        ]
      },
      {
        "title": "Working with APIs",
        "weeks": "Week 8",
        "summary": "Online data.",
        "topics": [
          "HTTP requests",
          "Reading JSON into your own types",
          "Loading and error states"
        ]
      },
      {
        "title": "Testing and dev tools",
        "weeks": "Week 9",
        "summary": "Finding and fixing bugs.",
        "topics": [
          "Widget and integration tests",
          "Flutter Inspector and debugging"
        ]
      },
      {
        "title": "A published app",
        "weeks": "Weeks 10-12",
        "summary": "Ship it.",
        "topics": [
          "Planning and building the app",
          "Preparing a release build",
          "Publishing to an app store"
        ]
      }
    ]
  },
  {
    "slug": "data",
    "name": "Data Analytics",
    "category": "Data & AI",
    "blurb": "Analyze data and make smart, data-driven decisions using real-world tools and datasets.",
    "color": "#059669",
    "applied": 3289,
    "modules": [
      {
        "title": "Excel and data basics",
        "weeks": "Weeks 1-2",
        "summary": "What data work is, and spreadsheets.",
        "topics": [
          "What data analytics is and its four types",
          "Key data concepts",
          "Excel formulas, tables and pivot tables"
        ]
      },
      {
        "title": "SQL",
        "weeks": "Weeks 3-4",
        "summary": "Asking databases questions.",
        "topics": [
          "SELECT, filters, sorting",
          "Joins and aggregates",
          "Subqueries"
        ]
      },
      {
        "title": "Python and data libraries",
        "weeks": "Weeks 5-6",
        "summary": "Working with data in code.",
        "topics": [
          "Python basics",
          "pandas and NumPy",
          "Reading CSV files and calling APIs"
        ]
      },
      {
        "title": "Cleaning data",
        "weeks": "Week 7",
        "summary": "Making data trustworthy.",
        "topics": [
          "Duplicates and missing values",
          "Outliers",
          "Transforming and combining data"
        ]
      },
      {
        "title": "Descriptive and statistical analysis",
        "weeks": "Week 8",
        "summary": "Finding what the data says.",
        "topics": [
          "Averages, spread and distributions",
          "Correlation and regression basics",
          "Hypothesis testing"
        ]
      },
      {
        "title": "Visualisation with Power BI",
        "weeks": "Weeks 9-10",
        "summary": "Showing results.",
        "topics": [
          "Choosing the right chart",
          "Building reports and dashboards",
          "Telling a story with data"
        ]
      },
      {
        "title": "An analysis project",
        "weeks": "Weeks 11-12",
        "summary": "A full analysis.",
        "topics": [
          "Framing the question",
          "Cleaning, analysing and visualising",
          "Presenting findings"
        ]
      }
    ]
  },
  {
    "slug": "ai-prompt",
    "name": "AI Prompt Engineering",
    "category": "Data & AI",
    "blurb": "Master AI prompt optimization, LLM applications, and AI-powered workflows.",
    "color": "#059669",
    "applied": 651,
    "modules": [
      {
        "title": "How language models work",
        "weeks": "Weeks 1-2",
        "summary": "What you are prompting.",
        "topics": [
          "What an LLM is and how it generates text",
          "Tokens and context",
          "Strengths and limits, including wrong answers"
        ]
      },
      {
        "title": "Prompting techniques",
        "weeks": "Weeks 3-4",
        "summary": "Getting better answers.",
        "topics": [
          "Clear instructions and examples",
          "Few-shot prompting",
          "Chain of thought",
          "Roles and context"
        ]
      },
      {
        "title": "Output control and structured outputs",
        "weeks": "Week 5",
        "summary": "Predictable results.",
        "topics": [
          "Controlling format and length",
          "JSON and other structured outputs"
        ]
      },
      {
        "title": "Tuning parameters",
        "weeks": "Week 6",
        "summary": "Settings that change behaviour.",
        "topics": [
          "Temperature and sampling",
          "Repetition penalties"
        ]
      },
      {
        "title": "Testing prompts automatically",
        "weeks": "Week 7",
        "summary": "Measuring quality.",
        "topics": [
          "Test sets for prompts",
          "Comparing prompt versions",
          "Automatic prompt improvement"
        ]
      },
      {
        "title": "Safety and red teaming",
        "weeks": "Week 8",
        "summary": "Where prompts fail.",
        "topics": [
          "Prompt injection and jailbreaks",
          "Testing a system for weaknesses"
        ]
      },
      {
        "title": "A prompt-based project",
        "weeks": "Weeks 9-12",
        "summary": "Build with prompts.",
        "topics": [
          "Choosing a real task",
          "Designing, testing and improving prompts",
          "Presenting the result"
        ]
      }
    ]
  },
  {
    "slug": "ai-auto",
    "name": "AI Automation",
    "category": "Data & AI",
    "blurb": "Build n8n workflows, AI integrations, and automation systems for real-world problems.",
    "color": "#059669",
    "applied": 2239,
    "modules": [
      {
        "title": "APIs, Git and the terminal",
        "weeks": "Weeks 1-2",
        "summary": "The developer basics.",
        "topics": [
          "Command line basics",
          "Git and GitHub",
          "REST APIs and calling them from code"
        ]
      },
      {
        "title": "LLM basics and embeddings",
        "weeks": "Weeks 3-4",
        "summary": "How models work with text.",
        "topics": [
          "Transformers and LLMs in plain terms",
          "Reasoning vs standard models, open vs closed models",
          "Embeddings and vector search",
          "Model pricing"
        ]
      },
      {
        "title": "Retrieval-augmented generation (RAG)",
        "weeks": "Weeks 5-6",
        "summary": "Giving models your data.",
        "topics": [
          "What RAG is",
          "Chunking, embedding and searching documents",
          "Building a RAG assistant"
        ]
      },
      {
        "title": "Tools and the agent loop",
        "weeks": "Weeks 7-8",
        "summary": "Letting models act.",
        "topics": [
          "Tool definitions and function calling",
          "The agent loop",
          "Patterns: ReAct, planner-executor"
        ]
      },
      {
        "title": "Agent memory",
        "weeks": "Week 9",
        "summary": "Remembering across steps.",
        "topics": [
          "Short-term and long-term memory",
          "Episodic vs semantic memory"
        ]
      },
      {
        "title": "Model Context Protocol (MCP)",
        "weeks": "Week 10",
        "summary": "A standard way to connect tools.",
        "topics": [
          "What MCP is",
          "Using and creating an MCP server"
        ]
      },
      {
        "title": "Safety and guardrails",
        "weeks": "Week 11",
        "summary": "Keeping agents in bounds.",
        "topics": [
          "Prompt injection",
          "Limiting what tools can do",
          "Privacy and removing personal data",
          "Bias checks and red-team testing"
        ]
      },
      {
        "title": "An automation project",
        "weeks": "Week 12",
        "summary": "Build an agent that does a real job.",
        "topics": []
      }
    ]
  },
  {
    "slug": "product",
    "name": "Product Management",
    "category": "Business & Ops",
    "blurb": "Lead product strategy and roadmaps. Master user research, Agile, and go-to-market.",
    "color": "#059669",
    "applied": 458,
    "modules": [
      {
        "title": "Market and user research",
        "weeks": "Weeks 1-2",
        "summary": "Finding real problems.",
        "topics": [
          "Identifying a product opportunity",
          "Market analysis",
          "User interviews and research methods"
        ]
      },
      {
        "title": "Positioning and value proposition",
        "weeks": "Weeks 3-4",
        "summary": "Saying why it matters.",
        "topics": [
          "Vision and mission",
          "Value vs features",
          "Positioning and value proposition"
        ]
      },
      {
        "title": "Requirements, roadmap and backlog",
        "weeks": "Weeks 5-6",
        "summary": "Planning what to build.",
        "topics": [
          "Defining goals",
          "Writing product requirements",
          "Roadmaps and prioritising a backlog",
          "Release strategies"
        ]
      },
      {
        "title": "Agile and working with engineers",
        "weeks": "Week 7",
        "summary": "Delivering with a team.",
        "topics": [
          "Agile methods and ceremonies",
          "Working with engineering and design"
        ]
      },
      {
        "title": "Product metrics",
        "weeks": "Week 8",
        "summary": "Knowing if it works.",
        "topics": [
          "Key product metrics",
          "Data-driven decisions and feedback loops"
        ]
      },
      {
        "title": "Managing stakeholders",
        "weeks": "Week 9",
        "summary": "Aligning people.",
        "topics": [
          "Communication",
          "Managing expectations and conflict",
          "Identifying and monitoring risks"
        ]
      },
      {
        "title": "A product case study",
        "weeks": "Weeks 10-12",
        "summary": "Plan a product end to end.",
        "topics": [
          "Research, positioning and roadmap",
          "Metrics and go-to-market",
          "Presenting your case"
        ]
      }
    ]
  },
  {
    "slug": "project",
    "name": "Project Management",
    "category": "Business & Ops",
    "blurb": "Deliver projects on time and on budget. Master Scrum, Kanban, and risk management.",
    "color": "#2563EB",
    "applied": 716,
    "modules": [
      {
        "title": "Foundations and project initiation",
        "weeks": "Weeks 1-2",
        "summary": "What projects are, and starting one well.",
        "topics": [
          "Projects vs ongoing operations; the project lifecycle",
          "The project manager's role and methodologies",
          "Project charter and SMART goals",
          "Stakeholder identification and expectations",
          "Governance and the kickoff meeting"
        ]
      },
      {
        "title": "Scope and schedule",
        "weeks": "Weeks 3-4",
        "summary": "Breaking work down and sequencing it.",
        "topics": [
          "Work breakdown structure",
          "Task dependencies and sequencing",
          "Critical path, milestones and Gantt charts"
        ]
      },
      {
        "title": "Resources, cost and procurement",
        "weeks": "Weeks 5-6",
        "summary": "Money and people.",
        "topics": [
          "Cost estimation and budgeting",
          "Resource levelling",
          "Earned value tracking",
          "Vendors and contracts"
        ]
      },
      {
        "title": "Risk",
        "weeks": "Week 7",
        "summary": "Planning for what could go wrong.",
        "topics": [
          "Qualitative and quantitative risk assessment",
          "Mitigation and contingency plans",
          "The risk register"
        ]
      },
      {
        "title": "Execution and quality",
        "weeks": "Week 8",
        "summary": "Running the work.",
        "topics": [
          "Quality metrics",
          "Change control and scope creep",
          "Status reports and team communication",
          "Resolving blockers and conflict"
        ]
      },
      {
        "title": "Agile delivery and closeout",
        "weeks": "Weeks 9-10",
        "summary": "Iterative delivery and finishing well.",
        "topics": [
          "Scrum roles, events and Kanban",
          "Sprint backlog and estimation",
          "Acceptance, handover and sign-off",
          "Retrospectives and lessons learned"
        ]
      },
      {
        "title": "Capstone project",
        "weeks": "Weeks 11-12",
        "summary": "Run a full project from charter to closeout.",
        "topics": []
      }
    ]
  },
  {
    "slug": "virtual",
    "name": "Virtual Assistant",
    "category": "Business & Ops",
    "blurb": "Build automation skills for admin, scheduling, and workflow optimization.",
    "color": "#D97706",
    "applied": 1343,
    "modules": [
      {
        "title": "The VA role and a professional workspace",
        "weeks": "Weeks 1-2",
        "summary": "Setting up as a remote assistant.",
        "topics": [
          "What virtual assistants do",
          "A secure remote workspace",
          "Writing standard operating procedures"
        ]
      },
      {
        "title": "Inbox, calendar and communication",
        "weeks": "Weeks 3-4",
        "summary": "The core admin work.",
        "topics": [
          "Inbox management and email triage",
          "Professional business writing",
          "Calendars across time zones"
        ]
      },
      {
        "title": "Travel and event coordination",
        "weeks": "Week 5",
        "summary": "Planning for clients.",
        "topics": [
          "Researching flights and lodging",
          "Itineraries and handling disruptions",
          "Meeting logistics, event budgets and expenses"
        ]
      },
      {
        "title": "Documents and digital organisation",
        "weeks": "Weeks 6-7",
        "summary": "Keeping client work tidy.",
        "topics": [
          "Google Workspace shared drives",
          "Notion workspaces",
          "File naming and version control",
          "Spreadsheet data entry and cleaning",
          "Presentations in Canva"
        ]
      },
      {
        "title": "Task and project tracking",
        "weeks": "Weeks 8-9",
        "summary": "Keeping work moving.",
        "topics": [
          "Asana and Trello boards",
          "Prioritising competing requests",
          "Progress reports and meeting minutes"
        ]
      },
      {
        "title": "Finding and onboarding clients",
        "weeks": "Weeks 10-11",
        "summary": "Running the business.",
        "topics": [
          "Choosing a niche",
          "Pricing: hourly and retainer",
          "Service agreements",
          "Discovery calls and pitching",
          "Client onboarding, invoicing and payments"
        ]
      },
      {
        "title": "Mock client project",
        "weeks": "Week 12",
        "summary": "Serve a practice client end to end.",
        "topics": []
      }
    ]
  },
  {
    "slug": "marketing",
    "name": "Digital Marketing",
    "category": "Business & Ops",
    "blurb": "Run SEO, paid ads, and social campaigns that turn attention into real business growth.",
    "color": "#D97706",
    "applied": 1028,
    "modules": [
      {
        "title": "Marketing strategy foundations",
        "weeks": "Week 1",
        "summary": "Starting from the customer.",
        "topics": [
          "The digital customer journey",
          "Buyer personas and audience research",
          "Value propositions",
          "Competitor analysis",
          "Channel choice and budget"
        ]
      },
      {
        "title": "Search engine optimisation",
        "weeks": "Weeks 2-3",
        "summary": "Earning search traffic.",
        "topics": [
          "Keyword research",
          "On-page optimisation",
          "Search intent and content structure",
          "Backlinks and authority",
          "Auditing with Google Search Console"
        ]
      },
      {
        "title": "Content and social media",
        "weeks": "Weeks 4-5",
        "summary": "Building an audience.",
        "topics": [
          "Content pillars and calendars",
          "Platform formats and short video",
          "Community engagement",
          "Repurposing content"
        ]
      },
      {
        "title": "Paid search and display ads",
        "weeks": "Week 6",
        "summary": "Google Ads.",
        "topics": [
          "Account and campaign structure",
          "Ad copy",
          "Bidding and return on ad spend",
          "Display targeting and retargeting"
        ]
      },
      {
        "title": "Paid social ads",
        "weeks": "Week 7",
        "summary": "Meta Ads.",
        "topics": [
          "Campaign objectives",
          "Custom and lookalike audiences",
          "Testing creatives",
          "Scaling budgets and ad policy basics"
        ]
      },
      {
        "title": "Email marketing and automation",
        "weeks": "Weeks 8-9",
        "summary": "Keeping customers.",
        "topics": [
          "Building lists with opt-in",
          "Deliverability and list hygiene",
          "Welcome and abandoned-cart flows",
          "Metrics and split tests",
          "E-commerce store basics"
        ]
      },
      {
        "title": "Analytics and conversion",
        "weeks": "Weeks 10-11",
        "summary": "Measuring results.",
        "topics": [
          "Conversion tracking with Google Tag Manager",
          "Google Analytics 4",
          "Attribution models",
          "Landing page optimisation",
          "Reporting dashboards"
        ]
      },
      {
        "title": "A campaign project",
        "weeks": "Week 12",
        "summary": "Plan and present a full campaign.",
        "topics": []
      }
    ]
  },
  {
    "slug": "cyber",
    "name": "Cybersecurity",
    "category": "Security",
    "blurb": "Protect systems and networks. Learn threat detection, ethical hacking, and security ops.",
    "color": "#DC2626",
    "applied": 2671,
    "modules": [
      {
        "title": "IT basics",
        "weeks": "Weeks 1-2",
        "summary": "How computers and devices work.",
        "topics": [
          "Hardware components and connection types",
          "Troubleshooting basics",
          "Office suites and cloud productivity tools",
          "Virtual machines and a safe lab setup"
        ]
      },
      {
        "title": "Linux and operating systems",
        "weeks": "Weeks 3-4",
        "summary": "Working at the command line.",
        "topics": [
          "Linux, Windows and macOS compared",
          "The command line, files and permissions",
          "Installing and updating software",
          "Common commands"
        ]
      },
      {
        "title": "Networking",
        "weeks": "Weeks 5-6",
        "summary": "How data moves.",
        "topics": [
          "The OSI model and common protocols",
          "IP addresses, subnets, DNS and DHCP",
          "Ports, routers, switches and VLANs",
          "Tools: ping, traceroute, nmap, Wireshark"
        ]
      },
      {
        "title": "Security concepts",
        "weeks": "Weeks 7-8",
        "summary": "The ideas behind defence.",
        "topics": [
          "The CIA triad, risk, and defence in depth",
          "Authentication, MFA and Zero Trust",
          "Hashing, keys and certificates",
          "Compliance basics and security teams (red, blue, purple)"
        ]
      },
      {
        "title": "Attacks and defences",
        "weeks": "Weeks 9-10",
        "summary": "Threats and how to stop them.",
        "topics": [
          "Phishing and social engineering",
          "Malware and web attacks (OWASP Top 10)",
          "Firewalls, IDS/IPS, antivirus, EDR and hardening",
          "Logs, SIEM and basic incident response"
        ]
      },
      {
        "title": "Cloud security basics",
        "weeks": "Week 11",
        "summary": "Securing cloud workloads.",
        "topics": [
          "Shared responsibility",
          "Identity and access in the cloud"
        ]
      },
      {
        "title": "Hands-on security project",
        "weeks": "Week 12",
        "summary": "Practice in a lab.",
        "topics": [
          "A guided exercise on a safe practice platform",
          "Writing up findings"
        ]
      }
    ]
  },
  {
    "slug": "design",
    "name": "Product Design",
    "category": "Design",
    "blurb": "Design user experiences and interfaces people actually want to use — research, wireframes, and high-fidelity UI.",
    "color": "#7C3AED",
    "applied": 829,
    "modules": [
      {
        "title": "Understanding users and the product",
        "weeks": "Weeks 1-2",
        "summary": "Starting from people.",
        "topics": [
          "Product design vs UX vs UI",
          "Setting goals, vision and success measures",
          "User research methods",
          "Personas, empathy maps and problem statements"
        ]
      },
      {
        "title": "Flows and structure",
        "weeks": "Weeks 3-4",
        "summary": "Organising the experience.",
        "topics": [
          "Site maps and information architecture",
          "User flows and task flows",
          "Sketching and brainstorming"
        ]
      },
      {
        "title": "Wireframes and prototyping in Figma",
        "weeks": "Weeks 5-6",
        "summary": "Making ideas testable.",
        "topics": [
          "Wireframes",
          "Interactive prototypes",
          "Components in Figma"
        ]
      },
      {
        "title": "UI design basics",
        "weeks": "Week 7",
        "summary": "Making it look right.",
        "topics": [
          "Colour, type, layout and grid",
          "Visual hierarchy and icons",
          "Interface states and UI patterns"
        ]
      },
      {
        "title": "Usability testing",
        "weeks": "Week 8",
        "summary": "Checking with real people.",
        "topics": [
          "Running usability tests",
          "Accessibility testing",
          "Design critiques"
        ]
      },
      {
        "title": "Best practices and handoff",
        "weeks": "Week 9",
        "summary": "Working with developers.",
        "topics": [
          "Inclusive and ethical design",
          "UX writing and microcopy",
          "Specs, edge cases and handoff"
        ]
      },
      {
        "title": "Portfolio case study",
        "weeks": "Weeks 10-12",
        "summary": "Show your process.",
        "topics": [
          "Choose a product problem",
          "Research, design, test",
          "Presenting a portfolio case study"
        ]
      }
    ]
  }
];
