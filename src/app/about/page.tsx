import ContactForm from "@/components/ContactForm";
import { getProfile, getOwner } from "@/lib/profile";
import Owner from "@/components/Owner";
import Markdown from "@/components/Markdown";

export const revalidate = 0;
export const metadata = { title: "About" };

export default async function About() {
  const [p, o] = await Promise.all([getProfile(), getOwner()]);
  const ghUrl = o?.login ? `https://github.com{o.login}` : "https://github.com";

  return (
    <div className="wrap page">
      <p className="m acc">About</p>
      <h1 style={{ margin: "12px 0 30px" }}>{p.name || o?.login || "About"}</h1>
      <Owner owner={o} profile={p} />

      <div style={{ marginTop: 40 }}>
        {p.bio ? (
          <Markdown>{p.bio}</Markdown>
        ) : (
          <div className="empty m">Write your About text in Admin &rarr; Profile.</div>
        )}
      </div>

      <section
        id="contact"
        className="chart"
        style={{
          marginTop: 56,
          padding: "32px 34px",
          borderRadius: 18,
          scrollMarginTop: 96,
        }}
      >
        <p className="m acc" style={{ fontSize: 11, letterSpacing: ".12em" }}>
          GET IN TOUCH Â· DIRECT CHANNELS
        </p>
        <h2 style={{ fontSize: 30, color: "#f0eee6", marginTop: 6 }}>Contact</h2>
        <p className="dim" style={{ marginTop: 10, maxWidth: 620, fontSize: 16.5 }}>
          Interested in collaborating on robotics, AI systems, or software engineering? Reach out directly through any of the channels below.
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 24 }}>
          <a className="btn f" href="/cv.pdf" target="_blank" rel="noopener noreferrer">View CV ?</a>
          {p.email && (
            <a className="btn f" href={`mailto:${p.email}`}>
              â {p.email}
            </a>
          )}
          <a className="btn" href={ghUrl} target="_blank" rel="noopener noreferrer">
            GitHub â
          </a>
          {p.linkedinUrl && (
            <a className="btn" href={p.linkedinUrl} target="_blank" rel="noopener noreferrer">
              LinkedIn â
            </a>
          )}
          {p.xUrl && (
            <a className="btn" href={p.xUrl} target="_blank" rel="noopener noreferrer">
              X / Twitter â
            </a>
          )}
        </div>
      
      <ContactForm />
      </section>
      <section style={{ marginTop: 48, paddingTop: 32, borderTop: "1px solid rgba(210,225,200,.14)" }}>
        <h2 style={{ fontSize: 26, color: "#eef5e6", marginBottom: 16 }}>Collaborations & Endorsements</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
          <div className="card" style={{ padding: 20 }}>
            <p style={{ color: "#dce6d2", fontSize: 14.5, lineHeight: 1.65, margin: 0 }}>"Kaief approaches embedded control and software systems with strong engineering disciplinedocumenting every hardware iteration clearly."</p>
            <p className="m" style={{ color: "#b9e882", fontSize: 12, marginTop: 12, marginBottom: 0 }}> Robotics Lab Peer Review, BUBT</p>
          </div>
          <div className="card" style={{ padding: 20 }}>
            <p style={{ color: "#dce6d2", fontSize: 14.5, lineHeight: 1.65, margin: 0 }}>"Practical understanding of both software pipelines and industrial hardware specifications makes his technical problem-solving stand out."</p>
            <p className="m" style={{ color: "#b9e882", fontSize: 12, marginTop: 12, marginBottom: 0 }}> Industrial Operations & Systems Partner</p>
          </div>
        </div>
      </section>
    </div>
  );
}
