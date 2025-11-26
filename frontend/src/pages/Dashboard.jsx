import { useEffect } from "react";
import { Link } from "react-router-dom";
import { fetchProjects } from "../api/client";
import useProjectStore from "../store/useProjectStore";
import Loader from "../components/Loader";

const Dashboard = () => {
  const { projects, setProjects, loading, setLoading } = useProjectStore();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await fetchProjects();
        setProjects(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [setLoading, setProjects]);

  if (loading) {
    return (
      <div className="flex justify-center mt-20">
        <Loader size={8} />
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Projects</h1>
          <p className="text-sm text-slate-500">Manage AI-generated documents</p>
        </div>
        <Link to="/create" className="btn-primary">
          New Project
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((project) => (
          <div key={project.id} className="card">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-lg">{project.title}</h2>
                <p className="text-sm text-slate-500">{project.document_type.toUpperCase()}</p>
              </div>
              <Link className="btn-outline text-xs" to={`/projects/${project.id}/editor`}>
                Open
              </Link>
            </div>
            <p className="text-sm mt-2 text-slate-600 line-clamp-3">{project.topic}</p>
          </div>
        ))}
        {!projects.length && (
          <p className="text-sm text-slate-500">No projects yet. Create one to get started.</p>
        )}
      </div>
    </section>
  );
};

export default Dashboard;



