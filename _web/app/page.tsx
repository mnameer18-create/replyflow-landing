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

type Frame = [string, string, string, string, string, string];
type Story = { name: string; service: number; scenes: Frame[] };
const stories: Story[] = [
  {
    name: "WhatsApp CRM",
    service: 3,
    scenes: [
      [
        "WhatsApp",
        "Aina needs a site visit",
        "“Could someone come by to quote for an office installation?”",
        "Aina Rahman",
        "New enquiry",
        "The CRM checks for a matching customer record.",
      ],
      [
        "Sales desk",
        "A lead is registered",
        "The CRM finds no previous record for Aina and assigns her enquiry to Sales.",
        "Lead RF-104",
        "Assigned",
        "The salesperson gets the original conversation.",
      ],
      [
        "Calendar",
        "Tuesday works for Aina",
        "“Your site visit is confirmed for Tuesday at 10 am.”",
        "Tuesday · 10 am",
        "Booked",
        "The calendar reserves the slot and schedules a reminder.",
      ],
      [
        "Quotation",
        "Aina asks for 15% off",
        "After the visit, Sales prepares a quote for RM4,000. Aina asks for a RM600 discount.",
        "RM4,000",
        "Draft",
        "The CRM checks the salesperson’s approval limit.",
      ],
      [
        "Approval limits",
        "The quote goes on hold",
        "Sales can approve up to 5%. The CRM sends the request to the sales manager.",
        "5% limit",
        "15% requested",
        "Aina receives no revised price until someone authorised signs off.",
      ],
      [
        "Manager review",
        "The manager approves",
        "The CRM records who approved the RM600 discount and when.",
        "RM3,400",
        "Approved",
        "Sales releases the revised quote to Aina.",
      ],
      [
        "Customer care",
        "Aina spots a wrong date",
        "“The installation date on my quote is wrong. Can you check it?”",
        "Case C-18",
        "Escalated",
        "The service lead gets the quote and chat. Follow-ups pause.",
      ],
      [
        "Management report",
        "One case still needs attention",
        "The manager can see the full history, from the first message to the discount decision.",
        "1 quote · RM3,400",
        "1 open case",
        "The service lead owns the date correction.",
      ],
    ],
  },
  {
    name: "Invoice matching",
    service: 1,
    scenes: [
      [
        "Accounts payable",
        "An invoice arrives",
        "Finance receives an invoice for 120 chairs. The purchase order also lists 120.",
        "Invoice 884",
        "RM12,000",
        "The system looks for the warehouse delivery record.",
      ],
      [
        "Delivery check",
        "Only 100 chairs arrived",
        "The supplier billed for 20 chairs the warehouse has yet to receive.",
        "120 billed",
        "100 received",
        "Finance puts the payment on hold and asks Purchasing to investigate.",
      ],
      [
        "Purchasing",
        "A corrected invoice arrives",
        "The supplier agrees to bill for the remaining chairs after delivery.",
        "Invoice 884A",
        "RM10,000",
        "The new invoice matches the order price and the quantity received.",
      ],
      [
        "Finance review",
        "Finance has the final say",
        "An authorised finance manager checks the corrected invoice and delivery note.",
        "RM10,000",
        "Approved",
        "The invoice enters the payment queue with both versions on file.",
      ],
    ],
  },
  {
    name: "Employee onboarding",
    service: 4,
    scenes: [
      [
        "People operations",
        "Nadia joins on Monday",
        "HR confirms Nadia’s start date and team. An onboarding checklist goes to her manager.",
        "Nadia · Sales",
        "New starter",
        "IT receives a laptop request. System access needs approval.",
      ],
      [
        "Access review",
        "Which records can Nadia see?",
        "Her manager requests access to her own sales region. Payroll and pricing controls remain restricted.",
        "Sales CRM",
        "Pending review",
        "The request goes to the CRM owner.",
      ],
      [
        "IT service desk",
        "The owner confirms access",
        "IT receives approval for the regional sales role and prepares the account.",
        "Regional sales",
        "Approved",
        "Access starts on Nadia’s first day.",
      ],
      [
        "First day",
        "One task remains",
        "Nadia can sign in. HR sees that equipment collection still needs her signature.",
        "3 of 4 tasks",
        "Laptop pending",
        "The checklist stays open until Nadia confirms collection.",
      ],
    ],
  },
  {
    name: "AI customer support",
    service: 2,
    scenes: [
      [
        "Customer chat",
        "A parcel arrives damaged",
        "“The box arrived crushed. Can I get my money back?”",
        "Order 207",
        "New message",
        "The assistant checks the approved returns policy.",
      ],
      [
        "Policy check",
        "The assistant asks for evidence",
        "“Please upload a photo of the damage using the secure link in your order.”",
        "Returns policy",
        "Photo needed",
        "The assistant can collect information. Only a supervisor can approve refunds.",
      ],
      [
        "Human review",
        "A supervisor checks the claim",
        "The supervisor reviews the photo, order history and policy before approving a refund.",
        "RM180",
        "Approved",
        "The decision is recorded against the order.",
      ],
      [
        "Customer chat",
        "The customer gets an answer",
        "“Your RM180 refund has been approved. We’ll email you when it’s processed.”",
        "Order 207",
        "Customer updated",
        "Finance receives the approved request for processing.",
      ],
    ],
  },
  {
    name: "Management reporting",
    service: 5,
    scenes: [
      [
        "Operations",
        "Three branches report in",
        "The dashboard combines daily case records from Kuala Lumpur, Penang and Johor Bahru.",
        "48 cases",
        "3 branches",
        "Each branch uses the same definition of overdue.",
      ],
      [
        "Exception review",
        "Four cases are overdue",
        "Three cases lack documents. One has been waiting for approval for two days.",
        "4 overdue",
        "1 approval delay",
        "The manager opens the oldest case.",
      ],
      [
        "Escalation",
        "A decision needs a new owner",
        "The usual approver is away. The system checks the authorised deputy list before reassigning the case.",
        "Case 31",
        "Reassigned",
        "The original due date stays visible.",
      ],
      [
        "Management report",
        "The deputy clears the case",
        "The dashboard updates after the deputy records a decision. Three document checks remain overdue.",
        "3 overdue",
        "1 resolved",
        "Managers can open the decision history from the report.",
      ],
    ],
  },
];
const routes = [
  [
    "Aina|WhatsApp|CRM",
    "CRM|RF-104|Sales",
    "Aina|Calendar|Reminder",
    "Sales|Quote|Aina",
    "Sales|5% limit|Manager",
    "Manager|RM3,400|Aina",
    "Aina|Case C-18|Service lead",
    "Sales|Report|Manager",
  ],
  [
    "Supplier|Invoice|Finance",
    "Warehouse|Mismatch|Purchasing",
    "Supplier|Correction|Finance",
    "Manager|Approval|Payments",
  ],
  [
    "HR|Checklist|Manager",
    "Manager|Access|CRM owner",
    "CRM owner|Approval|IT",
    "Nadia|Checklist|HR",
  ],
  [
    "Customer|AI assistant|Policy",
    "AI assistant|Photo|Customer",
    "AI assistant|Review|Supervisor",
    "Supervisor|Refund|Finance",
  ],
  [
    "Branches|Data check|Dashboard",
    "Dashboard|4 overdue|Manager",
    "Manager|Authority|Deputy",
    "Deputy|Decision|Report",
  ],
];
function Handoff({
  which,
  step,
  t,
}: {
  which: number;
  step: number;
  t: number;
}) {
  const points = routes[which][step].split("|");
  const paths = [
    "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 7 0 0 1 16 0",
    "M6 3H18V21H6ZM9 8H15M9 12H15M9 16H12",
    "M4 12l5 5L20 6",
    "M12 3 22 21H2ZM12 10V14M12 17V18",
    "M3 4H21V17H10L5 21V17H3ZM7 10H17",
    "M4 20V11H7V20ZM11 20V4H14V20ZM18 20V8H21V20Z",
  ];
  const warning = /limit|Mismatch|Review|overdue|Authority/.test(points[1]);
  return (
    <div className="relay" aria-hidden="true">
      {points.map((p, i) => {
        const active = t >= i * 1.9;
        const icon =
          i === 1 && warning
            ? 3
            : /WhatsApp|AI assistant/.test(p)
              ? 4
              : /Report|Dashboard/.test(p)
                ? 5
                : /Sales|Aina|Finance|lead|Manager|Deputy|HR|Nadia|Supervisor|owner|Supplier|Customer|Purchasing|IT/.test(
                      p,
                    )
                  ? 0
                  : /Decision|Approval|RM|Reminder|Refund/.test(p)
                    ? 2
                    : 1;
        return (
          <div
            className={
              "hop " +
              (active ? "lit " : "") +
              (i === 1 && warning ? "hold" : "")
            }
            key={i}
          >
            {i < 2 && (
              <div className="wire">
                <i
                  style={{
                    transform:
                      "scaleX(" +
                      Math.max(0, Math.min(1, (t - i * 1.9 - 0.35) / 1.55)) +
                      ")",
                  }}
                />
              </div>
            )}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={paths[icon]} />
            </svg>
            {p}
          </div>
        );
      })}
    </div>
  );
}

function Solutions() {
  const [which, choose] = useState(0),
    [playing, play] = useState(false),
    [time, seek] = useState(0),
    [manual, interact] = useState(false);
  const player = useRef<HTMLDivElement>(null);
  const story = stories[which],
    duration = story.scenes.length * 6,
    step = Math.min(story.scenes.length - 1, Math.floor(time / 6));
  const [area, headline, caption, metric, state, note] = story.scenes[step];
  const ended = time >= duration;
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now(),
        dt = (now - last) / 1000;
      last = now;
      if (!document.hidden) seek((t) => Math.min(duration, t + dt));
    }, 100);
    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) play(false);
    });
    if (player.current) obs.observe(player.current);
    return () => {
      clearInterval(timer);
      obs.disconnect();
    };
  }, [playing, duration]);
  useEffect(() => {
    if (ended) play(false);
  }, [ended]);
  function select(i: number) {
    choose(i);
    play(false);
    seek(0);
    interact(false);
  }
  const stamp = (s: number) => "0:" + String(Math.floor(s)).padStart(2, "0");
  return (
    <section id="solutions" className="panel dark">
      <div className="wrap split grid">
        <div>
          <div className="label">Solutions</div>
          <h2>See how it works</h2>
          <div className="switches" role="group" aria-label="Choose a solution">
            {stories.map((s, i) => (
              <button
                key={s.name}
                aria-pressed={i === which}
                onClick={() => select(i)}
              >
                <span>0{i + 1}</span>
                {s.name}
                <span aria-hidden="true">{which === i ? "→" : ""}</span>
              </button>
            ))}
          </div>
        </div>
        <div ref={player} className="playerWrap">
          {manual ? (
            <Demo />
          ) : (
            <div
              className="screen"
              role="region"
              aria-label={story.name + " walkthrough"}
            >
              <div className="screenTop">
                <strong>ReplyFlow</strong>
                <span>{story.name}</span>
              </div>
              <div
                className="scene"
                key={which + "-" + step}
                aria-live={playing ? "off" : "polite"}
              >
                <div className="sceneMeta">
                  <strong>{area}</strong>
                  <span>
                    0{step + 1} / 0{story.scenes.length}
                  </span>
                </div>
                <h3>{headline}</h3>
                <p>{caption}</p>
                <Handoff which={which} step={step} t={time - 6 * step} />
                <div
                  className={
                    "metric " +
                    (/hold|pending|requested|Escalated|delay|needed/i.test(
                      state,
                    )
                      ? "review"
                      : "")
                  }
                >
                  <div>
                    <b>{metric}</b>
                    <strong>{state}</strong>
                  </div>
                  {which === 0 && step === 4 ? (
                    <div className="limit" aria-hidden="true">
                      <i />
                      <b />
                    </div>
                  ) : null}
                </div>
                <p className="outcome">{note}</p>
              </div>
              <div className="transport">
                <button
                  className="watch"
                  onClick={() => {
                    if (ended) seek(0);
                    if (!playing)
                      player.current
                        ?.querySelector(".screen")
                        ?.scrollIntoView({ block: "nearest" });
                    play(!playing || ended);
                  }}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 16 16"
                    aria-hidden="true"
                  >
                    <path
                      fill="currentColor"
                      d={
                        playing
                          ? "M3 2h4v12H3zM10 2h4v12h-4z"
                          : "M3 1L15 8L3 15Z"
                      }
                    />
                  </svg>
                  {ended
                    ? "Replay"
                    : playing
                      ? "Pause"
                      : time
                        ? "Resume"
                        : "Play demo"}
                </button>
                <input
                  type="range"
                  aria-label="Demo position"
                  min={0}
                  max={duration}
                  step={0.1}
                  value={time}
                  aria-valuetext={stamp(time) + " of " + stamp(duration)}
                  onChange={(e) => seek(Number(e.currentTarget.value))}
                />
                <span>
                  {stamp(time)} / {stamp(duration)}
                </span>
              </div>
            </div>
          )}
          <div className="filmLinks">
            {which === 0 && (
              <button
                onClick={() => {
                  play(false);
                  seek(0);
                  interact(!manual);
                }}
              >
                {manual ? "Watch walkthrough" : "Try it yourself"}
              </button>
            )}
            <a href="#contact" data-intent="2" data-service={story.service}>
              Request a demonstration ↗
            </a>
          </div>
          <small>
            Illustrative scenarios with fictional data. No transactions or
            messages are sent.
          </small>
        </div>
      </div>
      <style>{`
 #solutions .split{align-items:start}
 .switches{border-top:1px solid #ffffff38}
 .switches button{display:flex;width:100%;gap:17px;align-items:center;border-bottom:1px solid #ffffff38;font-size:clamp(17px,1.42vw,24px);padding:16px 0;text-align:left;color:#d1ded9;letter-spacing:-.02em}
 .switches button[aria-pressed=true]{color:#9bf0d5;font-weight:bold}
 .switches span:first-child{font:13px monospace;opacity:.86}.switches span:last-child{margin-left:auto}
 .screen{color:var(--ink);border-radius:10px;overflow:hidden;background:var(--paper)}
 .screenTop,.sceneMeta,.metric>div,.filmLinks,.transport{display:flex;align-items:center;justify-content:space-between;gap:14px}
 .screenTop,.transport{padding:16px 6%;background:#e8efeb;font-size:15px}
 .screenTop strong{font-size:21px;letter-spacing:-1px}.screenTop span{text-align:right}
 
 .relay{display:flex;width:100%;margin:22px auto 0}
 .hop{display:flex;align-items:center;flex-direction:column;position:relative;width:33.333%;font-size:14px;line-height:1.3;color:#496963;text-align:center}
 .hop svg{position:relative;width:44px;height:44px;padding:10px;border:1px solid #b9cdc7;background:var(--paper);border-radius:50%;margin-bottom:7px}
 .hop.lit svg{color:white;background:#006f5c;border-color:#006f5c}
 .hop.hold.lit svg{background:#975407;border-color:#975407}
 .wire{height:2px;position:absolute;left:calc(50% + 22px);top:21px;width:calc(100% - 44px);background:#d1ded8}
 .wire i{display:block;height:100%;background:#00826b;transform-origin:left}
 @media(prefers-reduced-motion:no-preference){.wire i{transition:transform .11s linear}.hop svg{transition:background .25s,color .25s}}
 @media(prefers-reduced-motion:reduce){.wire i{display:none}}
 @media(max-width:600px){.hop{font-size:12px}.relay{margin-top:16px}}
 .scene{padding:4% 6%;min-height:430px}
 @media(min-width:1500px){.scene{min-height:480px}}
 
 .sceneMeta{color:#006555;font-size:13px;text-transform:uppercase;letter-spacing:.075em}
 .scene h3{margin:15px 0 12px;line-height:1.12}
 .screen p{color:#344d4b;font-size:clamp(16px,1.24vw,20px);max-width:none}
 .metric{padding:17px 20px;background:#dbefe5;margin:20px 0;border-left:3px solid var(--green);color:#075548}
 .metric.review{background:#fff0d7;border-color:#ab6910;color:#744207}
 .metric b{font-size:clamp(18px,1.6vw,26px);letter-spacing:-.03em}.metric strong{text-align:right;font-size:15px}
 .metric .limit{display:block;position:relative;height:6px;background:#ead4af;margin:15px 0 3px}
 .limit i,.limit b{display:block;position:absolute;height:100%;width:33.333%;background:#006555}
 .limit b{background:#b57213;width:66.667%;left:33.333%}
 .screen .outcome{font-size:16px}
 .transport{font-size:13px;font-variant-numeric:tabular-nums;white-space:nowrap}
 .transport input{padding:0;cursor:pointer;height:32px;margin:0;min-width:35px;accent-color:#007568}
 .transport .watch{color:white;background:var(--green);display:flex;align-items:center;justify-content:center;width:124px;flex:none;gap:9px;min-height:44px;border-radius:5px;font-size:15px;font-weight:bold}
 .transport .watch:hover{background:var(--ink);color:white}
 .filmLinks{margin:20px 0 12px;flex-wrap:wrap}
 .filmLinks button,.filmLinks a{text-decoration:underline;text-underline-offset:5px}
 .playerWrap>small{font-size:13px;color:#c3d8d3}
 #approach .step{position:relative}
 @media(prefers-reduced-motion:no-preference){
 .scene h3,.scene p,.scene .metric{animation:slideIn .45s both}
 .scene p{animation-delay:.1s}.scene .metric{animation-delay:.24s}.scene .outcome{animation-delay:.45s}
 .metric .limit b{transform-origin:left;animation:grow 1.15s .55s both}
 @keyframes slideIn{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:none}}
 @keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
 @supports(animation-timeline:view()){
 #approach .step:after{content:"";position:absolute;left:0;bottom:-1px;width:100%;height:1px;background:var(--green);transform-origin:left;animation:grow linear both;animation-timeline:view();animation-range:entry 0% cover 34%}
 }}
 @media(max-width:920px){.switches{display:flex;gap:8px;flex-wrap:wrap;border:0}.switches button{width:auto;border:1px solid #ffffff50;padding:9px 11px;border-radius:4px;font-size:15px}.switches button[aria-pressed=true]{background:#d2f1e6;color:var(--ink)}.switches span{display:none}.playerWrap{margin-top:24px}}
 @media(max-width:600px){.scene{min-height:445px;padding:18px 5%}.scene h3{font-size:25px}.metric{padding:14px 12px}.metric strong,.sceneMeta{font-size:13px}.transport{gap:8px;padding:12px 4%;font-size:12px}.transport .watch{width:100px;gap:5px;font-size:13px}.screenTop{font-size:14px}.filmLinks{font-size:14px;gap:12px}.screenTop strong{font-size:18px}.switches{gap:6px}.switches button{font-size:14px;padding:9px}}
 `}</style>
    </section>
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
      selects[1].selectedIndex = Number(a.dataset.service || 0);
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
                Watch demos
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
        <Solutions />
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
