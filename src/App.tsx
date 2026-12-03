import { useMemo, useState, type FormEvent } from "react";
import { filterJobs, sampleJobs } from "./domain/jobs";

const categories = ["All categories", "Customer Support", "Accounts", "Administration"];

function App() {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("Puducherry");
  const [category, setCategory] = useState("All categories");
  const [submitted, setSubmitted] = useState(false);

  const visibleJobs = useMemo(
    () =>
      filterJobs(sampleJobs, {
        query,
        location,
        category: category === "All categories" ? "" : category,
      }),
    [query, location, category],
  );

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Puducherry Careers home">
          <span className="brand-mark" aria-hidden="true">PC</span>
          <span>
            <strong>Puducherry Careers</strong>
            <small>Local opportunities. Real progress.</small>
          </span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#jobs">Find jobs</a>
          <a href="#how-it-works">How it works</a>
          <a href="#employers">For employers</a>
        </nav>
        <a className="header-link" href="#account-status">Candidate sign in <span aria-hidden="true">↗</span></a>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow"><span /> BUILT FOR PUDUCHERRY</p>
            <h1>Find work that<br /><em>moves you forward.</em></h1>
            <p className="hero-description">
              Discover local opportunities and connect with employers across Puducherry.
              A simpler way to take your next career step.
            </p>
            <div className="hero-proof">
              <span className="proof-icon" aria-hidden="true">⌖</span>
              <span>Focused on Puducherry and nearby communities</span>
            </div>
          </div>
          <div className="hero-art" aria-label="Illustration of a person planning their next career step" role="img">
            <div className="art-sun" />
            <div className="art-card art-card-top"><span>YOUR NEXT STEP</span><strong>Starts here.</strong><i>↗</i></div>
            <div className="art-person"><div className="person-head" /><div className="person-body" /><div className="person-arm" /></div>
            <div className="art-stairs"><i /><i /><i /><i /></div>
            <div className="art-card art-card-bottom"><b>✓</b><span>New opportunities<br />are within reach</span></div>
          </div>
        </section>

        <section className="search-panel" aria-labelledby="search-title">
          <div className="search-heading">
            <div>
              <p className="eyebrow">YOUR SEARCH STARTS HERE</p>
              <h2 id="search-title">Explore opportunities</h2>
            </div>
            <span className="preview-pill">Interactive preview</span>
          </div>
          <form className="search-form" onSubmit={handleSearch}>
            <label>
              <span>Role or keyword</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="e.g. Customer support"
              />
            </label>
            <label>
              <span>Location</span>
              <input
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="City or area"
              />
            </label>
            <label>
              <span>Category</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                {categories.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <button type="submit">Search jobs <span aria-hidden="true">→</span></button>
          </form>
          <p className="preview-note">
            Preview data only. These sample listings are not live vacancies and cannot be applied to.
          </p>
        </section>

        <section className="jobs-section" id="jobs">
          <div className="section-heading">
            <div>
              <p className="eyebrow">A FIRST LOOK</p>
              <h2>Opportunities around you</h2>
            </div>
            <span className="result-count">{visibleJobs.length} sample {visibleJobs.length === 1 ? "role" : "roles"}</span>
          </div>
          {submitted && (
            <p className="search-feedback" role="status">
              Showing preview matches for your selected search. Live job search will be enabled after database integration.
            </p>
          )}
          {visibleJobs.length > 0 ? (
            <div className="job-grid">
              {visibleJobs.map((job) => (
                <article className="job-card" key={job.id}>
                  <div className="job-card-top">
                    <span className="job-category">{job.category}</span>
                    <span className="sample-label">SAMPLE</span>
                  </div>
                  <h3>{job.title}</h3>
                  <p className="job-employer">{job.employer}</p>
                  <p className="job-summary">{job.summary}</p>
                  <div className="job-meta">
                    <span>⌖ {job.location}</span>
                    <span>◷ {job.employmentType}</span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span aria-hidden="true">⌕</span>
              <h3>No sample roles match those filters</h3>
              <p>Try another keyword, category or nearby location.</p>
            </div>
          )}
        </section>

        <section className="steps-section" id="how-it-works">
          <div className="section-heading">
            <div>
              <p className="eyebrow">A CLEARER WAY FORWARD</p>
              <h2>Make your next move simple</h2>
            </div>
          </div>
          <div className="steps-grid">
            <article><span>01</span><h3>Explore</h3><p>Find opportunities by role, category and location.</p></article>
            <article><span>02</span><h3>Build your profile</h3><p>Keep your skills, education and experience in one place.</p></article>
            <article><span>03</span><h3>Apply with confidence</h3><p>Track your applications as employers review them.</p></article>
          </div>
        </section>

        <section className="employer-panel" id="employers">
          <div>
            <p className="eyebrow">HIRING IN PUDUCHERRY?</p>
            <h2>Meet the people ready<br />for their next opportunity.</h2>
            <p>Employer registration and job posting are part of the next development milestone.</p>
          </div>
          <a href="#account-status">Employer access <span aria-hidden="true">↗</span></a>
        </section>

        <section className="account-status" id="account-status">
          <p className="eyebrow">DEVELOPMENT PREVIEW</p>
          <h2>Accounts and applications are coming next.</h2>
          <p>Sign-in, registration, verified employer listings and applications will be connected after the frontend foundation is reviewed.</p>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#top">
          <span className="brand-mark" aria-hidden="true">PC</span>
          <span><strong>Puducherry Careers</strong><small>Local opportunities. Real progress.</small></span>
        </a>
        <p>© {new Date().getFullYear()} Puducherry Careers. Development preview.</p>
        <a href="#top">Back to top ↑</a>
      </footer>
    </div>
  );
}

export default App;
