import { useEffect, useState } from "react";
import { Bookmark, Calendar, Check, Clock, MapPin, MessageCircle, Plus, Users, X } from "lucide-react";
import { JOB_KINDS, formatDeadline, jobKindLabel } from "../data/jobs";
import { useWaslStore } from "../store/useWaslStore";
import type { JobKind, JobOffer } from "../types/wasl";
import { JobForm } from "./JobForm";
import { EmptyState, PageIntro, Portal, matchesQuery } from "./ui";

const KIND_STYLE: Record<JobKind, string> = {
  stage: "bg-leaf-soft text-leaf-deep",
  emploi: "bg-navy-soft text-ink",
  alternance: "bg-sun-soft text-gold-deep",
  bourse: "bg-go-soft text-go-deep",
};

function KindTag({ kind }: { kind: JobKind }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${KIND_STYLE[kind]}`}>{jobKindLabel(kind)}</span>;
}

function JobDetail({ job, onClose }: { job: JobOffer; onClose: () => void }) {
  const me = useWaslStore((s) => s.activePersonaId);
  const applications = useWaslStore((s) => s.jobApplications);
  const saved = useWaslStore((s) => (s.savedJobsByPersona[s.activePersonaId] ?? []).includes(job.id));
  const applyToJob = useWaslStore((s) => s.applyToJob);
  const toggleSaveJob = useWaslStore((s) => s.toggleSaveJob);
  const startThread = useWaslStore((s) => s.startThread);
  const applied = applications.some((a) => a.offerId === job.id && a.applicantId === me);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <Portal>
      <div className="fixed inset-0 z-[1200] flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label={job.title}>
        <div className="flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
            <div className="min-w-0">
              <KindTag kind={job.kind} />
              <h2 className="mt-2 text-lg leading-snug font-bold text-ink">{job.title}</h2>
              <p className="mt-0.5 text-sm text-muted">{job.employerName}</p>
            </div>
            <button type="button" onClick={onClose} aria-label="Fermer" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-sand">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-5 overflow-y-auto p-5">
            <div className="grid grid-cols-3 gap-2 text-center text-sm">
              <div className="rounded-2xl bg-sand px-2 py-3">
                <MapPin className="mx-auto h-4 w-4 text-leaf" />
                <p className="mt-1 font-semibold text-ink">{job.city}</p>
              </div>
              <div className="rounded-2xl bg-sand px-2 py-3">
                <Clock className="mx-auto h-4 w-4 text-leaf" />
                <p className="mt-1 font-semibold text-ink">{job.duration}</p>
              </div>
              <div className="rounded-2xl bg-sand px-2 py-3">
                <Calendar className="mx-auto h-4 w-4 text-leaf" />
                <p className="mt-1 font-semibold text-ink">{formatDeadline(job.deadline)}</p>
              </div>
            </div>

            <section>
              <h3 className="text-sm font-bold text-ink">À propos</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-body">{job.description}</p>
            </section>

            {job.requirements.length > 0 && (
              <section>
                <h3 className="text-sm font-bold text-ink">Profil recherché</h3>
                <ul className="mt-1.5 space-y-1.5">
                  {job.requirements.map((r) => (
                    <li key={r} className="flex items-start gap-2 text-sm text-body">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
                      {r}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {job.publishedBy === "wasl" && (
              <p className="rounded-2xl bg-sand px-4 py-3 text-xs text-muted">Offre publiée par Wasl pour le compte de {job.employerName}.</p>
            )}
            <p className="text-xs text-muted">Offre d’exemple pour la démonstration : aucune entreprise réelle.</p>
          </div>

          <div className="flex items-center gap-2 border-t border-line p-4">
            <button
              type="button"
              onClick={() => toggleSaveJob(job.id)}
              aria-pressed={saved}
              aria-label={saved ? "Retirer des offres enregistrées" : "Enregistrer l’offre"}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line ${saved ? "bg-leaf-soft text-leaf-deep" : "text-muted hover:bg-sand"}`}
            >
              <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
            </button>
            <button
              type="button"
              onClick={() => startThread(job.employerName, { kind: "general", title: job.title }, `Bonjour, je suis intéressé(e) par « ${job.title} ».`)}
              aria-label={`Écrire à ${job.employerName}`}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line text-leaf-deep hover:bg-leaf-soft"
            >
              <MessageCircle className="h-4 w-4" />
            </button>
            <button type="button" disabled={applied || !job.open} onClick={() => applyToJob(job.id)} className="w-btn w-btn-primary h-11 flex-1 px-4 text-sm">
              {applied ? "Candidature envoyée" : job.kind === "bourse" ? "Déposer mon dossier" : "Postuler"}
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

function JobCard({ job, onOpen }: { job: JobOffer; onOpen: () => void }) {
  const me = useWaslStore((s) => s.activePersonaId);
  const applied = useWaslStore((s) => s.jobApplications.some((a) => a.offerId === job.id && a.applicantId === me));
  const saved = useWaslStore((s) => (s.savedJobsByPersona[s.activePersonaId] ?? []).includes(job.id));
  const toggleSaveJob = useWaslStore((s) => s.toggleSaveJob);
  return (
    <article className="w-card flex flex-col gap-3 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <KindTag kind={job.kind} />
          <h3 className="mt-2 text-[15px] leading-snug font-bold text-ink">{job.title}</h3>
          <p className="mt-0.5 text-sm text-muted">{job.employerName}</p>
        </div>
        <button
          type="button"
          onClick={() => toggleSaveJob(job.id)}
          aria-pressed={saved}
          aria-label={saved ? "Retirer des offres enregistrées" : "Enregistrer l’offre"}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${saved ? "bg-leaf-soft text-leaf-deep" : "text-muted hover:bg-sand"}`}
        >
          <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
        </button>
      </div>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" /> {job.city}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" /> {job.duration}
        </span>
      </p>
      <div className="mt-auto flex items-center justify-between gap-2">
        <span className="text-xs text-muted tabular-nums">Jusqu’au {formatDeadline(job.deadline)}</span>
        <button type="button" onClick={onOpen} className={`w-btn px-3.5 py-1.5 text-sm ${applied ? "w-btn-ghost" : "w-btn-primary"}`}>
          {applied ? "Envoyée" : "Voir l’offre"}
        </button>
      </div>
    </article>
  );
}

// Stable reference: a fresh [] in a store selector makes React loop forever.
const NO_SAVED_JOBS: string[] = [];

function StudentJobs() {
  const jobs = useWaslStore((s) => s.jobs);
  const query = useWaslStore((s) => s.query);
  const saved = useWaslStore((s) => s.savedJobsByPersona[s.activePersonaId] ?? NO_SAVED_JOBS);
  const [filter, setFilter] = useState<JobKind | "all" | "saved">("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const visible = jobs
    .filter((j) => j.open && matchesQuery(query, j.title, j.employerName, j.city, jobKindLabel(j.kind)))
    .filter((j) => (filter === "all" ? true : filter === "saved" ? saved.includes(j.id) : j.kind === filter));
  const open = jobs.find((j) => j.id === openId) ?? null;
  const counts = (k: JobKind) => jobs.filter((j) => j.open && j.kind === k).length;

  return (
    <div className="space-y-6">
      <PageIntro title="Emplois & stages" subtitle="Stages, jobs étudiants, alternance et bourses, publiés par des entreprises et des fondations." />

      <div className="w-tag-row">
        <button type="button" onClick={() => setFilter("all")} aria-pressed={filter === "all"} className="w-chip">
          Tout
        </button>
        {JOB_KINDS.map((k) => (
          <button key={k.id} type="button" onClick={() => setFilter(k.id)} aria-pressed={filter === k.id} className="w-chip">
            {k.plural} <span className="ml-1 tabular-nums opacity-70">{counts(k.id)}</span>
          </button>
        ))}
        <button type="button" onClick={() => setFilter("saved")} aria-pressed={filter === "saved"} className="w-chip">
          Enregistrées
        </button>
      </div>

      {visible.length === 0 ? (
        <EmptyState>{filter === "saved" ? "Tu n’as rien enregistré pour l’instant." : "Aucune offre ne correspond."}</EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((j) => (
            <JobCard key={j.id} job={j} onOpen={() => setOpenId(j.id)} />
          ))}
        </div>
      )}
      <p className="text-center text-xs text-muted">Offres d’exemple pour la démonstration.</p>
      {open && <JobDetail job={open} onClose={() => setOpenId(null)} />}
    </div>
  );
}

function EmployerConsole() {
  const persona = useWaslStore((s) => s.personas[s.activePersonaId]);
  const allJobs = useWaslStore((s) => s.jobs);
  const jobs = allJobs.filter((j) => j.employerId === persona.id);
  const applications = useWaslStore((s) => s.jobApplications);
  const closeJob = useWaslStore((s) => s.closeJob);
  const startThread = useWaslStore((s) => s.startThread);
  const [publishing, setPublishing] = useState(false);

  const mineApps = applications.filter((a) => jobs.some((j) => j.id === a.offerId));

  return (
    <div className="space-y-6">
      <PageIntro title="Espace employeur" subtitle={`${persona.name} · publie des offres et reçois les candidatures des étudiants.`}>
        <button type="button" onClick={() => setPublishing(true)} className="w-btn w-btn-dark">
          <Plus className="h-4 w-4" /> Publier une offre
        </button>
      </PageIntro>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Offres ouvertes", value: jobs.filter((j) => j.open).length },
          { label: "Candidatures", value: mineApps.length },
          { label: "Offres au total", value: jobs.length },
        ].map((k) => (
          <div key={k.label} className="rounded-3xl bg-sand p-4">
            <p className="text-xs text-muted">{k.label}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-ink">{k.value}</p>
          </div>
        ))}
      </div>

      {jobs.length === 0 ? (
        <EmptyState>Tu n’as pas encore publié d’offre.</EmptyState>
      ) : (
        <div className="space-y-3">
          {jobs.map((j) => {
            const apps = applications.filter((a) => a.offerId === j.id);
            return (
              <article key={j.id} className="w-card space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <KindTag kind={j.kind} />
                    <h3 className="mt-2 text-[15px] font-bold text-ink">{j.title}</h3>
                    <p className="mt-0.5 text-sm text-muted tabular-nums">
                      {j.city} · {j.duration} · jusqu’au {formatDeadline(j.deadline)}
                    </p>
                  </div>
                  {j.open ? (
                    <button type="button" onClick={() => closeJob(j.id)} className="w-btn w-btn-ghost shrink-0 px-3 py-1.5 text-sm">
                      Clôturer
                    </button>
                  ) : (
                    <span className="shrink-0 rounded-full bg-sand px-3 py-1.5 text-xs font-semibold text-muted">Clôturée</span>
                  )}
                </div>
                <div className="rounded-2xl bg-sand p-3">
                  <p className="flex items-center gap-1.5 text-sm font-bold text-ink tabular-nums">
                    <Users className="h-4 w-4 text-leaf" /> {apps.length} {apps.length > 1 ? "candidatures" : "candidature"}
                  </p>
                  {apps.length === 0 ? (
                    <p className="mt-1 text-sm text-muted">Pas encore de candidature.</p>
                  ) : (
                    <ul className="mt-2 space-y-1.5">
                      {apps.map((a) => (
                        <li key={a.id} className="flex items-center justify-between gap-2 text-sm">
                          <span className="font-semibold text-ink">{a.applicantName}</span>
                          <button
                            type="button"
                            aria-label={`Écrire à ${a.applicantName}`}
                            onClick={() => startThread(a.applicantName.split(" ")[0], { kind: "general", title: j.title }, `Bonjour, merci pour ta candidature à « ${j.title} ».`)}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-leaf-deep hover:bg-leaf-soft"
                          >
                            <MessageCircle className="h-4 w-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
      {publishing && <JobForm onClose={() => setPublishing(false)} />}
    </div>
  );
}

export function JobsTab() {
  const isEmployer = useWaslStore((s) => Boolean(s.personas[s.activePersonaId]?.isEmployer));
  return isEmployer ? <EmployerConsole /> : <StudentJobs />;
}

