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

const envValue = (key: string, fallback = ""): string => {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const raw = env?.[key];
  return typeof raw === "string" && raw.trim().length > 0 ? raw.trim() : fallback;
};

export const portfolioConfig: PortfolioConfig = {
  personal: {
    name: "Prince Amorsolo C. Remo",
    profileImage: "",
    portfolioUrl: envValue("VITE_PORTFOLIO_URL", ""),
    titles: [
      "Fullstack Software Engineer",
      "System Architect",
      "Tech Innovator"
    ],
    bio: "Passionate developer focused on building scalable, dynamic web systems, intuitive interfaces, and high-reliability software architectures.",
    location: "Philippines",
    emailPersonal: envValue("VITE_EMAIL_PERSONAL", "personal@example.com"),
    emailProfessional: envValue("VITE_EMAIL_PROFESSIONAL", "professional@example.com"),
    phonePrimary: envValue("VITE_PHONE_PRIMARY", "+63 900 000 0001"),
    phoneSecondary: envValue("VITE_PHONE_SECONDARY", "+63 900 000 0002"),
    socials: {
      linkedin: envValue("VITE_SOCIAL_LINKEDIN", "https://linkedin.com"),
      github: envValue("VITE_SOCIAL_GITHUB", "https://github.com"),
      x: envValue("VITE_SOCIAL_X", "https://x.com"),
      facebook: envValue("VITE_SOCIAL_FACEBOOK", "https://facebook.com")
    }
  },
  project: {
    name: "Dynamic Portfolio",
    repositoryUrl: "https://github.com/Oeubx/DyPortfolio",
    description: "An open-source dynamic portfolio and single-page ATS resume builder. Filter experiences, projects, and skills by role preset or custom checklist and export a tailored PDF on the fly."
  },
  navigation: {
    links: [
      { name: "Home", href: "#home" },
      { name: "Projects", href: "#projects" },
      { name: "Experiences", href: "#experiences" }
    ],
    footerDetailLinks: [
      { name: "About Me", href: "#about" },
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
        description: "Complete baseline CV including all active experiences, projects, skills, and credentials.",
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
