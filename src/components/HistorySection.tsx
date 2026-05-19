import { HistoryEntry } from "@/lib/types";
import { COMBO_COLORS } from "@/lib/constants";

interface HistorySectionProps {
  history: HistoryEntry[];
  onClearHistory: () => void;
}

export default function HistorySection({ history, onClearHistory }: HistorySectionProps) {
  return (
    <div className="history-section">
      <div className="history-head">
        <div className="history-title"><span>Cook Up</span> History</div>
        <button className="clear-link" onClick={onClearHistory}>clear all</button>
      </div>
      <div id="history-list">
        {history.length === 0 ? (
          <div className="empty-history">No cook ups yet — spin those wheels.</div>
        ) : (
          history.map(e => (
            <div key={e.id} className="history-item">
              <div className="h-row">
                <div className="h-num">{e.n}</div>
                <div className="h-chips">
                  {e.results.map((r, i) => (
                    <span 
                      key={i} 
                      className="h-chip" 
                      style={{ background: `${COMBO_COLORS[i % COMBO_COLORS.length]}22`, color: COMBO_COLORS[i % COMBO_COLORS.length], border: `1px solid ${COMBO_COLORS[i % COMBO_COLORS.length]}44` }}
                    >
                      {r.value}
                    </span>
                  ))}
                </div>
                <div className="h-time">{e.time}</div>
              </div>
              {e.match && (
                <div className="recipe-card">
                  <div className="recipe-dish">{e.match.dish}</div>
                  {e.match.description && <div className="recipe-desc">{e.match.description}</div>}
                  <div className="recipe-conditions">
                    {e.match.conditions.map((c, i) => (
                      <span key={i} className="recipe-cond">{c.wheelId} = {c.value}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
