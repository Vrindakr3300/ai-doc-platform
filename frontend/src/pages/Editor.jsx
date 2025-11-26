import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getProject, refineSection } from "../api/client";
import useProjectStore from "../store/useProjectStore";
import SectionEditor from "../components/SectionEditor";
import SlideEditor from "../components/SlideEditor";
import Loader from "../components/Loader";

const Editor = () => {
  const { projectId } = useParams();
  const {
    currentProject,
    setCurrentProject,
    setLoading,
    loading,
    updateSectionContent,
    appendRefinement,
  } = useProjectStore();
  const [sentimentState, setSentimentState] = useState({});
  const [processingState, setProcessingState] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const { data } = await getProject(projectId);
        setCurrentProject(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [projectId, setCurrentProject, setLoading]);

  const handleContentChange = (sectionId, newValue) => {
    updateSectionContent(sectionId, newValue);
  };

  const handleFeedback = (sectionId, sentiment) => {
    setSentimentState((prev) => ({ ...prev, [sectionId]: sentiment }));
  };

  const handleRefine = async ({ section_id, refinement_prompt, user_comment }) => {
    const sentiment = sentimentState[section_id] || "neutral";
    setProcessingState((prev) => ({ ...prev, [section_id]: true }));
    try {
      const { data } = await refineSection(projectId, {
        section_id,
        refinement_prompt,
        user_comment,
        sentiment,
      });
      setCurrentProject(data);
      const refinedSection = data.content.find((item) => item.id === section_id);
      appendRefinement({
        section_id,
        new_version: refinedSection.body,
        refinement_prompt,
        user_comment,
        sentiment,
      });
    } catch (error) {
      console.error(error);
    } finally {
      setProcessingState((prev) => {
        const next = { ...prev };
        delete next[section_id];
        return next;
      });
    }
  };

  if (loading || !currentProject) {
    return (
      <div className="flex justify-center mt-20">
        <Loader size={8} />
      </div>
    );
  }

  const EditorComponent =
    currentProject.document_type === "pptx" ? SlideEditor : SectionEditor;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">{currentProject.title}</h1>
          <p className="text-sm text-slate-500">{currentProject.topic}</p>
        </div>
        <Link className="btn-primary" to={`/projects/${currentProject.id}/export`}>
          Export Document
        </Link>
      </div>
      <div className="space-y-4">
        {currentProject.content.map((section) => (
          <EditorComponent
            key={section.id}
            section={section}
            onSavePrompt={(sectionId, newBody) => handleContentChange(sectionId, newBody)}
            onRefine={handleRefine}
            onFeedback={handleFeedback}
            isProcessing={Boolean(processingState[section.id])}
          />
        ))}
      </div>
    </section>
  );
};

export default Editor;



