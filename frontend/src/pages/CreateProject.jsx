import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createProject } from "../api/client";
import Loader from "../components/Loader";
import useProjectStore from "../store/useProjectStore";

const defaultWordSections = ["Introduction", "Market Trends", "Analysis", "Conclusion"];
const defaultSlides = [
  { number: 1, title: "Overview" },
  { number: 2, title: "Market Size" },
];

const CreateProject = () => {
  const navigate = useNavigate();
  const { addProject } = useProjectStore();
  const [documentType, setDocumentType] = useState("docx");
  const [outline, setOutline] = useState(defaultWordSections);
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleTypeChange = (type) => {
    setDocumentType(type);
    setOutline(type === "docx" ? defaultWordSections : defaultSlides.map((s) => s.title));
  };

  const updateOutline = (index, value) => {
    const next = [...outline];
    next[index] = value;
    setOutline(next);
  };

  const removeOutline = (index) => {
    setOutline(outline.filter((_, idx) => idx !== index));
  };

  const addOutlineRow = () => {
    setOutline([...outline, `Section ${outline.length + 1}`]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const payload = { title, topic, document_type: documentType, outline };
      const { data } = await createProject(payload);
      addProject(data);
      navigate(`/projects/${data.id}/editor`);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to create project");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-3xl mx-auto card space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Create project</h1>
        <p className="text-sm text-slate-500">Configure sections before AI generates content.</p>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              className="w-full border border-slate-200 rounded-lg p-2"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Document Type</label>
            <select
              className="w-full border border-slate-200 rounded-lg p-2"
              value={documentType}
              onChange={(e) => handleTypeChange(e.target.value)}
            >
              <option value="docx">Word</option>
              <option value="pptx">PowerPoint</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Topic</label>
          <textarea
            className="w-full border border-slate-200 rounded-lg p-2"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            required
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">Sections / Slides</label>
            <button type="button" className="btn-outline text-xs" onClick={addOutlineRow}>
              Add
            </button>
          </div>
          <div className="space-y-2 mt-3">
            {outline.map((item, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  className="flex-1 border border-slate-200 rounded-lg p-2"
                  value={item}
                  onChange={(e) => updateOutline(idx, e.target.value)}
                />
                <button
                  type="button"
                  className="btn-outline text-xs"
                  onClick={() => removeOutline(idx)}
                  disabled={outline.length === 1}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? <Loader /> : "Generate with AI"}
        </button>
      </form>
    </section>
  );
};

export default CreateProject;



