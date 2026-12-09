import Link from "next/link";

type Item = { name: string; count: number; href?: string };

export default function SkillMatrix({
  domains,
  techs,
}: {
  domains: Item[];
  techs: Item[];
}) {
  if (!domains.length && !techs.length) return null;

  return (
    <section
      className="chart"
      style={{
        marginTop: 28,
        padding: "26px 28px",
        borderRadius: 18,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
          marginBottom: 22,
          paddingBottom: 14,
          borderBottom: "1px solid rgba(220,235,205,.12)",
        }}
      >
        <div>
          <span className="m acc" style={{ fontSize: 11, letterSpacing: ".12em" }}>
            TELEMETRY · BUILD MATRIX
          </span>
          <h3 style={{ fontSize: 22, color: "#f0eee6", marginTop: 4 }}>
            Projects by Domain & Language
          </h3>
        </div>
        <span className="m dim" style={{ fontSize: 12 }}>
          Click any badge to filter builds →
        </span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 28,
        }}
      >
        <div>
          <p className="m dim" style={{ fontSize: 11, letterSpacing: ".1em", marginBottom: 12 }}>
            ENGINEERING DOMAINS
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {domains.map((d) => (
              <Link
                key={d.name}
                href={d.href || "/projects"}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 14px",
                  borderRadius: 12,
                  background: "rgba(185,232,130,.08)",
                  border: "1px solid rgba(185,232,130,.26)",
                  color: "#eef5e6",
                  fontSize: 14,
                }}
              >
                <span>{d.name}</span>
                <b
                  className="m"
                  style={{
                    background: "#b9e882",
                    color: "#171c14",
                    padding: "2px 8px",
                    borderRadius: 99,
                    fontSize: 12,
                  }}
                >
                  {d.count}
                </b>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <p className="m dim" style={{ fontSize: 11, letterSpacing: ".1em", marginBottom: 12 }}>
            LANGUAGES & STACK (C, C++, PYTHON, ETC.)
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {techs.length > 0 ? (
              techs.map((t) => (
                <Link
                  key={t.name}
                  href={`/tags/${encodeURIComponent(t.name)}`}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "8px 14px",
                    borderRadius: 12,
                    background: "rgba(240,238,230,.06)",
                    border: "1px solid rgba(220,235,205,.2)",
                    color: "#dce6d2",
                    fontSize: 14,
                  }}
                >
                  <span>{t.name}</span>
                  <b
                    className="m"
                    style={{
                      background: "rgba(185,232,130,.2)",
                      color: "#c8f593",
                      padding: "2px 8px",
                      borderRadius: 99,
                      fontSize: 12,
                    }}
                  >
                    {t.count}
                  </b>
                </Link>
              ))
            ) : (
              <span className="m dim" style={{ fontSize: 12 }}>
                Add tags like C, C++, Python to your projects in Admin to show counts here.
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
