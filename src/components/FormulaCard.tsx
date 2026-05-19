import { Formula, Wheel } from "@/lib/types";

interface FormulaCardProps {
  formula: Formula;
  wheels: Wheel[];
  onUpdate: (id: string, updates: Partial<Formula>) => void;
  onRemove: (id: string) => void;
}

export default function FormulaCard({ formula, wheels, onUpdate, onRemove }: FormulaCardProps) {
  
  const addCondition = () => {
    const firstWheel = wheels[0];
    const newCond = { wheelId: firstWheel ? firstWheel.id : '', value: firstWheel ? firstWheel.slices[0] || '' : '' };
    onUpdate(formula.id, { conditions: [...formula.conditions, newCond] });
  };
  
  const updateCondition = (idx: number, wheelId: string, value: string) => {
    const newConds = [...formula.conditions];
    newConds[idx] = { wheelId, value };
    onUpdate(formula.id, { conditions: newConds });
  };
  
  const removeCondition = (idx: number) => {
    const newConds = [...formula.conditions];
    newConds.splice(idx, 1);
    onUpdate(formula.id, { conditions: newConds });
  };

  return (
    <div className={`formula-card ${formula.active ? '' : 'inactive'}`}>
      <div className="fc-header">
        <div className="fc-dish">{formula.dish || 'Unnamed Dish'}</div>
        <div 
          className={`fc-toggle ${formula.active ? 'on' : ''}`} 
          onClick={() => onUpdate(formula.id, { active: !formula.active })}
          title={formula.active ? 'Active — click to disable' : 'Inactive — click to enable'}
        ></div>
        <button className="icon-btn danger" onClick={() => onRemove(formula.id)}>✕</button>
      </div>
      
      <div style={{ marginBottom: '10px' }}>
        <div className="editor-label">Dish Name</div>
        <input 
          className="fc-dish-input" 
          value={formula.dish} 
          placeholder="THE SCORCHED BRISKET" 
          onChange={(e) => onUpdate(formula.id, { dish: e.target.value.toUpperCase() })}
        />
        
        <div className="editor-label" style={{ marginTop: '8px' }}>Description (optional)</div>
        <textarea 
          className="fc-desc-input" 
          placeholder="A vibe description that appears on the recipe card..." 
          value={formula.description}
          onChange={(e) => onUpdate(formula.id, { description: e.target.value })}
        />
      </div>
      
      <div className="editor-label">Conditions — ALL must match</div>
      <div className="conditions-list">
        {formula.conditions.map((cond, ci) => {
          const selWheel = wheels.find(w => w.id === cond.wheelId);
          return (
            <div key={ci} className="cond-row">
              <span className="cond-op">{ci === 0 ? 'IF' : 'AND'}</span>
              
              <select 
                className="cond-select" 
                style={{ minWidth: '130px' }}
                value={cond.wheelId}
                onChange={(e) => updateCondition(ci, e.target.value, '')}
              >
                <option value="" disabled>Select wheel...</option>
                {wheels.map(w => (
                  <option key={w.id} value={w.id}>{w.title}</option>
                ))}
              </select>
              
              <span className="cond-eq">=</span>
              
              <select 
                className="cond-select" 
                style={{ minWidth: '130px' }}
                value={cond.value}
                onChange={(e) => updateCondition(ci, cond.wheelId, e.target.value)}
              >
                <option value="" disabled>Select slice...</option>
                {selWheel?.slices.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              
              <button className="icon-btn danger" onClick={() => removeCondition(ci)}>✕</button>
            </div>
          );
        })}
      </div>
      
      <button className="add-cond-btn" onClick={addCondition}>+ Add condition</button>
    </div>
  );
}
