import { COMBO_COLORS } from "@/lib/constants";

interface SpinBarProps {
  onSpinAll: () => void;
  spinAllDisabled: boolean;
  comboValues: string[];
}

export default function SpinBar({ onSpinAll, spinAllDisabled, comboValues }: SpinBarProps) {
  return (
    <div className="spin-bar">
      <button className="spin-all-btn" onClick={onSpinAll} disabled={spinAllDisabled}>SPIN ALL</button>
      <div className="combo-display">
        {comboValues.length === 0 ? (
          <span className="combo-placeholder">Spin to get your combo...</span>
        ) : (
          comboValues.map((v, i) => (
            <span 
              key={i} 
              className="combo-chip" 
              style={{ background: `${COMBO_COLORS[i % COMBO_COLORS.length]}22`, color: COMBO_COLORS[i % COMBO_COLORS.length], border: `1px solid ${COMBO_COLORS[i % COMBO_COLORS.length]}44` }}
            >
              {v}
            </span>
          ))
        )}
      </div>
    </div>
  );
}
