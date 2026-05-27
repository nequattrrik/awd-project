export type DemoProgramme = {
  title: string;
  description: string;
  level: "Undergraduate" | "Postgraduate";
  imageUrl: string;
  leaders: string[];
  modules: {
    title: string;
    description: string;
    year: 1 | 2 | 3 | 4;
    leader: string;
  }[];
};

export const DEMO_PROGRAMMES: DemoProgramme[] = [
  {
    title: "BSc Computer Science",
    description:
      "Study software development, algorithms, databases and modern computing systems.",
    level: "Undergraduate",
    imageUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3",
    leaders: ["Dr Alice Johnson", "Prof Michael Reed"],
    modules: [
      {
        title: "Programming Fundamentals",
        description:
          "Build core problem-solving and coding skills using modern programming practices.",
        year: 1,
        leader: "Dr Alice Johnson",
      },
      {
        title: "Database Systems",
        description:
          "Design relational databases and write robust SQL queries for real applications.",
        year: 2,
        leader: "Dr Samuel Clark",
      },
      {
        title: "Software Engineering Project",
        description:
          "Deliver a team-based software project using agile methods and code reviews.",
        year: 3,
        leader: "Prof Michael Reed",
      },
    ],
  },
  {
    title: "MSc Cyber Security",
    description:
      "Explore ethical hacking, digital forensics, network security and risk management.",
    level: "Postgraduate",
    imageUrl: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b",
    leaders: ["Dr Priya Nair"],
    modules: [
      {
        title: "Ethical Hacking",
        description:
          "Practice penetration testing workflows and responsible vulnerability reporting.",
        year: 1,
        leader: "Dr Priya Nair",
      },
      {
        title: "Digital Forensics",
        description:
          "Investigate incidents and preserve evidence using industry-standard forensic methods.",
        year: 1,
        leader: "Dr Elena Morris",
      },
      {
        title: "Applied Network Defence",
        description:
          "Design layered defences and harden enterprise infrastructure against attacks.",
        year: 1,
        leader: "Dr Martin Lewis",
      },
    ],
  },
  {
    title: "BSc Data Analytics",
    description:
      "Learn statistics, machine learning, data visualisation and how to turn raw data into business insight.",
    level: "Undergraduate",
    imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71",
    leaders: ["Dr Hannah Ortiz", "Dr James Patel"],
    modules: [
      {
        title: "Statistics for Data Science",
        description:
          "Apply probability, inference and regression to real-world datasets.",
        year: 1,
        leader: "Dr Hannah Ortiz",
      },
      {
        title: "Data Visualisation",
        description:
          "Design dashboards and charts that communicate findings clearly to stakeholders.",
        year: 2,
        leader: "Dr James Patel",
      },
      {
        title: "Machine Learning Applications",
        description:
          "Build predictive models with Python and evaluate them using industry metrics.",
        year: 3,
        leader: "Dr Hannah Ortiz",
      },
    ],
  },
  {
    title: "MSc Finance",
    description:
      "Develop expertise in corporate finance, investment analysis, risk modelling and financial markets.",
    level: "Postgraduate",
    imageUrl: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3",
    leaders: ["Prof Elena Vasquez"],
    modules: [
      {
        title: "Corporate Finance",
        description:
          "Analyse capital structure, valuation methods and long-term financial planning.",
        year: 1,
        leader: "Prof Elena Vasquez",
      },
      {
        title: "Investment Analysis",
        description:
          "Evaluate equities, bonds and portfolios using modern asset-pricing frameworks.",
        year: 1,
        leader: "Dr Omar Hassan",
      },
      {
        title: "Financial Risk Management",
        description:
          "Measure market and credit risk and design hedging strategies for institutions.",
        year: 1,
        leader: "Dr Lin Zhang",
      },
    ],
  },
  {
    title: "BA Graphic Design",
    description:
      "Master typography, branding, UX fundamentals and creative tools for digital and print media.",
    level: "Undergraduate",
    imageUrl: "https://images.unsplash.com/photo-1561070791-2526d30994b5",
    leaders: ["Prof Sophie Laurent", "Ms Carla Mendes"],
    modules: [
      {
        title: "Visual Communication",
        description:
          "Explore layout, colour theory and composition across print and screen formats.",
        year: 1,
        leader: "Prof Sophie Laurent",
      },
      {
        title: "Brand Identity Design",
        description:
          "Create logos, style guides and campaign assets for real client briefs.",
        year: 2,
        leader: "Ms Carla Mendes",
      },
      {
        title: "UX Design Studio",
        description:
          "Prototype user journeys, wireframes and interfaces with accessibility in mind.",
        year: 3,
        leader: "Prof Sophie Laurent",
      },
    ],
  },
  {
    title: "MSc Artificial Intelligence",
    description:
      "Study deep learning, NLP, computer vision and responsible AI deployment in industry settings.",
    level: "Postgraduate",
    imageUrl: "https://images.unsplash.com/photo-1677442136019-21780ecad995",
    leaders: ["Dr Neil Kapoor"],
    modules: [
      {
        title: "Deep Learning",
        description:
          "Train neural networks for classification, generation and time-series forecasting tasks.",
        year: 1,
        leader: "Dr Neil Kapoor",
      },
      {
        title: "Natural Language Processing",
        description:
          "Build chatbots, summarisers and sentiment models using modern transformer techniques.",
        year: 1,
        leader: "Dr Aisha Rahman",
      },
      {
        title: "AI Ethics & Governance",
        description:
          "Assess bias, transparency and compliance when deploying AI systems at scale.",
        year: 1,
        leader: "Dr Neil Kapoor",
      },
    ],
  },
];
