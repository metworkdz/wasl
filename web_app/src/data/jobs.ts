// Emplois & stages: internships, jobs, work-study and scholarships for students. Demo data: every employer
// and offer below is an example, not a real company or a real opening.
import type { JobKind, JobOffer } from "../types/wasl";

export const JOB_KINDS: Array<{ id: JobKind; label: string; plural: string }> = [
  { id: "stage", label: "Stage", plural: "Stages" },
  { id: "emploi", label: "Emploi", plural: "Emplois" },
  { id: "alternance", label: "Alternance", plural: "Alternance" },
  { id: "bourse", label: "Bourse", plural: "Bourses" },
];

export const jobKindLabel = (k: JobKind) => JOB_KINDS.find((x) => x.id === k)?.label ?? k;

/** "15 janv. 2027" */
export function formatDeadline(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

function offer(
  id: string,
  employerName: string,
  title: string,
  kind: JobKind,
  city: string,
  duration: string,
  deadline: string,
  postedLabel: string,
  description: string,
  requirements: string[],
  extra: Partial<JobOffer> = {},
): JobOffer {
  return { id, employerName, title, kind, city, duration, description, requirements, deadline, postedLabel, publishedBy: "employer", open: true, ...extra };
}

export const JOBS_SEED: JobOffer[] = [
  offer("job-1", "Atlas Numérique", "Stage développement web (React)", "stage", "Oran", "3 mois", "2027-01-20", "il y a 2 j",
    "Tu rejoins l’équipe produit pour construire des écrans d’une application web, avec un développeur qui te suit chaque semaine.",
    ["L3 ou M1 informatique", "Bases de JavaScript", "Envie d’apprendre en équipe"], { employerId: "employeur" }),
  offer("job-2", "Atlas Numérique", "Stage design d’interface (UI)", "stage", "Oran", "2 mois", "2027-01-31", "il y a 5 j",
    "Tu dessines des écrans et des petits composants pour une application mobile, à partir d’une charte graphique existante.",
    ["Étudiant(e) en design ou informatique", "Un petit portfolio, même de projets de cours"], { employerId: "employeur" }),
  offer("job-3", "Cabinet Oran Conseil", "Assistant(e) comptable, temps partiel", "emploi", "Oran, centre-ville", "CDD 6 mois",
    "2027-01-15", "il y a 1 j", "Saisie des factures, rapprochements simples et classement, 3 après-midi par semaine, compatible avec les cours.",
    ["Étudiant(e) en gestion ou comptabilité", "Rigueur et ponctualité"]),
  offer("job-4", "Groupe Médina Logistique", "Stage assistant logistique", "stage", "Es-Sénia", "4 mois", "2027-02-10", "il y a 3 j",
    "Suivi des livraisons, tableaux de bord simples et relation avec les transporteurs, dans un entrepôt de la zone industrielle.",
    ["Étudiant(e) en logistique, gestion ou génie industriel", "Navette depuis le campus possible"]),
  offer("job-5", "École Horizon", "Alternance : assistant(e) pédagogique", "alternance", "Bir El Djir", "12 mois", "2027-02-28", "il y a 6 j",
    "Tu alternes cours à l’université et journées d’appui pédagogique (soutien scolaire, organisation des examens blancs).",
    ["Étudiant(e) de L2 à M1", "Goût de la transmission"], { publishedBy: "wasl" }),
  offer("job-6", "Clinique El Amel", "Stage administration de santé", "stage", "Oran", "3 mois", "2027-01-25", "il y a 4 j",
    "Accueil, planning des consultations et gestion des dossiers patients avec l’équipe d’administration.",
    ["Étudiant(e) en gestion, biologie ou santé publique", "Discrétion et sens du service"]),
  offer("job-7", "Fondation Horizon", "Bourse d’excellence, master", "bourse", "Toute l’Algérie", "1 an", "2027-03-15", "il y a 1 sem.",
    "Une aide annuelle pour des étudiants de master au parcours solide et au projet clair. Dossier, lettre et entretien.",
    ["Moyenne de licence élevée", "Projet d’études décrit en une page"], { publishedBy: "wasl" }),
  offer("job-8", "Programme Mobilité Méditerranée", "Bourse de mobilité, semestre à l’étranger", "bourse", "Étranger", "6 mois", "2027-02-05", "il y a 1 sem.",
    "Une aide pour passer un semestre dans une université partenaire : voyage et frais de séjour.",
    ["Étudiant(e) de L3 ou master", "Niveau de langue suffisant"]),
  offer("job-9", "Café Les Arcades", "Job étudiant, service en week-end", "emploi", "Oran, USTO-MB", "week-ends", "2027-01-10", "il y a 2 j",
    "Service en salle le samedi et le dimanche, avec un planning donné au mois. Repas pris sur place.",
    ["Étudiant(e) disponible le week-end", "Sourire et sérieux"]),
];
