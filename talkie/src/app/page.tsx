import Reveal from "./Reveal";
import { asset } from "@/lib/asset";

const nav = ["Products", "Developers", "Resources", "Use Case"];
const solutionCards = [
  ["Customer Engagement", "Enhance interactions with accurate responses. Empower teams to handle queries.", "star"],
  ["Lead Conversion", "Turn prospects into loyal customers. Accelerate your pipeline.", "diamond"],
  ["Operational Efficiency", "Streamline processes across teams with task automation.", "cube"],
];
const stats = [
  ["13.9%", "Lowering overall operational costs effectively", "blue"],
  ["17.5%", "Chat goal completion rate", "green"],
  ["4.8*", "Customer satisfaction", "purple"],
];
const footerCols: Array<[string, string[]]> = [
  ["Product", ["Overview", "CLI", "Chat", "API", "Voice", "Agentic AI", "Multilingual AI"]],
  ["Talkie For", ["Conversational AI Teams", "Developers", "AI Directors"]],
  ["Use Cases", ["Customer Experience", "Outbound Support", "Sales Enablement", "Operational Efficiency", "Ambient Recognition", "Events", "Support", "Professional Service"]],
  ["Resources", ["Blog", "Customers", "News & Announcement", "Documentation", "Support", "Professional Service"]],
];

function Logo() {
  return (
    <a className="brand" href="#top" aria-label="Talkie home">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M8 8v8M12 6v12M16 9v6" stroke="#070A12" strokeWidth="2" strokeLinecap="round"/></svg>
      Talkie
    </a>
  );
}

function Buttons({ dark = false }: { dark?: boolean }) {
  return (
    <div className="actions">
      <a className="btn btn-primary" href="#demo">Book a Demo</a>
      <a className={dark ? "btn btn-secondary" : "btn btn-ghost"} href="#try">Try Now</a>
    </div>
  );
}

export default function Home() {
  return (
    <main id="top">
      <Reveal />
      <section className="hero section-dark">
        <nav className="nav container" aria-label="Primary">
          <Logo />
          <div className="nav-links">{nav.map((item) => <a key={item} href={`#${item.toLowerCase().replace(" ", "-")}`}>{item}</a>)}</div>
          <button className="menu" aria-label="Menu"><span /><span /></button>
        </nav>
        <div className="hero-inner container">
          <p className="eyebrow" data-reveal>Talkie improves LLMs with business logic</p>
          <h1 data-reveal>Create reliable AI assistants<br />for daily challenges</h1>
          <p className="sub" data-reveal>Talkie improves LLMs with business logic for reliable AI conversations.</p>
          <div data-reveal><Buttons /></div>
        </div>
        <div className="hero-stage" aria-hidden="true">
          <div className="dot-grid" />
          <img className="silhouette" src={asset("/assets/hero/420e8faf-a961-47be-8c21-942624993918.png")} alt="" />
          <div className="float-card left">
            <Logo />
            <strong>Create Agent</strong>
            <div><span>Select model</span><button>Deploy</button></div>
          </div>
          <div className="float-card right">
            <div className="mini-top">Metro Suites Phase II is under construction, completion by Q4 2025.</div>
            <div className="mini-input"><span>What is most ROI...</span><i>↗</i><b>◉</b></div>
          </div>
        </div>
      </section>

      <section className="solution section-dark" id="products">
        <div className="container">
          <div className="split-head">
            <h2 data-reveal>An AI solution tailored<br />to your business needs.</h2>
            <div className="side" data-reveal><span>The Talkie platform</span><p>Use Talkie to automate key interactions in your teams.</p><Buttons dark /></div>
          </div>
          <div className="cards three">
            {solutionCards.map(([title, text, icon], i) => (
              <article className="card dark-card" data-reveal key={title}>
                <div className={`glyph ${icon}`}><i /></div>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="voice section-light" id="developers">
        <div className="container">
          <div className="split-head light">
            <h2 data-reveal>Voice integration, interactive<br />replies, and multi-channel support.</h2>
            <span className="tag" data-reveal>Talkie Features</span>
          </div>
          <div className="cards two">
            <article className="card light-card" data-reveal><span>[ 1/20 ]</span><h3>Conversational Messaging</h3><p>Deploy AI assistants that hold context for engaging, two-way conversations.</p><div className="bars" /></article>
            <article className="card light-card" data-reveal><span>[ 2/20 ]</span><h3>Voice Integration</h3><p>Enable advanced voice interactions across platforms with natural support for calls.</p><div className="bars alt" /></article>
          </div>
        </div>
      </section>

      <section className="stats section-dark">
        <div className="container">
          <p className="eyebrow" data-reveal>Talkie impact</p>
          <h2 data-reveal>Talkie build high trust agents<br />drives results</h2>
          <div className="cards three stats-grid">
            {stats.map(([num, text, tone]) => <article className={`stat ${tone}`} data-reveal key={num}><strong>{num}</strong><p>{text}</p></article>)}
          </div>
          <div className="logos" data-reveal>{["PYPWAVE", "Slack", "pepsi", "triply", "Airtable", "Oker"].map((x) => <span key={x}>{x}</span>)}</div>
        </div>
      </section>

      <section className="integrations section-light" id="use-case">
        <div className="container split-head light">
          <div>
            <p className="eyebrow dark" data-reveal>Integrations</p>
            <h2 data-reveal>All your tools,<br />One seamless workflow</h2>
            <p className="sub dark" data-reveal>Integrate Talkie throughout your organization and teams to streamline and automate essential interactions.</p>
          </div>
          <div className="workflow-card" data-reveal>
            <div className="folders"><span /><span /><span /></div>
            <div className="apps">
              {["Claude", "Slack", "Hub", "Gmail", "X"].map((app, i) => <div className="app-row" key={app}><b>{["C", "S", "H", "G", "X"][i]}</b><span>{app}</span>{i === 0 && <em>Connect Talkie with Claude to run concierge workflows</em>}</div>)}
            </div>
          </div>
        </div>
      </section>

      <section className="cta section-dark" id="demo">
        <div className="dot-grid cta-grid" />
        <div className="container center">
          <h2 data-reveal>Create your next AI agent<br />with Talkie!</h2>
          <p className="sub" data-reveal>Talkie improves LLMs with business logic for reliable AI conversations.</p>
          <div data-reveal><Buttons /></div>
        </div>
      </section>

      <footer className="footer section-dark">
        <div className="container footer-grid">
          <div className="footer-brand"><Logo /><p>Deploy AI assistants for voice, chat, and messaging that understand business logic and respond with confidence.</p><div className="social"><span>f</span><span>x</span><span>ig</span><span>in</span></div></div>
          {footerCols.map(([title, links]) => <div className="footer-col" key={title}><strong>{title}</strong>{links.map((link) => <a key={link} href="#top">{link}</a>)}</div>)}
        </div>
        <div className="container footer-bottom"><span>Talkie © 2025</span><span>Terms and conditions</span></div>
      </footer>
    </main>
  );
}
