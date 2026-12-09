export type Module = { title: string; weeks: string; summary?: string; topics?: string[] };

export type Track = {
  slug: string;
  name: string;
  category: string;
  blurb: string;
  color: string;
  applied?: number;
  modules: Module[];
};

export type Testimonial = { quote: string; name: string; role: string; url: string; tags: string[] };

export type Reach = { totalCountries: number; countries: { name: string; count: number }[] };

export type Fee = { fee: string; tuition: string; scholarshipPercent: number };

