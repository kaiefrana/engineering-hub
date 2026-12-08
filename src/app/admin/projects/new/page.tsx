import ProjectForm from "@/components/admin/ProjectForm";
export default async function N({ searchParams }: { searchParams: Promise<{ category?: string }> }) { const { category } = await searchParams; return <div><h1 style={{ fontSize: 44, marginBottom: 24 }}>New project</h1><ProjectForm category={category} /></div>; }
