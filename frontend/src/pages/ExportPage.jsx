import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { exportProject, getProject } from "../api/client";
import Loader from "../components/Loader";

const ExportPage = () => {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadProject = async () => {
      setLoading(true);
      try {
        const { data } = await getProject(projectId);
        setProject(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    loadProject();
  }, [projectId]);

  const handleDownload = async () => {
    try {
      const { data } = await exportProject(projectId);
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${project.title}.${project.document_type}`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (error) {
      console.error(error);
    }
  };

  if (loading || !project) {
    return (
      <div className="flex justify-center mt-20">
        <Loader size={8} />
      </div>
    );
  }

  return (
    <section className="max-w-xl mx-auto card space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Export document</h1>
        <p className="text-sm text-slate-500">
          Download the latest AI-refined version of your document.
        </p>
      </div>
      <div className="border border-dashed border-slate-200 rounded-lg p-4">
        <p className="font-medium">{project.title}</p>
        <p className="text-sm text-slate-500">Type: {project.document_type.toUpperCase()}</p>
      </div>
      <button className="btn-primary w-full" onClick={handleDownload}>
        Download {project.document_type.toUpperCase()}
      </button>
    </section>
  );
};

export default ExportPage;

