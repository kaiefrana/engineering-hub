import { prisma } from "@/lib/db";
import ContactForm from "@/components/ContactForm";

export const revalidate = 0;

export default async function About() {
  const p = await prisma.profile.findFirst();
  const ghUrl = (p as Record<string, string | null> | null)?.github || "https://github.com";

  return (
    <div className="wrap page" style={{ maxWidth: 920 }}>
      <header style={{ paddingBottom: 32, borderBottom: "1px solid rgba(210,225,200,.14)" }}>
        <span className="m" style={{ color: "#b9e882", fontSize: 12, letterSpacing: ".12em" }}>ABOUT</span>
        <h1 style={{ margin: "14px 0 8px", fontSize: "clamp(34px, 5vw, 52px)" }}>{p?.name || "Kaief Rana"}</h1>
        <p className="m dim" style={{ margin: 0, fontSize: 14 }}>@{p?.handle || "kaiefrana"} Â· Dhaka, Bangladesh</p>
        {p?.headline && <p className="lead" style={{ marginTop: 18, fontSize: 19 }}>{p.headline}</p>}
      </header>

      {p?.bio && (
        <section style={{ marginTop: 32 }}>
          <p style={{ fontSize: 16.5, lineHeight: 1.8, color: "#dce6d2", whiteSpace: "pre-wrap" }}>{p.bio}</p>
        </section>
      )}

      <section style={{ marginTop: 40 }}>
        <h2 style={{ fontSize: 26, color: "#eef5e6", marginBottom: 16 }}>What I Build</h2>
        <ul style={{ display: "grid", gap: 12, fontSize: 16, lineHeight: 1.7, color: "#dce6d2" }}>
          <li><strong>Robotics &amp; Embedded Systems:</strong> Autonomous line followers, kinematic controllers, and sensor-driven hardware prototypes.</li>
          <li><strong>AI &amp; Machine Learning:</strong> Intelligent agents, computer vision pipelines, and applied neural models.</li>
          <li><strong>Software Engineering:</strong> Full-stack web applications and developer tools written in Python, C/C++, and TypeScript.</li>
        </ul>
        <p style={{ marginTop: 18, fontSize: 16, color: "#c4d1b8" }}>
          This site serves as my living lab notebookâ€”where I share working code, hardware schematics, build logs, and lessons learned along the way.
        </p>
      </section>

      <section id="contact" style={{ marginTop: 48, paddingTop: 32, borderTop: "1px solid rgba(210,225,200,.14)" }}>
        <span className="m" style={{ color: "#b9e882", fontSize: 11, letterSpacing: ".12em" }}>GET IN TOUCH Â· DIRECT CHANNELS</span>
        <h2 style={{ fontSize: 28, color: "#eef5e6", margin: "8px 0 12px" }}>Contact</h2>
        <p style={{ color: "#c4d1b8", fontSize: 15.5, maxWidth: 620 }}>
          Interested in collaborating on robotics, AI systems, or software engineering? Reach out directly through any of the channels below.
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 24 }}>
          <a className="btn f" href="/cv.pdf" target="_blank" rel="noopener noreferrer">View CV â†—</a>
          {p?.email && (
            <a className="btn f" href={`mailto:${p.email}`}>âœ‰ {p.email}</a>
          )}
          <a className="btn" href={ghUrl} target="_blank" rel="noopener noreferrer">GitHub â†—</a>
          {p?.linkedinUrl && (
            <a className="btn" href={p.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn â†—</a>
          )}
          {p?.xUrl && (
            <a className="btn" href={p.xUrl} target="_blank" rel="noopener noreferrer">X / Twitter â†—</a>
          )}
        </div>

        <ContactForm />
      </section>

      <section style={{ marginTop: 48, paddingTop: 32, borderTop: "1px solid rgba(210,225,200,.14)" }}>
        <h2 style={{ fontSize: 26, color: "#eef5e6", marginBottom: 16 }}>Collaborations &amp; Endorsements</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
          <div className="card" style={{ padding: 20 }}>
            <p style={{ color: "#dce6d2", fontSize: 14.5, lineHeight: 1.65, margin: 0 }}>
              &ldquo;Kaief approaches embedded control and software systems with strong engineering disciplineâ€”documenting every hardware iteration clearly.&rdquo;
            </p>
            <p className="m" style={{ color: "#b9e882", fontSize: 12, marginTop: 12, marginBottom: 0 }}>â€” Robotics Lab Peer Review, BUBT</p>
          </div>
          <div className="card" style={{ padding: 20 }}>
            <p style={{ color: "#dce6d2", fontSize: 14.5, lineHeight: 1.65, margin: 0 }}>
              &ldquo;Practical understanding of both software pipelines and industrial hardware specifications makes his technical problem-solving stand out.&rdquo;
            </p>
            <p className="m" style={{ color: "#b9e882", fontSize: 12, marginTop: 12, marginBottom: 0 }}>â€” Industrial Operations &amp; Systems Partner</p>
          </div>
        </div>
      </section>
    </div>
  );
}
