"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Building2, ChevronDown, MapPin, Menu, MessageSquare, Moon, Search, Sun, X } from "lucide-react";
import CitizenSubmissionForm from "@/components/portal/citizen-submission-form";
import SubmissionTracker from "@/components/portal/submission-tracker";
import BackToTop from "@/components/portal/back-to-top";
import { safeImageSrc } from "@/lib/image-helper";
import { categories, news as defaultNews, events as defaultEvents, faqs as defaultFaqs, impactStats as defaultImpactStats, testimonials as defaultTestimonials, type Project } from "@/lib/portal-data";

const links = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Updates", href: "#news" },
  { label: "Impact", href: "#impact" },
  { label: "Gallery", href: "#gallery" },
  { label: "Have your say", href: "#have-your-say" },
];

export default function ConstituencyPortal() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [news, setNews] = useState<typeof defaultNews>([]);
  const [events, setEvents] = useState<typeof defaultEvents>([]);
  const [faqs, setFaqs] = useState<typeof defaultFaqs>([]);
  const [impact, setImpact] = useState<typeof defaultImpactStats>([]);
  const [testimonials, setTestimonials] = useState<typeof defaultTestimonials>([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectsError, setProjectsError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [search, setSearch] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [barsVisible, setBarsVisible] = useState(false);
  const categoryListRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("All");
  const [community, setCommunity] = useState("All");
  const [year, setYear] = useState("All");
  const [budgetCap, setBudgetCap] = useState("All");
  const [faqOpen, setFaqOpen] = useState<number | null>(null);
  const [latestReference, setLatestReference] = useState("");

  useEffect(() => {
    const theme = window.localStorage.getItem("mp-portal-theme");
    if (theme === "dark") {
      document.documentElement.dataset.theme = "dark";
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDarkMode(true);
    }
    const load = async () => {
      const requests = ["/api/projects", "/api/news", "/api/events", "/api/faqs", "/api/stats?type=impact", "/api/testimonials"];
      const results = await Promise.allSettled(requests.map(async (url) => {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Unable to load ${url}`);
        return response.json();
      }));
      if (results[0].status === "fulfilled" && Array.isArray(results[0].value)) setProjects(results[0].value);
      else setProjectsError(true);
      setProjectsLoading(false);
      if (results[1].status === "fulfilled" && Array.isArray(results[1].value)) setNews(results[1].value);
      if (results[2].status === "fulfilled" && Array.isArray(results[2].value)) setEvents(results[2].value);
      if (results[3].status === "fulfilled" && Array.isArray(results[3].value)) setFaqs(results[3].value);
      if (results[4].status === "fulfilled" && Array.isArray(results[4].value)) setImpact(results[4].value);
      if (results[5].status === "fulfilled" && Array.isArray(results[5].value)) setTestimonials(results[5].value);
    };
    void load();
  }, []);

  useEffect(() => {
    const element = categoryListRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setBarsVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.05 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function toggleTheme() {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    window.localStorage.setItem("mp-portal-theme", next ? "dark" : "light");
  }

  const categoryOptions = useMemo(() => Array.from(new Set([...categories, ...projects.map((project) => project.category).filter(Boolean)])), [projects]);
  const communities = useMemo(() => Array.from(new Set(projects.map((project) => project.community).filter(Boolean))).sort(), [projects]);
  const years = useMemo(() => Array.from(new Set(projects.map((project) => project.year).filter(Boolean))).sort().reverse(), [projects]);
  const ongoing = projects.filter((project) => project.status === "Ongoing");
  const completed = projects.filter((project) => project.status === "Completed");
  const filteredProjects = projects.filter((project) => {
    const query = search.trim().toLowerCase();
    return (!query || [project.title, project.description, project.category, project.community, project.status].join(" ").toLowerCase().includes(query)) &&
      (status === "All" || project.status === status) &&
      (community === "All" || project.community === community) &&
      (year === "All" || project.year === year) &&
      (budgetCap === "All" || project.budget <= Number(budgetCap));
  });

  function showProjects(nextStatus = "All") {
    setStatus(nextStatus);
    setExpandedCategories(categoryOptions);
    setCommunity("All");
    setYear("All");
    setBudgetCap("All");
    setSearch("");
    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="tracker-shell" id="home">
      <header className="tracker-header">
        <div className="tracker-header-inner">
          <a href="#home" className="tracker-brand" aria-label="Tarkwa Nsuaem project tracker home">
            <span className="tracker-brand-mark"><Building2 size={25} aria-hidden="true" /></span>
            <span><strong>TARKWA NSUAEM</strong><small>CONSTITUENCY PROJECT TRACKER</small></span>
          </a>
          <nav className="tracker-nav" aria-label="Primary navigation">
            {links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
          </nav>
          <div className="tracker-header-actions">
            <button type="button" onClick={toggleTheme} className="tracker-icon-button" aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}>{darkMode ? <Sun size={18} /> : <Moon size={18} />}</button>
            <Link href="/admin" className="tracker-admin">Admin</Link>
            <button type="button" className="tracker-menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu" aria-expanded={menuOpen}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
          </div>
        </div>
        {menuOpen && <nav className="tracker-mobile-nav" aria-label="Mobile navigation">{links.map((link) => <a key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>{link.label}</a>)}<Link href="/admin" onClick={() => setMenuOpen(false)}>Admin login</Link></nav>}
      </header>

      <main>
        <section className="tracker-hero">
          <Image src="/bg_sheik.jpg" alt="The Member of Parliament with community members" fill priority sizes="100vw" className="object-cover" />
          <div className="tracker-hero-content">
            <p className="tracker-eyebrow light">TARKWA NSUAEM CONSTITUENCY</p>
            <h1>Building a better constituency, together.</h1>
            <p>Follow the projects and progress shaping our communities.</p>
            <div className="tracker-hero-actions">
              <button type="button" onClick={() => showProjects("Completed")} className="tracker-button tracker-button-light">Completed Projects</button>
              <button type="button" onClick={() => showProjects()} className="tracker-button tracker-button-blue">All Projects <ArrowRight size={16} /></button>
            </div>
          </div>
        </section>

        <section id="about" className="tracker-intro scroll-mt-24">
          <div className="tracker-intro-inner">
            <div className="tracker-portrait"><Image src="/sheik_mp.jpg" alt="Hon. Issah Salifu Taylor" fill sizes="(min-width: 768px) 360px, 100vw" className="object-cover object-top" /></div>
            <div className="tracker-message">
              <p className="tracker-eyebrow">A MESSAGE FROM YOUR MP</p>
              <h2>Working together for our communities.</h2>
              <p>This project tracker keeps you informed about development across Tarkwa Nsuaem. Here, you can follow ongoing and completed projects, see where work is happening, and learn more about the progress being made.</p>
              <p>We believe an informed community is a stronger community. Your feedback helps us understand local needs and work towards a better constituency for everyone.</p>
              <div className="tracker-signature"><strong>Hon. Issah Salifu Taylor</strong><span>Member of Parliament, Tarkwa Nsuaem</span></div>
            </div>
          </div>
        </section>

        <section className="tracker-overview" aria-label="Project overview">
          <div className="tracker-stat"><strong>{projectsLoading || projectsError ? "—" : projects.length}</strong><span>Projects tracked</span></div>
          <div className="tracker-stat green"><strong>{projectsLoading || projectsError ? "—" : communities.length}</strong><span>Communities covered</span></div>
          <div className="tracker-stat"><strong>{projectsLoading || projectsError ? "—" : completed.length}</strong><span>Projects completed</span></div>
        </section>

        <section className="tracker-feed" aria-label="Ongoing projects">
          <div className="tracker-feed-label">Ongoing projects</div>
          <div className="tracker-feed-items">{projectsLoading ? <span>Loading projects…</span> : ongoing.length ? ongoing.map((project) => <Link key={project.slug} href={`/projects/${project.slug}`}>{project.title} <span>{project.community}</span></Link>) : <span>No ongoing projects listed at the moment.</span>}</div>
        </section>

        <section id="projects" className="tracker-projects scroll-mt-24">
          <div className="tracker-search-band"><div className="tracker-container"><label className="tracker-search"><Search size={20} aria-hidden="true" /><span className="sr-only">Search projects</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Which project are you looking for?" /></label></div></div>
          <div className="tracker-container tracker-projects-inner">
            <div className="tracker-projects-heading">
              <p className="tracker-eyebrow">DEVELOPMENT IN OUR COMMUNITIES</p>
              <h2>Projects</h2>
              <p>Select a category to explore its projects.</p>
            </div>
            <div className="tracker-project-toolbar">
              <p aria-live="polite">{projectsLoading ? "Loading projects…" : projectsError ? "Projects unavailable" : `${filteredProjects.length} ${filteredProjects.length === 1 ? "project" : "projects"} found`}</p>
              <div className="tracker-filters">
                <label><span className="sr-only">Filter by status</span><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="All">All statuses</option><option>Ongoing</option><option>Completed</option><option>Planned</option><option>On Hold</option><option>Archived</option></select></label>
                <label><span className="sr-only">Filter by community</span><select value={community} onChange={(event) => setCommunity(event.target.value)}><option value="All">All communities</option>{communities.map((item) => <option key={item}>{item}</option>)}</select></label>
                <label><span className="sr-only">Filter by year</span><select value={year} onChange={(event) => setYear(event.target.value)}><option value="All">All years</option>{years.map((item) => <option key={item}>{item}</option>)}</select></label>
                <label><span className="sr-only">Filter by budget</span><select value={budgetCap} onChange={(event) => setBudgetCap(event.target.value)}><option value="All">Any budget</option><option value="5000000">Up to GHS 5M</option><option value="10000000">Up to GHS 10M</option><option value="30000000">Up to GHS 30M</option><option value="100000000">Up to GHS 100M</option></select></label>
              </div>
            </div>
            <div ref={categoryListRef} className="tracker-category-list" aria-label="Project categories">
              {projectsLoading ? <div className="tracker-empty">Loading projects…</div> : projectsError ? <div className="tracker-empty" role="alert">Projects could not be loaded. Please try again later.</div> : categoryOptions.map((item, index) => {
                const categoryProjects = filteredProjects.filter((project) => project.category === item);
                const count = categoryProjects.length;
                const percent = filteredProjects.length ? (count / filteredProjects.length) * 100 : 0;
                const expanded = expandedCategories.includes(item);
                const panelId = `project-category-${index}`;
                return (
                  <div className={`tracker-category-row ${expanded ? "is-expanded" : ""}`} key={item}>
                    <button type="button" className="tracker-category-toggle" aria-expanded={expanded} aria-controls={panelId} onClick={() => setExpandedCategories((current) => expanded ? current.filter((name) => name !== item) : [...current, item])}>
                      <span className="tracker-category-title">{item}<ChevronDown size={20} className="tracker-category-chevron" aria-hidden="true" /></span>
                      <span className="tracker-category-count"><span>Number of projects</span><strong>{count}</strong></span>
                      <span className="tracker-category-track" aria-hidden="true"><span className="tracker-category-fill" style={{ width: `${percent}%`, transform: `scaleX(${barsVisible ? 1 : 0})` }} /></span>
                    </button>
                    <div id={panelId} hidden={!expanded} className="tracker-category-panel">
                      {count ? <div className="tracker-project-grid">{categoryProjects.map((project) => <article className="tracker-project-card" key={project.slug}><Link href={`/projects/${project.slug}`} className="tracker-project-image"><Image src={safeImageSrc(project.image)} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" /><span className={`tracker-status status-${project.status.toLowerCase().replaceAll(" ", "-")}`}>{project.status}</span></Link><div className="tracker-project-body"><p className="tracker-project-category">{project.category}</p><h4><Link href={`/projects/${project.slug}`}>{project.title}</Link></h4><p className="tracker-location"><MapPin size={15} /> {project.community}</p><div className="tracker-progress-label"><span>Project progress</span><strong>{project.progress}%</strong></div><div className="tracker-progress"><span style={{ width: `${Math.max(0, Math.min(100, project.progress))}%` }} /></div><Link className="tracker-card-link" href={`/projects/${project.slug}`}>Project details <ArrowRight size={15} /></Link></div></article>)}</div> : <p className="tracker-category-empty">No projects in this category match the current filters.</p>}
                    </div>
                  </div>
                );
              })}
            </div>
            {!projectsLoading && !projectsError && filteredProjects.length === 0 && <div className="tracker-no-results"><p>No projects match your search or filters.</p><button type="button" onClick={() => showProjects()}>Clear filters</button></div>}
            <p className="tracker-category-note">Bar length shows each category’s share of the projects currently shown.</p>
          </div>
        </section>

        {(news.length > 0 || events.length > 0) && <section id="news" className="tracker-updates scroll-mt-24"><div className="tracker-container"><div className="tracker-section-heading"><div><p className="tracker-eyebrow">FROM THE CONSTITUENCY</p><h2>News &amp; updates</h2><p>Keep up with the latest from our communities.</p></div></div><div className="tracker-updates-grid"><div className="tracker-news-list">{news.map((item) => <article key={item.title} className="tracker-news-item"><div className="tracker-news-image"><Image src={safeImageSrc(item.image)} alt="" fill sizes="140px" className="object-cover" /></div><div><p className="tracker-eyebrow">{item.category} <span> / {item.date}</span></p><h3>{item.title}</h3><p>{item.excerpt}</p></div></article>)}</div><aside className="tracker-events" id="events"><h3>Community events</h3>{events.length ? events.map((event) => <div className="tracker-event" key={event.title}><span>{event.date}</span><strong>{event.title}</strong><p><MapPin size={14} /> {event.location}</p></div>) : <p>No events listed at the moment.</p>}</aside></div></div></section>}

        {impact.length > 0 && <section id="impact" className="tracker-impact"><div className="tracker-container"><div className="tracker-section-heading"><div><p className="tracker-eyebrow">OUR COMMUNITY</p><h2>Development at a glance</h2><p>A look at the work reaching our communities.</p></div></div><div className="tracker-impact-grid">{impact.map((item) => <div key={item.label}><strong>{item.value}</strong><span>{item.label}</span></div>)}</div></div></section>}

        {projects.some((project) => project.gallery?.length > 0) && <section id="gallery" className="tracker-gallery tracker-container"><div className="tracker-section-heading"><div><p className="tracker-eyebrow">AROUND THE CONSTITUENCY</p><h2>Project gallery</h2><p>See more from projects in our communities.</p></div></div><div className="tracker-home-gallery">{projects.flatMap((project) => (project.gallery || []).map((item) => ({ ...item, slug: project.slug }))).slice(0, 6).map((item, index) => <Link href={`/projects/${item.slug}`} key={`${item.slug}-${index}`}><div><Image src={safeImageSrc(item.image)} alt={item.title} fill sizes="(min-width: 800px) 20vw, 50vw" className="object-cover" /></div><span>{item.title}</span></Link>)}</div></section>}

        {testimonials.length > 0 && <section className="tracker-voices"><div className="tracker-container"><p className="tracker-eyebrow">FROM OUR COMMUNITIES</p><h2>Community voices</h2><div className="tracker-voices-grid">{testimonials.map((item) => <blockquote key={item.name}><p>“{item.quote}”</p><footer><strong>{item.name}</strong><span>{item.role}</span></footer></blockquote>)}</div></div></section>}

        <section className="tracker-complaints"><div className="tracker-container tracker-complaints-inner"><div><p className="tracker-eyebrow light">WE WANT TO HEAR FROM YOU</p><h2>Have a concern or an idea?</h2><p>Share a complaint, request or suggestion with the constituency office.</p></div><a href="#have-your-say" className="tracker-button tracker-button-light">Submit here <ArrowRight size={16} /></a></div></section>

        <section id="have-your-say" className="tracker-container tracker-contact scroll-mt-24"><div><p className="tracker-eyebrow">HAVE YOUR SAY</p><h2>Get in touch.</h2><p>Tell us what matters to your community. You can write your message or include a voice recording, photos or video.</p><div className="mt-8"><SubmissionTracker latestReference={latestReference} /></div>{faqs.length > 0 && <div className="tracker-faq"><h3>Frequently asked questions</h3>{faqs.map((item, index) => <div key={item.question}><button type="button" onClick={() => setFaqOpen(faqOpen === index ? null : index)} aria-expanded={faqOpen === index}>{item.question}<ChevronDown size={18} className={faqOpen === index ? "rotate-180" : ""} /></button>{faqOpen === index && <p>{item.answer}</p>}</div>)}</div>}</div><CitizenSubmissionForm onSubmitted={setLatestReference} /></section>
      </main>
      <footer className="tracker-footer"><div className="tracker-container tracker-footer-inner"><div><strong>TARKWA NSUAEM</strong><p>Constituency Project Tracker</p></div><nav aria-label="Footer navigation">{links.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}<Link href="/admin">Admin</Link></nav><p>Office of Hon. Issah Salifu Taylor</p></div></footer>
      <a href="#have-your-say" className="tracker-contact-float" aria-label="Send a complaint, request or suggestion"><MessageSquare size={20} /></a>
      <BackToTop />
    </div>
  );
}
