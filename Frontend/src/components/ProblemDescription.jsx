import { getDifficultyBadgeClass } from "../lib/utils";

function ProblemDescription({
  problem,
  currentProblemId,
  onProblemChange,
  allProblems,
}) {
  return (
    <div className="h-full overflow-y-auto bg-base-200">
      {/* HEADER */}
      <div className="p-6 bg-base-100 border-b border-base-300">
        <div className="flex items-start justify-between mb-3">
          <h1 className="text-3xl font-bold">{problem.title}</h1>
          <span className={`badge ${getDifficultyBadgeClass(problem.difficulty)}`}>
            {problem.difficulty}
          </span>
        </div>

        <p className="text-base-content/60">{problem.tags}</p>

        {/* PROBLEM SELECTOR */}
        <div className="mt-4">
          <select
            className="select select-sm w-full"
            value={currentProblemId}
            onChange={(e) => onProblemChange(e.target.value)}
          >
            {allProblems.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title} - {p.difficulty}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* DESCRIPTION */}
        <div className="bg-base-100 rounded-xl p-5 border border-base-300">
          <h2 className="text-xl font-bold mb-3">Description</h2>
          <p className="text-base leading-relaxed whitespace-pre-wrap">
            {problem.description}
          </p>
        </div>

        {/* EXAMPLES */}
        <div className="bg-base-100 rounded-xl p-5 border border-base-300">
          <h2 className="text-xl font-bold mb-4">Examples</h2>

          <div className="space-y-4">
            {problem.visibleTestCases.map((example, idx) => (
              <div key={idx}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="badge badge-sm">{idx + 1}</span>
                  <p className="font-semibold">Example {idx + 1}</p>
                </div>

                <div className="bg-base-200 rounded-lg p-4 font-mono text-sm space-y-2">
                  <div>
                    <span className="font-bold text-primary">Input:</span>{" "}
                    {example.input}
                  </div>
                  <div>
                    <span className="font-bold text-secondary">Output:</span>{" "}
                    {example.output}
                  </div>
                  {example.explanation && (
                    <div className="text-xs text-base-content/70 pt-2 border-t border-base-300">
                      <span className="font-semibold">Explanation:</span>{" "}
                      {example.explanation}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProblemDescription;
