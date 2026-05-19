import { BrandSettings } from "@/lib/types";

interface HeaderProps {
  brand: BrandSettings;
  activeTab: 'board' | 'formulas';
  setActiveTab: (tab: 'board' | 'formulas') => void;
  onOpenBrandEditor: () => void;
  onOpenSettings: () => void;
  onClearHistory: () => void;
  onSpinAll: () => void;
  spinAllDisabled: boolean;
  onLogout: () => void;
}

export default function Header({
  brand, activeTab, setActiveTab, onOpenBrandEditor, onOpenSettings, onClearHistory, onSpinAll, spinAllDisabled, onLogout
}: HeaderProps) {
  return (
    <header>
      <div className="logo" id="logo-display" title="Click ✏️ to customize">
        <span id="logo-main">{brand.logoMain}</span><span className="s" id="logo-accent" style={{ color: brand.accentColor }}>{brand.logoAccent}</span>
      </div>
      <div className="logo-div"></div>
      <div className="logo-sub" id="logo-sub-display">{brand.logoSub}</div>
      <button className="icon-btn" onClick={onOpenBrandEditor} title="Customize branding" style={{ marginLeft: '6px', fontSize: '14px', color: 'var(--muted)' }}>✏️</button>
      <div className="tabs">
        <button className={`tab-btn ${activeTab === 'board' ? 'active' : ''}`} onClick={() => setActiveTab('board')}>🎡 Board</button>
        <button className={`tab-btn ${activeTab === 'formulas' ? 'active' : ''}`} onClick={() => setActiveTab('formulas')}>🧪 Formula Builder</button>
      </div>
      <div className="hright">
        <button className="btn" onClick={onClearHistory}>Clear history</button>
        <button className="btn" onClick={onOpenSettings}>🎬 Win Screen</button>
        <button className="btn btn-fire" onClick={onSpinAll} disabled={spinAllDisabled}>🔥 Spin All</button>
        <button className="icon-btn" onClick={onLogout} title="Logout" style={{ marginLeft: '8px' }}>🚪</button>
      </div>
    </header>
  );
}
