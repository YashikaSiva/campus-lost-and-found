export default function StatusTimeline({ status, type }) {
  const lostSteps = [
    { key: "searching", label: "Reported Lost", icon: "📢" },
    { key: "matched", label: "Match Found", icon: "🔍" },
    { key: "claimed", label: "Claim Submitted", icon: "🙋" },
    { key: "returned", label: "Item Returned", icon: "✅" }
  ];

  const foundSteps = [
    { key: "available", label: "Item Found", icon: "📦" },
    { key: "matched", label: "Owner Located", icon: "🔍" },
    { key: "claimed", label: "Claim Verified", icon: "✔️" },
    { key: "returned", label: "Item Returned", icon: "✅" }
  ];

  const steps = type === "lost" ? lostSteps : foundSteps;

  const stepOrder = ["searching", "available", "matched", "claimed", "returned"];
  const currentIndex = stepOrder.indexOf(status);

  return (
    <div className="timeline">
      <h3>Item Status</h3>
      <div className="timeline-steps">
        {steps.map((step, index) => {
          const stepIndex = stepOrder.indexOf(step.key);
          const isDone = stepIndex <= currentIndex;
          const isCurrent = step.key === status ||
            (status === "searching" && step.key === "searching") ||
            (status === "available" && step.key === "available");

          return (
            <div key={step.key} className={`timeline-step ${isDone ? "done" : ""} ${isCurrent ? "current" : ""}`}>
              <div className="step-icon">{step.icon}</div>
              <div className="step-line"></div>
              <div className="step-label">{step.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}