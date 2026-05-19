import { WinStyle, TileMode } from "@/lib/types";
import { COMBO_COLORS } from "@/lib/constants";

interface WinSettingsProps {
  open: boolean;
  onClose: () => void;
  winStyle: WinStyle;
  setWinStyle: (s: WinStyle) => void;
  flashText: string;
  setFlashText: (t: string) => void;
  flashColor: string;
  setFlashColor: (c: string) => void;
  tileMode: TileMode;
  setTileMode: (m: TileMode) => void;
  uploadedFile: { url: string; type: string; name: string } | null;
  setUploadedFile: (f: { url: string; type: string; name: string } | null) => void;
}

export default function WinSettings({
  open, onClose, winStyle, setWinStyle, flashText, setFlashText, flashColor, setFlashColor,
  tileMode, setTileMode, uploadedFile, setUploadedFile
}: WinSettingsProps) {
  
  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedFile({ url, type: file.type, name: file.name });
  };

  return (
    <>
      <div className={`settings-backdrop ${open ? 'open' : ''}`} onClick={onClose}></div>
      <div id="win-settings" className={open ? 'open' : ''}>
        <div className="settings-panel">
          <div className="settings-title">
            Win Screen
            <button className="icon-btn" onClick={onClose} style={{ fontSize: '17px' }}>✕</button>
          </div>
          
          <div className="settings-section">
            <div className="settings-label">Style</div>
            <div className="style-options">
              <div className={`style-opt ${winStyle === 'confetti' ? 'selected' : ''}`} onClick={() => setWinStyle('confetti')}>
                <span className="style-opt-icon">🎊</span>
                <div><div className="style-opt-name">Confetti Explosion</div><div className="style-opt-desc">Classic celebration rain</div></div>
              </div>
              <div className={`style-opt ${winStyle === 'textflash' ? 'selected' : ''}`} onClick={() => setWinStyle('textflash')}>
                <span className="style-opt-icon">💥</span>
                <div><div className="style-opt-name">Big Text Flash</div><div className="style-opt-desc">Custom word slams the screen</div></div>
              </div>
              <div className={`style-opt ${winStyle === 'gif' ? 'selected' : ''}`} onClick={() => setWinStyle('gif')}>
                <span className="style-opt-icon">🎭</span>
                <div><div className="style-opt-name">GIF / Image Takeover</div><div className="style-opt-desc">Your file floods the screen</div></div>
              </div>
              <div className={`style-opt ${winStyle === 'combo' ? 'selected' : ''}`} onClick={() => setWinStyle('combo')}>
                <span className="style-opt-icon">🔥</span>
                <div><div className="style-opt-name">Combo Mode</div><div className="style-opt-desc">Confetti + big result chips</div></div>
              </div>
            </div>
          </div>
          
          {winStyle === 'textflash' && (
            <div className="settings-section">
              <div className="settings-label">Flash Text</div>
              <input className="text-flash-input" value={flashText} maxLength={20} onChange={(e) => setFlashText(e.target.value.toUpperCase())} />
              
              <div className="settings-label" style={{ marginTop: '9px' }}>Text Color</div>
              <div className="color-row">
                {[...COMBO_COLORS, '#ffffff'].map(c => (
                  <div key={c} className={`color-dot ${flashColor === c ? 'active' : ''}`} style={{ background: c }} onClick={() => setFlashColor(c)}></div>
                ))}
              </div>
            </div>
          )}
          
          {winStyle === 'gif' && (
            <div className="settings-section">
              <div className="settings-label">Upload File</div>
              <div className="settings-label" style={{ color: 'var(--muted)', fontSize: '11px', textTransform: 'none', letterSpacing: 0, marginBottom: '7px', fontWeight: 400 }}>GIF · PNG · JPG · WebP · MP4 · WebM</div>
              
              <div className="upload-area">
                <input type="file" accept="image/*,video/mp4,video/webm" onChange={handleUpload} style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%', height: '100%' }} />
                <div className="upload-icon">⬆️</div>
                <div className="upload-text"><strong>Click to upload</strong>GIF, PNG, JPG, MP4, WebM</div>
              </div>
              
              {uploadedFile && (
                <div className="upload-preview" style={{ display: 'flex' }}>
                  {!uploadedFile.type.startsWith('video') && <img src={uploadedFile.url} alt="" style={{ width: '32px', height: '32px', objectFit: 'cover', borderRadius: '4px' }} />}
                  <span className="upload-preview-name">{uploadedFile.name}</span>
                  <button className="upload-preview-remove" onClick={() => setUploadedFile(null)}>✕</button>
                </div>
              )}
              
              <div className="settings-label" style={{ marginTop: '13px' }}>Tile Mode</div>
              <div className="style-options">
                <div className={`style-opt ${tileMode === 'flood' ? 'selected' : ''}`} onClick={() => setTileMode('flood')}>
                  <span className="style-opt-icon">🌊</span>
                  <div><div className="style-opt-name">Flood — rise from bottom</div><div className="style-opt-desc">Copies float up and off screen</div></div>
                </div>
                <div className={`style-opt ${tileMode === 'single' ? 'selected' : ''}`} onClick={() => setTileMode('single')}>
                  <span className="style-opt-icon">🎯</span>
                  <div><div className="style-opt-name">Single — center takeover</div><div className="style-opt-desc">One big centered image</div></div>
                </div>
              </div>
            </div>
          )}
          
          <button className="settings-close" onClick={onClose}>Done</button>
        </div>
      </div>
    </>
  );
}
