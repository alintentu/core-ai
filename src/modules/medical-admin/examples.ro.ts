export const teams = ["Recepție · tura 1", "Recepție · tura 2"] as const;
export type Team = (typeof teams)[number];
export type Clinic = "clinic-a" | "clinic-b";
export interface DeskSource {
  subject: "fee" | "paperwork";
  title: string;
  version: string;
  text: string;
}
export interface RequestExample {
  id: string;
  service: string;
  title: string;
  channel: string;
  received: string;
  request: string;
  after: number;
  fee: number;
  paperwork: string;
  sources: DeskSource[];
  conflict?: { question: string; reply: DeskSource };
}
const paperwork =
  "Pentru fișa administrativă este suficient un act de identitate.";
const registration: DeskSource = {
  subject: "paperwork",
  title: "Procedură de înregistrare",
  version: "2.1",
  text: paperwork,
};
const tariffs: DeskSource = {
  subject: "fee",
  title: "Tarifar aprobat",
  version: "3.0",
  text: "Consultație de dermatologie: 180 lei. Consultație de cardiologie: 220 lei. Tarife fictive pentru consultații cu plată.",
};
export const requests: RequestExample[] = [
  {
    id: "REC-021",
    service: "Dermatologie",
    title: "Consultație după ora 16:00",
    channel: "Telefon",
    received: "09:12",
    after: 960,
    fee: 180,
    paperwork,
    request:
      "Aș dori o consultație la dermatologie după ora 16:00. Cât costă și ce document trebuie să aduc la recepție?",
    sources: [tariffs, registration],
  },
  {
    id: "REC-022",
    service: "Cardiologie",
    title: "Documente pentru prima vizită",
    channel: "Ghișeu",
    received: "09:24",
    after: 900,
    fee: 220,
    paperwork,
    request:
      "Pentru prima consultație cu plată la cardiologie pot veni după ora 15:00. Care este tariful și trebuie să aduc și formularul de înscriere?",
    sources: [
      tariffs,
      registration,
      {
        subject: "paperwork",
        title: "Fișa ghișeului de cardiologie",
        version: "1.4",
        text: "Pentru prima vizită, fișa ghișeului indică și un formular completat în avans. Instrucțiunea diferă de procedura generală.",
      },
    ],
    conflict: {
      question:
        "Pentru prima consultație cu plată de cardiologie este necesar un formular completat în avans sau este suficient actul de identitate?",
      reply: {
        subject: "paperwork",
        title: "Confirmare de la administrator",
        version: "1.0",
        text: "În acest exemplu este suficient actul de identitate. Formularul se completează la ghișeu. Această confirmare înlocuiește instrucțiunea din fișa 1.4.",
      },
    },
  },
  {
    id: "REC-023",
    service: "Dermatologie",
    title: "Alternativă pentru o vizită târzie",
    channel: "Telefon",
    received: "09:38",
    after: 990,
    fee: 180,
    paperwork,
    request:
      "Nu mai pot ajunge la ora discutată. Ce variantă există la dermatologie după 16:30? Aș vrea să știu tariful și actele înainte să decid.",
    sources: [tariffs, registration],
  },
];
export interface Slot {
  id: string;
  service: string;
  time: string;
  minutes: number;
}
export const slots: Slot[] = [
  { id: "d1", service: "Dermatologie", time: "16:15", minutes: 975 },
  { id: "d2", service: "Dermatologie", time: "16:45", minutes: 1005 },
  { id: "d3", service: "Dermatologie", time: "17:15", minutes: 1035 },
  { id: "c1", service: "Cardiologie", time: "15:30", minutes: 930 },
  { id: "c2", service: "Cardiologie", time: "16:15", minutes: 975 },
];
export const scheduleDay = "marți, 8 decembrie";
