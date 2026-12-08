import Link from "next/link";
export default function NF() { return <div className="wrap page"><p className="m acc">404 / signal lost</p><h1 style={{ marginTop: 14 }}>Nothing grows here.</h1><p className="lead">That page doesn’t exist, or the project was unpublished.</p><p style={{ marginTop: 30 }}><Link className="btn f" href="/projects">Browse projects</Link></p></div>; }
