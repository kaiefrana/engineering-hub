type D = { name: string; count: number }[];
const Bars = ({ t, d }: { t: string; d: D }) => { const max = Math.max(1, ...d.map(x => x.count));
  return <div><p className="m dim" style={{ marginBottom: 14 }}>{t}</p>{d.length ? d.map(x => <div className="bar2" key={x.name}><span className="m">{x.name}</span><i><b style={{ width: `${(x.count / max) * 100}%` }} /></i><span className="m dim">{x.count}</span></div>) : <span className="m dim">No data yet.</span>}</div>; };
export default function Charts({ langs, cats }: { langs: D; cats: D }) { if (!langs.length && !cats.length) return null;
  return <section className="sec"><div className="two2"><Bars t="WORK BY CATEGORY" d={cats} /><Bars t="LANGUAGES · PUBLIC REPOS" d={langs} /></div></section>; }
