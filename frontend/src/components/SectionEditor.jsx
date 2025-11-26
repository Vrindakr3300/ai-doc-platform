import { useState } from "react";
import Loader from "./Loader";

const SectionEditor = ({
  section,
  onSavePrompt,
  onRefine,
  isProcessing = false,
  onFeedback,
}) => {
  const [prompt, setPrompt] = useState("");
  const [comment, setComment] = useState("");
  const [expanded, setExpanded] = useState(true);

  const handleRefine = () => {
    onRefine({
      section_id: section.id,
      refinement_prompt: prompt,
      user_comment: comment,
    });
    setPrompt("");
    setComment("");
  };

  return (
    <div className="card space-y-3">
      <button
        className="w-full flex justify-between items-center font-semibold"
        onClick={() => setExpanded((prev) => !prev)}
      >
        <span>
          {section.order}. {section.title}
        </span>
        <span>{expanded ? "−" : "+"}</span>
      </button>
      {expanded && (
        <div className="space-y-3">
          <textarea
            className="w-full border border-slate-200 rounded-lg p-3 min-h-[160px]"
            value={section.body}
            onChange={(e) => onSavePrompt(section.id, e.target.value)}
          />
          <input
            className="w-full border border-slate-200 rounded-lg p-2"
            placeholder="Refinement prompt e.g. “Shorten to 100 words”"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <textarea
            className="w-full border border-slate-200 rounded-lg p-2"
            placeholder="Comment (optional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <div className="flex gap-2">
            <button className="btn-primary" onClick={handleRefine} disabled={!prompt || isProcessing}>
              {isProcessing ? <Loader size={4} /> : "Refine"}
            </button>
            <button className="btn-outline" onClick={() => onFeedback(section.id, "like")}>
              Like
            </button>
            <button className="btn-outline" onClick={() => onFeedback(section.id, "dislike")}>
              Dislike
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SectionEditor;



