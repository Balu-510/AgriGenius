import ConfidenceRing from './ConfidenceRing';

// Renders one message in the chat. User messages are plain text bubbles;
// assistant messages render the full structured advice card (matching the
// original prototype's card-based output instead of a plain LLM paragraph).
export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="message-bubble user">
        <p>{message.content}</p>
      </div>
    );
  }

  const advice = message.structuredAdvice;

  return (
    <div className="message-bubble assistant">
      {advice && (
        <div className="advice-card">
          <div className="advice-card-header">
            <h4>AgriGenius Advisor</h4>
            <ConfidenceRing confidence={advice.confidence} isMockAdvisor={advice.isMockAdvisor} />
          </div>
          <dl>
            <dt>Weather Summary</dt>
            <dd>{advice.weatherSummary}</dd>
            <dt>Risk Analysis</dt>
            <dd>{advice.riskAnalysis}</dd>
            <dt>Recommended Action</dt>
            <dd>{advice.recommendedAction}</dd>
            <dt>Organic Farming Advice</dt>
            <dd>{advice.organicAdvice}</dd>
            <dt>Natural Pest Control</dt>
            <dd>{advice.pestControl}</dd>
            <dt>Water Requirement</dt>
            <dd>{advice.waterRequirement}</dd>
            <dt>Yield Tips</dt>
            <dd>{advice.yieldTips}</dd>
            <dt>Government Schemes</dt>
            <dd>{advice.governmentSchemes}</dd>
          </dl>
        </div>
      )}
    </div>
  );
}
