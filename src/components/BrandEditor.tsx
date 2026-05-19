import { BrandSettings } from "@/lib/types";
import { useState, useEffect } from "react";

interface BrandEditorProps {
  open: boolean;
  onClose: () => void;
  brand: BrandSettings;
  onSave: (updates: Partial<BrandSettings>) => void;
}

export default function BrandEditor({ open, onClose, brand, onSave }: BrandEditorProps) {
  const [main, setMain] = useState(brand.logoMain);
  const [accent, setAccent] = useState(brand.logoAccent);
  const [sub, setSub] = useState(brand.logoSub);
  const [color, setColor] = useState(brand.accentColor);

  useEffect(() => {
    if (open) {
      setMain(brand.logoMain);
      setAccent(brand.logoAccent);
      setSub(brand.logoSub);
      setColor(brand.accentColor);
    }
  }, [open, brand]);

  const handleApply = () => {
    onSave({
      logoMain: main.trim() || 'Chef Vibe',
      logoAccent: accent || '$',
      logoSub: sub.trim() || 'The Cook Up',
      accentColor: color
    });
    onClose();
  };

  return (
    <>
      <div className={`settings-backdrop ${open ? 'open' : ''}`} onClick={onClose}></div>
      <div id="brand-settings" style={{ display: open ? 'flex' : 'none', position: 'fixed', inset: 0, zIndex: 2000, alignItems: 'flex-start', justifyContent: 'flex-start', padding: '80px 0 0 28px', pointerEvents: 'none' }}>
        <div className="settings-panel" style={{ pointerEvents: 'auto' }}>
          <div className="settings-title">
            Customize Branding
            <button className="icon-btn" onClick={onClose} style={{ fontSize: '17px' }}>✕</button>
          </div>

          <div className="settings-section">
            <div className="settings-label">Name (left side)</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <input className="text-flash-input" style={{ fontSize: '28px', flex: 1, marginBottom: 0 }} maxLength={20} value={main} onChange={e => setMain(e.target.value)} />
              <input className="text-flash-input" style={{ fontSize: '28px', width: '52px', textAlign: 'center', marginBottom: 0 }} maxLength={2} value={accent} onChange={e => setAccent(e.target.value)} />
            </div>
            <div className="settings-label" style={{ marginTop: '2px', fontSize: '10px', color: 'var(--muted2)' }}>The accent character gets the color treatment</div>
          </div>

          <div className="settings-section">
            <div className="settings-label">Tagline (right side)</div>
            <input className="text-flash-input" style={{ fontSize: '20px' }} maxLength={30} value={sub} onChange={e => setSub(e.target.value)} />
          </div>

          <div className="settings-section">
            <div className="settings-label">Accent Color</div>
            <div className="color-row">
              {['#ff4d00','#ffe100','#00e5a0','#00b8ff','#c850ff','#ff3d6e','#ffffff','#00ff88'].map(c => (
                <div key={c} className={`color-dot ${color === c ? 'active' : ''}`} style={{ background: c }} onClick={() => setColor(c)}></div>
              ))}
            </div>
            <div style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <label style={{ fontSize: '12px', color: 'var(--muted)' }}>Custom:</label>
              <input type="color" value={color} onChange={e => setColor(e.target.value)} style={{ width: '36px', height: '28px', border: '1px solid var(--border2)', borderRadius: '6px', background: 'none', cursor: 'pointer', padding: '2px' }} />
            </div>
          </div>

          <div className="settings-section">
            <div className="settings-label">Preview</div>
            <div style={{ background: 'var(--surface2)', borderRadius: '10px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '32px', lineHeight: 1, letterSpacing: '0.03em' }}>
                <span>{main || 'Chef Vibe'}</span><span style={{ color: color }}>{accent || '$'}</span>
              </div>
              <div style={{ width: '1px', height: '20px', background: 'var(--border2)' }}></div>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '18px', letterSpacing: '0.08em', color: 'var(--muted)' }}>{sub || 'The Cook Up'}</div>
            </div>
          </div>

          <button className="settings-close" onClick={handleApply}>Apply</button>
        </div>
      </div>
    </>
  );
}
