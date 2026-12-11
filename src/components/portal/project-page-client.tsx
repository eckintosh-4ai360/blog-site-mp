"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Building2, MapPin } from "lucide-react";
import BeforeAfterSlider from "@/components/portal/before-after-slider";
import BackToTop from "@/components/portal/back-to-top";
import { safeImageSrc } from "@/lib/image-helper";
import type { Project } from "@/lib/portal-data";

export default function ProjectPageClient({ initialProject, slug }: { initialProject: Project | undefined; slug: string }) {
  const [project, setProject] = useState(initialProject);
  useEffect(() => {
    fetch(`/api/projects/${encodeURIComponent(slug)}`).then((response) => response.ok ? response.json() : null).then((data) => { if (data) setProject(data); }).catch(() => {});
  }, [slug]);

  if (!project) return <main className="tracker-shell min-h-screen grid place-items-center p-6 text-center"><div><h1 className="text-3xl font-bold">Project not found</h1><p className="mt-3 text-sm text-[var(--muted)]">The requested project could not be found.</p><Link className="tracker-text-link mt-6" href="/#projects"><ArrowLeft size={16} /> Back to projects</Link></div></main>;

  const details = [
    ["Location", project.community], ["Category", project.category], ["Status", project.status],
    ["Budget", project.budgetLabel], ["Funding source", project.fundingSource], ["Contractor", project.contractor],
    ["Start date", project.startDate], ["Expected completion", project.expectedCompletion], ["Completion date", project.completionDate],
  ].filter(([, value]) => value);

  return <div className="tracker-shell min-h-screen">
    <header className="tracker-header"><div className="tracker-header-inner"><Link href="/" className="tracker-brand"><span className="tracker-brand-mark"><Building2 size={25} /></span><span><strong>TARKWA NSUAEM</strong><small>CONSTITUENCY PROJECT TRACKER</small></span></Link><Link href="/#projects" className="tracker-text-link"><ArrowLeft size={16} /> All projects</Link></div></header>
    <main>
      <section className="tracker-detail-heading"><div className="tracker-container"><Link href="/#projects" className="tracker-detail-back"><ArrowLeft size={14} /> Projects</Link><p className="tracker-eyebrow">{project.category}</p><h1>{project.title}</h1><p>{project.description}</p><div className="tracker-detail-meta"><span><MapPin size={16} /> {project.community}</span><span className={`tracker-detail-status status-${project.status.toLowerCase().replaceAll(" ", "-")}`}>{project.status}</span></div></div></section>
      <section className="tracker-container tracker-detail-layout"><div><div className="tracker-detail-image"><Image src={safeImageSrc(project.image)} alt={project.title} fill priority sizes="(min-width: 900px) 65vw, 100vw" className="object-cover" /></div><div className="tracker-detail-progress"><div><span>PROJECT PROGRESS</span><strong>{project.progress}% complete</strong></div><div className="tracker-progress"><span style={{ width: `${Math.max(0, Math.min(100, project.progress))}%` }} /></div></div><div className="tracker-detail-section"><p className="tracker-eyebrow">ABOUT THIS PROJECT</p><h2>Project overview</h2><p>{project.story || project.description || "No project overview has been provided yet."}</p></div>
      {([ ["Objectives", project.objectives], ["Challenges", project.challenges], ["Outcomes", project.outcomes] ] as [string, string[]][]).some(([, items]) => items?.length > 0) && <div className="tracker-detail-groups">{([ ["Objectives", project.objectives], ["Challenges", project.challenges], ["Outcomes", project.outcomes] ] as [string, string[]][]).filter(([, items]) => items?.length > 0).map(([label, items]) => <div key={label}><h3>{label}</h3><ul>{items.map((item, index) => <li key={index}>{item}</li>)}</ul></div>)}</div>}
      {project.timeline?.length > 0 && <div className="tracker-detail-section"><p className="tracker-eyebrow">FOLLOW THE PROGRESS</p><h2>Project timeline</h2><div className="tracker-detail-timeline">{project.timeline.map((item, index) => <div key={index}><span className={item.done ? "done" : ""} /><div><strong>{item.label}</strong><p>{item.date}</p></div></div>)}</div></div>}
      {project.beforeImage && project.afterImage && <div className="tracker-detail-section"><p className="tracker-eyebrow">PROJECT PROGRESS</p><h2>Before &amp; after</h2><div className="mt-5"><BeforeAfterSlider title={project.title} beforeImage={project.beforeImage} afterImage={project.afterImage} /></div></div>}
      {project.gallery?.length > 0 && <div className="tracker-detail-section"><p className="tracker-eyebrow">IN PICTURES</p><h2>Project gallery</h2><div className="tracker-detail-gallery">{project.gallery.map((item, index) => <figure key={index}><div><Image src={safeImageSrc(item.image)} alt={item.title} fill sizes="(min-width: 900px) 25vw, 50vw" className="object-cover" /></div><figcaption>{item.title} <span>{item.type}</span></figcaption></figure>)}</div></div>}</div>
      <aside><div className="tracker-detail-aside"><h2>Project details</h2><dl>{details.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>{project.map && Number.isFinite(project.map.lat) && Number.isFinite(project.map.lng) && <a href={`https://maps.google.com/?q=${project.map.lat},${project.map.lng}`} target="_blank" rel="noreferrer" className="tracker-text-link mt-5"><MapPin size={15} /> View project location <ArrowRight size={14} /></a>}</div>{project.updates?.length > 0 && <div className="tracker-detail-aside mt-5"><h2>Latest updates</h2>{project.updates.map((update, index) => <div className="tracker-detail-update" key={index}><span>{update.date}</span><p>{update.text}</p></div>)}</div>}</aside></section>
      <section className="tracker-complaints"><div className="tracker-container tracker-complaints-inner"><div><p className="tracker-eyebrow light">YOUR COMMUNITY, YOUR VOICE</p><h2>Have a concern or an idea?</h2><p>Share it with the constituency office.</p></div><Link href="/#have-your-say" className="tracker-button tracker-button-light">Get in touch <ArrowRight size={16} /></Link></div></section>
    </main><footer className="tracker-footer"><div className="tracker-container tracker-footer-inner"><div><strong>TARKWA NSUAEM</strong><p>Constituency Project Tracker</p></div><Link href="/#projects">Back to all projects</Link><p>Office of Hon. Issah Salifu Taylor</p></div></footer>
    <BackToTop />
  </div>;
}
