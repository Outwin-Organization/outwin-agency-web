export interface ServiceData {
  id: string;
  slug?: string;
  title: string;
  icon: string;
  image?: string;
  description?: string;
  details?: string[];
}

export interface ServiceProject {
  id: number;
  title: string;
  imageUrl: string;
  link: string;
  slug: string;
}
