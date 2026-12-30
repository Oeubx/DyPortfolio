export interface PortfolioConfig {
  personal: {
    name: string;
    profileImage?: string;
    portfolioUrl?: string;
    titles: string[];
    bio: string;
    location: string;
    emailPersonal: string;
    emailProfessional: string;
    phonePrimary?: string;
    phoneSecondary?: string;
    socials: {
      linkedin?: string;
      github?: string;
      x?: string;
      facebook?: string;
      instagram?: string;
      tiktok?: string;
      discord?: string;
    };
  };
  project: {
    name: string;
    repositoryUrl: string;
    description: string;
  };
  navigation: {
    links: Array<{ name: string; href: string }>;
    footerDetailLinks: Array<{ name: string; href: string }>;
  };
  roles: {
    presets: Array<{
      id: string;
      label: string;
      description: string;
      defaultTags: string[];
    }>;
  };
}

const portfolioUrlFromEnv = (import.meta.env.VITE_PORTFOLIO_URL || "").trim();

export const portfolioConfig: PortfolioConfig = {
  personal: {
    name: "Your Full Name",
    profileImage: "",
    portfolioUrl: portfolioUrlFromEnv,
    titles: [
      "Fullstack Software Engineer",
      "System Architect",
      "Tech Innovator"
    ],
    bio: "Passionate developer focused on building scalable, dynamic web systems, intuitive interfaces, and high-reliability software architectures.",
    location: "Your City, Country",
    emailPersonal: "personal@example.com",
    emailProfessional: "professional@example.com",
    phonePrimary: "+00 000 000 0001",
    phoneSecondary: "+00 000 000 0002",
    socials: {
      linkedin: "https://linkedin.com",
      github: "https://github.com",
      x: "https://x.com",
      facebook: "https://facebook.com",
      instagram: "",
      tiktok: "",
      discord: ""
    }
  },
  project: {
    name: "Dynamic Portfolio",
    repositoryUrl: "https://github.com/your-username/DyPortfolio",
    description: "An open-source dynamic portfolio and single-page ATS resume builder. Filter experiences, projects, and skills by role preset or custom checklist and export a tailored PDF on the fly."
  },
  navigation: {
    links: [
      { name: "Home", href: "#home" },
      { name: "Projects", href: "#projects" },
      { name: "Experiences", href: "#experiences" }
    ],
    footerDetailLinks: [
      { name: "Certificates", href: "#certificates" },
      { name: "Languages", href: "#languages" },
      { name: "Skills", href: "#skills" },
      { name: "Others", href: "#others" }
    ]
  },
  roles: {
    presets: [
      {
        id: "basic",
        label: "Basic Default",
        description: "Complete baseline Resume including all active experiences, projects, skills, and credentials.",
        defaultTags: []
      },
      {
        id: "developer",
        label: "Software Developer",
        description: "Focuses on engineering, backend systems, APIs, and modern frontend frameworks.",
        defaultTags: ["developer", "frontend", "backend", "fullstack"]
      },
      {
        id: "systems",
        label: "Systems & Architecture",
        description: "Highlights database design, infrastructure, DevOps, and reliability.",
        defaultTags: ["systems", "database", "devops", "architecture"]
      },
      {
        id: "custom",
        label: "Custom Selection",
        description: "Fully customizable checklist allowing manual selection of individual items.",
        defaultTags: []
      }
    ]
  }
};
