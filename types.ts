export interface ContactInfo {
  location: string;
  phone: string;
  email: string;
  github?: string;
  cedula?: string;
}

export interface Education {
  degree: string;
  institution: string;
  date: string;
}

export interface Experience {
  title: string;
  company: string;
  period: string;
  description: string[];
}

export interface SkillCategory {
  category: string;
  list: string[];
}

export interface CVData {
  name: string;
  title: string;
  contact: ContactInfo;
  profileSummary: string;
  education: Education[];
  experience: Experience[];
  skills: SkillCategory[];
  // languages moved into skills as a 'Lenguajes' category
}
