"use client";
import {
  useState,
  useRef,
  useEffect,
  type FormEvent,
  type MouseEvent,
} from "react";
import Emerald from "./Emerald";

function Demo() {
  const [index, go] = useState(0),
    [slot, book] = useState(""),
    [approved, decide] = useState(false);
  const stage = useRef<HTMLHeadingElement>(null);
  const steps: [string, string, string, ...[string, number][]][] = [
    [
      "Customer enquiry",
      "Aina · “Can I book a site visit for an office installation?”",
      "WhatsApp → CRM. The system checks for a matching contact before assigning a lead.",
      ["View registered lead", 1],
    ],
    [
      "Lead registered",
      "Aina · “Tuesday works for me.”",
      "CRM created lead RF-104 and assigned it to Sales. Choose an available time for the visit.",
      ["10 am", 2],
      ["2 pm", 2],
    ],
    [
      "Visit booked",
      "ReplyFlow · “Your visit is booked for Tuesday at " + slot + ".”",
      "The CRM reserved the slot and scheduled a reminder. After the visit, Sales selects the installation package.",
      ["Generate quotation", 3],
    ],
    [
      "Quotation RF-104",
      "Aina · “Could you give us 15% off?”",
      "Installation · RM 4,000. The requested discount is RM 600. Sales can authorise up to 5% (RM 200).",
      ["Apply 15% discount", 4],
    ],
    [
      "Manager approval required",
      "Quote on hold · 15% exceeds the 5% limit.",
      "The CRM blocked release and routed the request to the sales manager. Act as manager to decide.",
      ["Approve 15%", 5],
      ["Decline discount", 5],
    ],
    [
      "Decision recorded",
      approved
        ? "Revised quotation · RM 3,400"
        : "Original quotation · RM 4,000",
      "Manager " +
        (approved ? "approved" : "declined") +
        " 15%. The decision is logged against RF-104. Sales can now release this quote.",
      ["Release quotation", 6],
    ],
    [
      "Complaint escalated",
      "Aina · “The installation date on my quote is wrong.”",
      "Complaint C-18 opened. Automated follow-ups paused. The service lead received the conversation and quotation for review.",
      ["View management report", 7],
    ],
    [
      "Management report",
      "RF-104 · Tuesday at " +
        slot +
        " · RM " +
        (approved ? "3,400" : "4,000") +
        " quoted",
      "1 lead • 1 visit • 1 quote. Manager " +
        (approved ? "approved" : "declined") +
        " the exception. One complaint remains open with the service lead.",
      ["Try another decision", 4],
      ["Start again", 0],
    ],
  ];

  const [title, message, record, ...choices] = steps[index];
  function advance(next: number, label: string, i: number) {
    if (index === 1) book(label);
    if (index === 4) decide(i === 0);
    go(next);
    requestAnimationFrame(() => stage.current?.focus({ preventScroll: true }));
  }
  return (
    <div className="sim" id="sim">
      <div className="step">
        <strong>WhatsApp + CRM</strong>
        <span className="num">{index + 1} / 8</span>
        <button onClick={() => go(0)}>↺ Restart</button>
      </div>
      <div aria-live="polite">
        <h3 ref={stage} tabIndex={-1}>
          {title}
        </h3>
        <blockquote>{message}</blockquote>
        <p id="record">{record}</p>
      </div>
      <div key={index} id="choices" className="flex flex-wrap gap-2">
        {choices.map(([label, n], i) => (
          <button
            key={label}
            className={i ? "" : "btn"}
            onClick={() => advance(n, label, i)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [open, setOpen] = useState(false),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null),
    privacy = useRef<HTMLDetailsElement>(null),
    start = useRef(0);
  useEffect(() => {
    start.current = Date.now();
    const reveal = () => {
      if (location.hash === "#privacy" && privacy.current)
        privacy.current.open = true;
    };
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape" && document.querySelector("nav.open")) {
        setOpen(false);
        document.getElementById("menu")?.focus();
      }
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("hashchange", reveal);
      window.removeEventListener("keydown", close);
    };
  }, []);
  useEffect(() => {
    if (open) document.querySelector<HTMLAnchorElement>("nav a")?.focus();
  }, [open]);
  function navigate(e: MouseEvent) {
    const a = (e.target as Element).closest("a");
    if (!a) return;
    setOpen(false);
    if (a.hash === "#privacy" && privacy.current) privacy.current.open = true;
    if (a.hash === "#contact" && form.current) {
      const selects = form.current.querySelectorAll("select");
      selects[0].selectedIndex = Number(a.dataset.intent || 0);
      selects[1].selectedIndex =
        a.dataset.intent === "2" ? 3 : Number(a.dataset.service || 0);
    }
    window.dispatchEvent(
      new CustomEvent("replyflow:navigation", { detail: a.hash }),
    );
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new URLSearchParams();
    new FormData(e.currentTarget).forEach((v, k) => data.set(k, String(v)));
    if ((data.get("details") || "").trim().length < 10) {
      setStatus("Please describe the project in at least ten characters.");
      return;
    }
    data.set("elapsed", String(Date.now() - start.current));
    setBusy(true);
    setStatus("Sending…");
    const controller = new AbortController(),
      timer = setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch(
        "https://woolly-mediumblue-frog-03.hostingersite.com/webhook/replyflow-project-v1",
        {
          method: "POST",
          body: data,
          signal: controller.signal,
          credentials: "omit",
        },
      );
      if (!res.ok || (await res.json()).received !== true) throw Error();
      form.current?.reset();
      setStatus("Enquiry received. We’ll follow up by email.");
    } catch {
      setStatus(
        "We couldn’t confirm receipt. Your details are still here. Please try again in a moment.",
      );
    } finally {
      clearTimeout(timer);
      setBusy(false);
    }
  }
  return (
    <div onClick={navigate}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header>
        <div className="wrap bar flex items-center justify-between">
          <a className="brand" href="#home">
            <svg viewBox="0 0 44 42" aria-hidden="true">
              <path
                fill="#007968"
                d="M1 36 14 6h22a7 7 0 0 1 6.4 10L38 26H26l4-9H21l-8 19Z"
              />
              <path fill="#102d2d" d="M18 36 24 22l13 14Z" />
            </svg>
            ReplyFlow
          </a>
          <nav id="nav" className={open ? "open" : ""}>
            <a href="#services">Services</a>
            <a href="#solutions">Solutions</a>
            <a href="#approach">Our approach</a>
            <a href="#about">About</a>
          </nav>
          <a className="btn transition-colors duration-200" href="#contact">
            Discuss a project <span>↗</span>
          </a>
          <button
            id="menu"
            aria-label="Menu"
            aria-controls="nav"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? "×" : "☰"}
          </button>
        </div>
      </header>
      <main id="main">
        <section className="wrap hero">
          <div>
            <div className="label">Business transformation · Malaysia</div>
            <h1>
              Better processes.
              <br />
              <em>Better software.</em>
            </h1>
            <p>
              Before we build custom software or automate a task with AI, we sit
              down with your team to understand how the work gets done and who
              signs it off.
            </p>
            <div className="actions">
              <a
                className="btn transition-colors duration-200"
                href="#contact"
                data-intent="1"
              >
                Book a consultation <span>↗</span>
              </a>
              <a className="play" href="#solutions">
                Try the demo
              </a>
            </div>
          </div>
          <Emerald />
        </section>
        <section className="panel" id="services">
          <div className="wrap split grid">
            <div>
              <div className="label">Our services</div>
              <h2>Where we can help</h2>
            </div>
            <div>
              <details id="service0" open>
                <summary>
                  <span className="num">01</span>Business process transformation
                </summary>
                <p>
                  We follow a piece of work from start to finish, such as a
                  purchase request that needs three signatures. Together, we map
                  the handovers, identify duplicate checks and agree on a
                  simpler process.
                </p>
                <p>
                  <a href="#contact" data-service="1">
                    Discuss this with us ↗
                  </a>
                </p>
              </details>
              <details id="service1">
                <summary>
                  <span className="num">02</span>AI governance & risk management
                </summary>
                <p>
                  Can an AI assistant quote a price? Can it offer a refund? We
                  review your policies, regulatory obligations and approval
                  limits to decide what AI can do and when a person must step
                  in.
                </p>
                <p>
                  <a href="#contact" data-service="2">
                    Discuss this with us ↗
                  </a>
                </p>
              </details>
              <details id="service2">
                <summary>
                  <span className="num">03</span>Intelligent automation
                </summary>
                <p>
                  When a customer asks for a visit on WhatsApp, your team
                  shouldn’t have to copy the same details into three systems. We
                  connect the conversation to your CRM, booking calendar and
                  follow-up process.
                </p>
                <p>
                  <a href="#contact" data-service="3">
                    Discuss this with us ↗
                  </a>
                </p>
              </details>
              <details id="service3">
                <summary>
                  <span className="num">04</span>Custom software development
                </summary>
                <p>
                  We build CRMs, dashboards and internal applications around the
                  way each team works. A salesperson might need to revise a
                  quote, while a manager needs to see the reason for the change
                  before approving it.
                </p>
                <p>
                  <a href="#contact" data-service="4">
                    Discuss this with us ↗
                  </a>
                </p>
              </details>
              <details id="service4">
                <summary>
                  <span className="num">05</span>Continuous monitoring &
                  assurance
                </summary>
                <p>
                  We monitor system performance and investigate exceptions, such
                  as bookings that never reach the calendar. When your approval
                  rules change, we update the software and test those controls
                  again.
                </p>
                <p>
                  <a href="#contact" data-service="5">
                    Discuss this with us ↗
                  </a>
                </p>
              </details>
            </div>
          </div>
        </section>
        <section className="panel dark" id="solutions">
          <div className="wrap split grid">
            <div>
              <div className="label">WhatsApp CRM demo</div>
              <h2>Who can approve a 15% discount?</h2>
              <p>
                Aina asks for 15% off a quote of RM4,000. Her sales rep can
                approve 5%. Follow the conversation, make the manager’s decision
                and see the quote Aina receives.
              </p>
              <a className="under" href="#contact" data-intent="2">
                Request a demonstration ↗
              </a>
              <p>
                <small>
                  This is a fictional example. The demo sends no messages and
                  makes no bookings.
                </small>
              </p>
            </div>
            <Demo />
          </div>
        </section>
        <section className="panel" id="approach">
          <div className="wrap split grid">
            <div>
              <div className="label">Our approach</div>
              <h2>How a project works</h2>
              <p>
                No process assessment, no development.
                <br />
                <br />
                No control validation, no production deployment.
              </p>
            </div>
            <div>
              <div className="step">
                <b className="num">01</b>Gather requirements with your team
              </div>
              <div className="step">
                <b className="num">02</b>Map the existing business process
              </div>
              <div className="step">
                <b className="num">03</b>Assess risks, governance and controls
              </div>
              <div className="step">
                <b className="num">04</b>Propose a simpler process
              </div>
              <div className="step">
                <b className="num">05</b>Get your validation and approval
              </div>
              <div className="step">
                <b className="num">06</b>Design and build the solution
              </div>
              <div className="step">
                <b className="num">07</b>Conduct independent review and testing
              </div>
              <div className="step">
                <b className="num">08</b>Run user acceptance testing with your
                team
              </div>
              <div className="step">
                <b className="num">09</b>Deploy the approved release to
                production
              </div>
              <div className="step">
                <b className="num">10</b>Monitor performance and improve
                controls
              </div>
            </div>
          </div>
        </section>
        <section id="about" className="panel dark">
          <div className="wrap split grid">
            <div>
              <div className="label">About ReplyFlow</div>
              <h2>Governed software engineering</h2>
            </div>
            <p>
              ReplyFlow works with Malaysian businesses on the practical
              questions behind a software project. We bring the people who run
              the process together with those responsible for risk and
              technology. They agree on the rules, then we build and test them
              in the software.
            </p>
          </div>
        </section>
        <section className="panel" id="contact">
          <div className="wrap split grid">
            <div>
              <div className="label">Contact ReplyFlow · Malaysia</div>
              <h2>Discuss your project</h2>
              <p>
                Which part of your day still involves chasing approvals or
                copying information by hand? Tell us about it and we’ll email
                you to arrange a conversation.
              </p>
            </div>
            <form ref={form} id="enquiry" method="post" onSubmit={submit}>
              <label>
                Your name
                <input
                  name="person"
                  required
                  maxLength={80}
                  autoComplete="name"
                  pattern=".*\S.*"
                />
              </label>
              <label>
                Business email
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={160}
                  pattern=".+@.+\..+"
                />
              </label>
              <label>
                How can we help?
                <select name="intent">
                  <option>Discuss a project</option>
                  <option>Book a consultation</option>
                  <option>Request a demonstration</option>
                </select>
              </label>
              <label>
                Service
                <select name="service">
                  <option>Help me choose</option>
                  <option>Process assessment and optimisation</option>
                  <option>AI governance and risk</option>
                  <option>Intelligent automation</option>
                  <option>Custom software</option>
                  <option>Monitoring and assurance</option>
                </select>
              </label>
              <label>
                Project details
                <textarea
                  name="details"
                  rows={4}
                  required
                  minLength={10}
                  maxLength={1600}
                  placeholder="What would you like to improve? Please leave out confidential or sensitive data."
                ></textarea>
              </label>
              <label className="trap" aria-hidden="true">
                Leave empty
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
              <label>
                <input type="checkbox" required name="consent" />I agree to
                ReplyFlow using my details to respond to this enquiry as
                described in the <a href="#privacy">privacy notice</a>.
              </label>
              <button
                disabled={busy}
                type="submit"
                className="btn transition-colors duration-200"
              >
                Send enquiry <span>↗</span>
              </button>
              <p role="status" id="status">
                {status}
              </p>
            </form>
          </div>
        </section>
      </main>
      <details ref={privacy} className="wrap" id="privacy">
        <summary>Privacy notice</summary>
        <p>
          ReplyFlow uses your name, email, service selection and message to
          assess your request, arrange meetings and respond. These fields are
          needed for an enquiry. Please omit sensitive data. We do not enrol you
          in marketing.
        </p>
        <p>
          GitHub Pages hosts this site. Hostinger hosts our n8n enquiry workflow
          and inbox. Providers may process technical logs, including IP
          addresses, outside Malaysia. This site sets no advertising cookies or
          third-party analytics. The demo runs locally.
        </p>
        <p>
          We keep enquiries for follow-up and related business records while
          needed. To request access, correction or deletion, or to withdraw
          consent, use the <a href="#contact">contact form</a> with the same
          email and describe your request. We may need to verify your identity.
        </p>
      </details>
      <footer className="wrap">
        <strong>ReplyFlow</strong>
        <small>© 2026 ReplyFlow · Malaysia</small>
        <a href="#privacy">Privacy</a>
        <a href="#home">Back to top ↑</a>
      </footer>
    </div>
  );
}
