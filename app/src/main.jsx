import { Fragment, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Link, Route, Routes, useLocation, useParams } from 'react-router-dom';
import projects from './projects.json';
import './theme.css';
import './site.css';
import './presentation.css';
import './presentation.js';

const assets = import.meta.glob('../../assets/*.{png,jpg,webp}', {
  eager: true,
  import: 'default',
  query: '?url',
});
const asset = (name) => assets[`../../assets/${name}`];
const email = 'mailto:vittoriolmb@outlook.it';

function PageTitle({ title }) {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = title ? `${title} | Vittorio Lambiase` : 'Vittorio Lambiase | Gameplay & Level Design';
    window.scrollTo(0, 0);
    document.querySelector('main')?.focus({ preventScroll: true });
  }, [pathname, title]);
  return null;
}

function Home() {
  return <>
    <PageTitle />
    <section className="home-intro">
      <h1>Vittorio Lambiase</h1>
      <p className="home-role">Gameplay &amp; Level Designer</p>
      <p>I design levels, puzzles and gameplay systems, then refine them through playtesting.</p>
    </section>
    <section aria-labelledby="work-title">
      <h2 id="work-title" className="work-title">Selected work</h2>
      <div className="projects">
        {projects.map((project) => <article
          className={project.featuredOnHome ? 'card card-featured' : 'card'}
          key={project.slug}
        >
          <Link to={`/portfolio/${project.slug}`}>
            <img src={asset(project.cover)} alt="" />
            <div className="card-content">
              <h3>{project.title}</h3>
              <p className="card-summary"><strong>My role</strong> {project.summaryRole}</p>
              <p className="card-engine"><strong>Engine</strong> {project.engine}</p>
              <span className="action">{project.slug === 'le-fantome-decleau' ? 'View Project' : project.designProcess ? 'View case study' : 'View project'} <span aria-hidden="true">→</span></span>
            </div>
          </Link>
        </article>)}
      </div>
    </section>
  </>;
}

function TextBlocks({ blocks }) {
  return blocks.map((block, index) => Array.isArray(block)
    ? <ul key={index}>{block.map((item) => <li key={item}>{item}</li>)}</ul>
    : <p key={index}>{block}</p>);
}

function ProjectFigure({ file, url, caption, title, index }) {
  const source = file ? asset(file) : url;
  return <figure>
    <a href={source} target="_blank" rel="noreferrer">
      <img src={source} alt={caption || `${title} project image ${index + 1}`} loading="lazy" />
    </a>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}

function SectionHeading({ id, children }) {
  return <h2 className="section-heading" id={id}><span>{children}</span></h2>;
}

function DesignProcess({ process, project }) {
  return <section className="design-process" aria-labelledby="process-title">
    <SectionHeading id="process-title">{process.title}</SectionHeading>
    {process.steps.map((step, index) => <div className="process-step" key={step.title}>
      <div className="process-copy">
        <h3>{step.title}</h3>
        <p>{step.text}</p>
      </div>
      <ProjectFigure
        file={step.image}
        caption={step.caption || project.media.find(({ file }) => file === step.image)?.caption}
        title={project.title}
        index={index}
      />
    </div>)}
  </section>;
}

function Project() {
  const { slug } = useParams();
  const project = projects.find((entry) => entry.slug === slug);
  if (!project) return <NotFound />;

  return <article className="case-study">
    <PageTitle title={project.title} />
    <Link className="action" to="/">← All projects</Link>
    <div className="case-title">
      <p className="role">{project.role}</p>
      <h1>{project.title}</h1>
    </div>
    <div className="project-intro-media">
      {project.video && <div className="trailer">
        <iframe
          title={`${project.title} trailer`}
          src={`https://www.youtube-nocookie.com/embed/${project.video}`}
          loading="lazy"
          allowFullScreen
        />
      </div>}
      {project.featuredImage && <img
        className="project-featured-image"
        src={asset(project.cover)}
        alt={project.featuredImage.alt}
        width={project.featuredImage.width}
        height={project.featuredImage.height}
      />}
      {!!project.links.length && <div className="project-links">
        {project.links.map(({ url, label }) => <a className="store-link" key={url} href={url}>
          {label} <span aria-hidden="true">↗</span>
        </a>)}
      </div>}
    </div>
    <section className="prose" aria-labelledby="overview">
      <SectionHeading id="overview">Overview</SectionHeading>
      <TextBlocks blocks={project.overview} />
    </section>
    <section className="prose" aria-labelledby="contribution">
      <SectionHeading id="contribution">My role</SectionHeading>
      <TextBlocks blocks={project.contribution} />
    </section>
    {project.designDocument && <a className="document-link" href={project.designDocument.url}>
      {project.designDocument.label} <span aria-hidden="true">↗</span>
    </a>}
    {project.designProcess && <DesignProcess process={project.designProcess} project={project} />}
    {!project.designProcess && !!project.media.length && <section aria-labelledby="gallery">
      <SectionHeading id="gallery">Project gallery</SectionHeading>
      <div className="gallery">
        {project.media.map((image, index) => <ProjectFigure
          {...image}
          title={project.title}
          index={index}
          key={image.file || image.url}
        />)}
      </div>
    </section>}

  </article>;
}

function NotFound() {
  return <>
    <PageTitle title="Page not found" />
    <section className="hero">
      <h1>Page not found</h1>
      <Link className="action" to="/">Back to portfolio</Link>
    </section>
  </>;
}

function App() {
  const { pathname } = useLocation();
  return <Fragment>
    <button className="skip" onClick={() => document.querySelector('main')?.focus()}>Skip to content</button>
    <header className="site-header">
      <nav className="wrap" aria-label="Main navigation">
        <Link className="brand" to="/">Vittorio Lambiase</Link>
        <div><Link to="/" aria-current={pathname === '/' ? 'page' : undefined}>Work</Link><a href={email}>Contact</a></div>
      </nav>
    </header>
    <main className="wrap" tabIndex={-1}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/portfolio/:slug" element={<Project />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
    <footer className="wrap site-footer"><span>Vittorio Lambiase</span><a href={email}>Get in touch</a></footer>
  </Fragment>;
}

createRoot(document.getElementById('root')).render(<HashRouter><App /></HashRouter>);
