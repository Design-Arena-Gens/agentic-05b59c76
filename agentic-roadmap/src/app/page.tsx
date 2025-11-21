"use client";

import { useMemo, useState } from "react";
import styles from "./page.module.css";

type LearningPace = "steady" | "intensive" | "flexible";

type LearnerProfile = {
  experience: string;
  codingConfidence: "new" | "some" | "comfortable";
  aiExposure: "none" | "intro" | "projects";
  roboticsExposure: "none" | "basic" | "hands-on";
  preferredRoles: string[];
  learningPace: LearningPace;
  weeklyHours: number;
  longTermGoal: string;
};

type PhasePlan = {
  key: string;
  title: string;
  duration: string;
  summary: string;
  priorities: string[];
  stack: string[];
  milestones: string[];
  realWorld: string[];
  specialization: string[];
};

type WeeklyPlan = {
  foundation: number;
  projects: number;
  review: number;
  career: number;
};

const roleOptions = [
  "Full-Stack Engineer",
  "Machine Learning Engineer",
  "AI Product Engineer",
  "Robotics Engineer",
  "Technical Mentor / Lead",
];

const defaultProfile: LearnerProfile = {
  experience: "Transitioning from a non-technical background, comfortable with math and logic.",
  codingConfidence: "new",
  aiExposure: "none",
  roboticsExposure: "none",
  preferredRoles: ["Full-Stack Engineer", "Machine Learning Engineer"],
  learningPace: "steady",
  weeklyHours: 12,
  longTermGoal:
    "Become a job-ready engineer who can ship full-stack products infused with AI and understand how to bring robotics projects to life within 18 months.",
};

const preferredRoleStacks: Record<string, string[]> = {
  "Full-Stack Engineer": [
    "TypeScript",
    "Next.js",
    "Node.js",
    "Prisma",
    "PostgreSQL",
    "Testing (Playwright, Vitest)",
    "Deployments on Vercel",
  ],
  "Machine Learning Engineer": [
    "Python",
    "NumPy, Pandas",
    "TensorFlow / PyTorch",
    "ML Ops (Weights & Biases, MLflow)",
    "Vector Databases",
    "Prompt Engineering",
  ],
  "AI Product Engineer": [
    "Product Thinking",
    "LLM APIs (OpenAI, Anthropic)",
    "LangChain / LlamaIndex",
    "UX for AI",
    "Experimentation & A/B testing",
    "Ethics & Responsible AI",
  ],
  "Robotics Engineer": [
    "Modern C++",
    "ROS2",
    "Embedded Linux",
    "Perception (OpenCV, Depth sensors)",
    "Control Systems",
    "Simulation (Gazebo, Isaac Sim)",
  ],
  "Technical Mentor / Lead": [
    "System Design",
    "Team Coaching",
    "Interviewing",
    "Curriculum Design",
    "Engineering Management",
    "Feedback Culture",
  ],
};

const paceLegend: Record<LearningPace, string> = {
  steady: "Balanced pace that maintains depth while avoiding burnout.",
  intensive: "Aggressive pace with stacked commitments and accelerated milestones.",
  flexible: "Adaptive pace with buffer time for reflection and deeper exploration.",
};

function clampHours(hours: number) {
  if (Number.isNaN(hours)) return 1;
  return Math.min(Math.max(hours, 4), 60);
}

function computeWeeklyPlan(profile: LearnerProfile): WeeklyPlan {
  const hours = clampHours(profile.weeklyHours);
  const intensityBoost = profile.learningPace === "intensive" ? 1.1 : profile.learningPace === "flexible" ? 0.9 : 1;
  const adjustedHours = Math.round(hours * intensityBoost);

  const baseFoundation = 0.38;
  const baseProjects = 0.32;
  const baseReview = 0.18;
  const baseCareer = 0.12;

  const roboticsBias = profile.preferredRoles.includes("Robotics Engineer") ? 0.05 : 0;
  const aiBias = profile.preferredRoles.some((role) => role.includes("AI") || role.includes("Machine"))
    ? 0.04
    : 0;

  const foundationShare = baseFoundation + aiBias;
  const projectShare = baseProjects + roboticsBias;
  const reviewShare = baseReview;
  const careerShare = baseCareer;

  const totalShare = foundationShare + projectShare + reviewShare + careerShare;

  return {
    foundation: Math.round((foundationShare / totalShare) * adjustedHours),
    projects: Math.round((projectShare / totalShare) * adjustedHours),
    review: Math.max(2, Math.round((reviewShare / totalShare) * adjustedHours)),
    career: Math.max(2, Math.round((careerShare / totalShare) * adjustedHours)),
  };
}

function getDuration(weeks: number) {
  const months = weeks / 4;
  if (months < 3) return `${weeks} weeks`;
  if (months < 6) return `${months.toFixed(1)} months`;
  return `${Math.round(months)} months`;
}

function generateRoadmap(profile: LearnerProfile): PhasePlan[] {
  const hours = clampHours(profile.weeklyHours);
  let paceFactor = 1;
  if (hours >= 25) paceFactor *= 0.82;
  if (hours >= 35) paceFactor *= 0.72;
  if (hours <= 10) paceFactor *= 1.2;
  if (hours <= 6) paceFactor *= 1.35;
  if (profile.learningPace === "intensive") paceFactor *= 0.85;
  if (profile.learningPace === "flexible") paceFactor *= 1.1;

  const aiWeight = profile.aiExposure === "projects" ? 0.85 : profile.aiExposure === "intro" ? 1 : 1.15;
  const roboticsWeight =
    profile.preferredRoles.includes("Robotics Engineer") || profile.roboticsExposure !== "none" ? 1.05 : 0.85;

  const durations = {
    foundation: Math.max(10, Math.round(14 * paceFactor)),
    intermediate: Math.max(12, Math.round(18 * paceFactor * aiWeight)),
    advanced: Math.max(14, Math.round(20 * paceFactor * roboticsWeight)),
    expert: Math.max(16, Math.round(24 * paceFactor)),
  };

  const specializationFocus = Array.from(
    new Set(
      profile.preferredRoles
        .flatMap((role) => preferredRoleStacks[role] ?? [])
        .concat(
          profile.codingConfidence === "new" ? ["Problem Solving Fundamentals", "Version Control mastery"] : [],
        ),
    ),
  );

  const roboticsEmphasis = profile.preferredRoles.includes("Robotics Engineer") || profile.roboticsExposure !== "none";
  const aiEmphasis = profile.preferredRoles.some((role) => role.includes("AI") || role.includes("Machine"));

  return [
    {
      key: "foundation",
      title: "Beginner → Foundation",
      duration: getDuration(durations.foundation),
      summary:
        "Build a resilient baseline: computational thinking, modern web foundations, and Python fundamentals that unlock both software and AI fluency.",
      priorities: [
        "Grasp core programming constructs using TypeScript and Python side-by-side.",
        "Adopt disciplined learning routines with spaced repetition and deliberate practice.",
        "Start a public learning log (blog/LinkedIn) to track momentum and signal growth.",
      ],
      stack: [
        "TypeScript basics with Next.js routing & layouts",
        "Python notebooks with Jupyter & VS Code",
        "Git and GitHub workflow (feature branches, PRs)",
        "Testing mindset with Vitest + Playwright smoke tests",
      ],
      milestones: [
        "Implement 20+ coding kata covering arrays, recursion, and state management.",
        "Ship a personal knowledge base using Next.js + Markdown with deployment on Vercel.",
        "Complete an end-to-end Python data story: ingest → clean → visualize using Pandas + Plotly.",
      ],
      realWorld: [
        "Shadow open-source issues labeled `good first issue` to understand expectations.",
        "Join 2 tech communities (local meetups, Discord) and schedule bi-weekly accountability syncs.",
        "Set up a second-brain workflow using Notion/Obsidian for knowledge capture.",
      ],
      specialization: specializationFocus.slice(0, 6),
    },
    {
      key: "intermediate",
      title: "Intermediate → Systems & AI",
      duration: getDuration(durations.intermediate),
      summary:
        "Translate foundations into job-ready projects. Layer in production-grade web skills and structured ML literacy while building portfolio artifacts.",
      priorities: [
        "Master data modeling and backend APIs with Next.js App Router, Prisma, and Postgres.",
        "Develop ML intuition: supervised learning, model evaluation, feature engineering.",
        "Strengthen collaboration habits: code reviews, technical writing, pair programming.",
      ],
      stack: [
        "Full-stack Next.js (Server Actions, ISR, Edge Functions)",
        "Prisma ORM + Supabase/Postgres",
        "Python ML stack: scikit-learn, BentoML, experiment tracking with Weights & Biases",
        "Prompt engineering patterns and RAG introduction",
      ],
      milestones: [
        "Ship a production-quality SaaS-style app with auth, billing mock, and analytics dashboard.",
        "Train and deploy an ML model (e.g., churn prediction) with proper validation and monitoring.",
        "Write a technical deep-dive on trade-offs made in your build; include metrics + lessons learned.",
      ],
      realWorld: [
        "Contribute to open source: submit at least 2 merged PRs with meaningful functionality.",
        "Join hackathons or build weekends to stress-test collaboration under constraints.",
        "Facilitate knowledge-sharing by presenting a lightning talk or blog post monthly.",
      ],
      specialization: specializationFocus.slice(6, 12),
    },
    {
      key: "advanced",
      title: "Advanced → Intelligent & Robotic Systems",
      duration: getDuration(durations.advanced),
      summary:
        "Fuse AI, ML, and robotics. Architect intelligent agents, integrate perception, and design resilient control loops for physical or simulated robots.",
      priorities: [
        roboticsEmphasis
          ? "Apply control theory and ROS2 to orchestrate autonomous behaviors."
          : "Expand AI systems thinking with multi-agent orchestration and evaluation pipelines.",
        aiEmphasis
          ? "Prototype generative AI features with guardrails, observability, and feedback loops."
          : "Dive into advanced simulation and embedded constraints for robotic platforms.",
        "Lead cross-functional initiatives: specs, stakeholder comms, iterative delivery.",
      ],
      stack: [
        roboticsEmphasis ? "ROS2, Gazebo, Isaac Sim" : "LangChain, LlamaIndex, Agentic frameworks",
        roboticsEmphasis ? "Computer Vision with OpenCV + YOLOv8" : "Fine-tuning with LoRA/PEFT",
        "Event-driven architectures (Kafka, MQTT)",
        "Infrastructure-as-code (Terraform, Pulumi) for reproducible deployments",
      ],
      milestones: [
        roboticsEmphasis
          ? "Build a robotics project: navigation stack with SLAM, sensor fusion, and behavior tree control."
          : "Ship an AI agent that orchestrates tool use, handles fallbacks, and logs decisions.",
        "Design and document system architecture diagrams, threat models, and observability plans.",
        "Run user/stakeholder testing, capture feedback, and iterate on the product roadmap.",
      ],
      realWorld: [
        "Mentor juniors or peers; run code clinics and office hours.",
        "Publish technical whitepapers or how-to guides distilling complex concepts.",
        "Pitch a capstone project to industry mentors or potential employers for feedback.",
      ],
      specialization: specializationFocus.slice(12, 18),
    },
    {
      key: "expert",
      title: "Expert → Leadership & Differentiation",
      duration: getDuration(durations.expert),
      summary:
        "Consolidate your expertise into a compelling brand. Drive strategy, influence roadmaps, and demonstrate mastery through public artifacts and real-world impact.",
      priorities: [
        "Architect end-to-end solutions that merge software, AI, and robotics ambitions.",
        "Cultivate leadership signals: decision logs, stakeholder comms, and mentoring systems.",
        "Design a personal R&D loop to stay current with emerging technologies.",
      ],
      stack: [
        "Systems design for scale (event sourcing, CQRS, distributed systems)",
        "ML Ops at scale (feature stores, drift monitoring)",
        roboticsEmphasis ? "Hardware integration, safety cases, compliance" : "Product analytics and growth loops",
        "Career assets: case studies, conference talks, OSS leadership",
      ],
      milestones: [
        "Lead a flagship capstone (AI SaaS, robotics prototype, or hybrid) with real users or pilot customers.",
        "Deliver a conference talk or workshop; publish detailed post-project retrospectives.",
        "Construct a hiring portfolio: resume, case studies, video walkthroughs, and reference letters.",
      ],
      realWorld: [
        "Launch a mentorship circle or mastermind giving back to the community.",
        "Source freelance or part-time consulting engagements to validate market readiness.",
        "Negotiate offers or plan an entrepreneurial runway with clear financial targets.",
      ],
      specialization: specializationFocus.slice(18),
    },
  ];
}

function ElevationBadge({ title, detail }: { title: string; detail: string }) {
  return (
    <div className={styles.elevationBadge}>
      <strong>{title}</strong>
      <span>{detail}</span>
    </div>
  );
}

function PhaseCard({ phase }: { phase: PhasePlan }) {
  return (
    <article className={styles.phaseCard}>
      <header>
        <div className={styles.phaseTitle}>
          <span className={styles.phaseTag}>{phase.title}</span>
          <span className={styles.duration}>{phase.duration}</span>
        </div>
        <p className={styles.phaseSummary}>{phase.summary}</p>
      </header>

      <div className={styles.section}>
        <h3>Priority Moves</h3>
        <ul>
          {phase.priorities.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className={styles.section}>
        <h3>Stack & Tools</h3>
        <ul>
          {phase.stack.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className={styles.section}>
        <h3>Milestones</h3>
        <ul>
          {phase.milestones.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className={styles.section}>
        <h3>Real-World Integration</h3>
        <ul>
          {phase.realWorld.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      {phase.specialization.length > 0 && (
        <div className={styles.section}>
          <h3>Specialization Threads</h3>
          <ul>
            {phase.specialization.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}

export default function Home() {
  const [profile, setProfile] = useState<LearnerProfile>(defaultProfile);

  const roadmap = useMemo(() => generateRoadmap(profile), [profile]);
  const weeklyPlan = useMemo(() => computeWeeklyPlan(profile), [profile]);

  const totalWeeklyHours =
    weeklyPlan.foundation + weeklyPlan.projects + weeklyPlan.review + weeklyPlan.career;

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div className={styles.hero}>
          <div className={styles.identity}>
            <span className={styles.role}>Senior Tech Mentor · Learning Architect</span>
            <h1>Personalized 360° Roadmap for Software, AI, ML & Robotics Mastery</h1>
            <p>
              Translate ambition into an executable plan. Capture your current context, generate a strategic phased
              roadmap, and get weekly guidance engineered for real-world readiness.
            </p>
          </div>
          <div className={styles.badgeCluster}>
            <ElevationBadge title="15+ Years" detail="Full-stack, AI/ML, Robotics leadership" />
            <ElevationBadge title="Job-Ready Focus" detail="Portfolio assets, hiring signals, career ops" />
            <ElevationBadge title="Adaptive Pathway" detail={paceLegend[profile.learningPace]} />
          </div>
        </div>

        <section className={styles.layout}>
          <aside className={styles.planner}>
            <h2>Step 1 · Capture Your Baseline</h2>
            <p className={styles.helperText}>
              Adjust the levers to match your reality. The roadmap updates instantly and stays aligned with your goals.
            </p>

            <label className={styles.field}>
              <span>Current Experience Snapshot</span>
              <textarea
                value={profile.experience}
                onChange={(event) => setProfile((prev) => ({ ...prev, experience: event.target.value }))}
                rows={3}
              />
            </label>

            <div className={styles.inlineFields}>
              <label className={styles.field}>
                <span>Hands-on Coding Confidence</span>
                <select
                  value={profile.codingConfidence}
                  onChange={(event) =>
                    setProfile((prev) => ({
                      ...prev,
                      codingConfidence: event.target.value as LearnerProfile["codingConfidence"],
                    }))
                  }
                >
                  <option value="new">I&apos;m rebuilding fundamentals</option>
                  <option value="some">I&apos;ve shipped small projects</option>
                  <option value="comfortable">I can lead medium builds</option>
                </select>
              </label>

              <label className={styles.field}>
                <span>AI / ML Exposure</span>
                <select
                  value={profile.aiExposure}
                  onChange={(event) =>
                    setProfile((prev) => ({ ...prev, aiExposure: event.target.value as LearnerProfile["aiExposure"] }))
                  }
                >
                  <option value="none">New to AI / ML</option>
                  <option value="intro">Completed intro courses</option>
                  <option value="projects">Built applied ML/AI projects</option>
                </select>
              </label>
            </div>

            <div className={styles.inlineFields}>
              <label className={styles.field}>
                <span>Robotics Exposure</span>
                <select
                  value={profile.roboticsExposure}
                  onChange={(event) =>
                    setProfile((prev) => ({
                      ...prev,
                      roboticsExposure: event.target.value as LearnerProfile["roboticsExposure"],
                    }))
                  }
                >
                  <option value="none">No robotics experience yet</option>
                  <option value="basic">Worked with kits / simulations</option>
                  <option value="hands-on">Hands-on with hardware deployments</option>
                </select>
              </label>

              <label className={styles.field}>
                <span>Weekly Time Investment (hours)</span>
                <input
                  type="number"
                  value={profile.weeklyHours}
                  min={4}
                  max={60}
                  onChange={(event) =>
                    setProfile((prev) => ({
                      ...prev,
                      weeklyHours: Number.parseInt(event.target.value, 10) || prev.weeklyHours,
                    }))
                  }
                />
              </label>
            </div>

            <label className={styles.field}>
              <span>Preferred Learning Rhythm</span>
              <div className={styles.radioGroup}>
                {(["steady", "intensive", "flexible"] as LearningPace[]).map((pace) => (
                  <button
                    key={pace}
                    type="button"
                    className={`${styles.paceButton} ${profile.learningPace === pace ? styles.active : ""}`}
                    onClick={() => setProfile((prev) => ({ ...prev, learningPace: pace }))}
                  >
                    <strong>{pace.charAt(0).toUpperCase() + pace.slice(1)}</strong>
                    <span>{paceLegend[pace]}</span>
                  </button>
                ))}
              </div>
            </label>

            <div className={styles.field}>
              <span>Preferred Roles</span>
              <div className={styles.checkboxGrid}>
                {roleOptions.map((role) => {
                  const selected = profile.preferredRoles.includes(role);
                  return (
                    <label key={role} className={`${styles.checkbox} ${selected ? styles.checked : ""}`}>
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() =>
                          setProfile((prev) => {
                            const nextRoles = selected
                              ? prev.preferredRoles.filter((item) => item !== role)
                              : [...prev.preferredRoles, role];
                            return { ...prev, preferredRoles: nextRoles.length ? nextRoles : [role] };
                          })
                        }
                      />
                      <span>{role}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <label className={styles.field}>
              <span>North Star Goal</span>
              <textarea
                value={profile.longTermGoal}
                onChange={(event) => setProfile((prev) => ({ ...prev, longTermGoal: event.target.value }))}
                rows={3}
              />
            </label>
          </aside>

          <section className={styles.roadmap}>
            <header className={styles.roadmapHeader}>
              <h2>Step 2 · Your Adaptive Roadmap</h2>
              <p>{profile.longTermGoal}</p>
              <div className={styles.weeklySummary}>
                <strong>{totalWeeklyHours} hrs/week plan</strong>
                <ul>
                  <li>Deep Work & Study · {weeklyPlan.foundation} hrs</li>
                  <li>Build & Ship · {weeklyPlan.projects} hrs</li>
                  <li>Review & Mastery · {weeklyPlan.review} hrs</li>
                  <li>Career & Visibility · {weeklyPlan.career} hrs</li>
                </ul>
              </div>
              <div className={styles.experienceChip}>
                <span>Current context</span>
                <p>{profile.experience}</p>
              </div>
            </header>

            <div className={styles.phaseGrid}>
              {roadmap.map((phase) => (
                <PhaseCard key={phase.key} phase={phase} />
              ))}
            </div>

            <section className={styles.executionSection}>
              <h3>Execution Rituals</h3>
              <div className={styles.ritualGrid}>
                <div>
                  <h4>Weekly Cadence</h4>
                  <ul>
                    <li>Plan Monday: set sprint goals, scope deliverables, book focus blocks.</li>
                    <li>Mid-week review: capture blockers, adjust scope, reflect on energy.</li>
                    <li>Ship Sunday: demo what worked, publish a changelog, set up next loop.</li>
                  </ul>
                </div>
                <div>
                  <h4>Career Flywheel</h4>
                  <ul>
                    <li>Document every project with problem → solution → impact → lessons.</li>
                    <li>Engage mentors monthly; align roadmap with hiring signals they expect.</li>
                    <li>Curate a public portfolio: GitHub, blog, demo videos, and LinkedIn updates.</li>
                  </ul>
                </div>
                <div>
                  <h4>Personal KPI Dashboard</h4>
                  <ul>
                    <li>Track streaks (coding days, commits, writing) to reinforce consistency.</li>
                    <li>Monitor skill depth via self-assessments and peer feedback scores.</li>
                    <li>Run quarterly retros: celebrate wins, prune distractions, reset targets.</li>
                  </ul>
                </div>
              </div>
            </section>
          </section>
        </section>
      </main>
    </div>
  );
}
