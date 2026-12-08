import ProjectForm from "@/components/admin/ProjectForm";
export default async function E({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <div><h1 style={{ fontSize: 44, marginBottom: 24 }}>Edit project</h1><ProjectForm id={id} /></div>; }
