export type StatItem = { value: string; label: string };
export type ValueItem = {
  title: string;
  desc: string;
  icon: "shield" | "scale" | "spark";
  mini?: string;
};
export type StepItem = { idx: string; title: string; desc: string; active?: boolean };
export type Testimonial = { role: string; focus: string; quote: string; imageUrl: string };

export const heroStats: StatItem[] = [
  { value: "4.8/5", label: "rating mediu (ex.)" },
  { value: "1–2 min", label: "timp până la shortlist (ex.)" },
  { value: "100%", label: "profiluri structurate" },
  { value: "24/7", label: "căutare & programare" },
];

export const storyStats: StatItem[] = [
  { value: "+150", label: "profiluri active (ex.)" },
  { value: "10+", label: "arii de practică" },
  { value: "RO", label: "acoperire inițială" },
  { value: "24h", label: "timp mediu răspuns (ex.)" },
];

export const values: ValueItem[] = [
  {
    title: "Construit pentru oameni reali",
    desc:
      "Enact reduce ambiguitatea din căutarea unui avocat: compari clar specializări, tarife, disponibilitate și recenzii, fără pași inutili.",
    icon: "spark",
    mini: "clar",
  },
  {
    title: "Încredere prin verificare",
    desc:
      "Punem accent pe profiluri complete și verificări, astfel încât utilizatorii să ia decizii informate, cu riscuri reduse.",
    icon: "shield",
    mini: "verified",
  },
  {
    title: "Transparență procedurală",
    desc:
      "De la primul mesaj la programare și documente, fluxul este predictibil: fiecare pas are status, termene și confirmări.",
    icon: "scale",
    mini: "tracked",
  },
  {
    title: "Comunicare fără fricțiune",
    desc:
      "Mesagerie și programări integrate, cu notificări și recapitulări. Un cadru simplu, fără a complica relația avocat–client.",
    icon: "spark",
    mini: "fast",
  },
];

export const howSteps: StepItem[] = [
  {
    idx: "1",
    title: "Conectezi contextul",
    desc: "Alegerea ariei de practică și a locației; filtre orientate pe problemă.",
    active: true,
  },
  {
    idx: "2",
    title: "Înțelegi opțiunile",
    desc: "Profiluri standardizate: specializări, tarife, recenzii, disponibilitate.",
  },
  {
    idx: "3",
    title: "Programezi / contactezi",
    desc: "Mesaj sau programare, confirmări și statusuri, fără ambiguitate.",
  },
];

export const testimonials: Testimonial[] = [
  {
    role: "Coordonare produs",
    focus: "UX, fluxuri, consistență",
    quote:
      "În zona juridică, claritatea în pași și în așteptări contează. Am construit Enact ca un traseu, nu ca un catalog: utilizatorul trebuie să știe ce urmează și de ce.",
    imageUrl:
      "https://images.unsplash.com/photo-1502685104226-ee32379fefbe?auto=format&fit=crop&w=240&q=80",
  },
  {
    role: "Inginerie & securitate",
    focus: "date, performanță, protecții",
    quote:
      "Standardizarea informației nu trebuie să însemne rigiditate. Am urmărit un echilibru: structură, dar și libertatea avocaților de a-și explica practica într-un mod autentic.",
    imageUrl:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=240&q=80",
  },
];

// Imagini (înlocuiește cu imagini Enact / CDN)
export const images = {
  hero:
    "https://images.unsplash.com/photo-1521791055366-0d553872125f?auto=format&fit=crop&w=1800&q=80",
  howA:
    "https://images.unsplash.com/photo-1555375771-14b2a63968a9?auto=format&fit=crop&w=1800&q=80",
  howB:
    "https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1800&q=80",
};
