import { SpinResult, Formula, WinStyle, TileMode } from "@/lib/types";
import { COMBO_COLORS } from "@/lib/constants";
import { useEffect, useRef } from "react";

interface WinOverlayProps {
  active: boolean;
  onClose: () => void;
  results: SpinResult[];
  match: Formula | null;
  winStyle: WinStyle;
  flashText: string;
  flashColor: string;
  tileMode: TileMode;
  uploadedFile: { url: string; type: string; name: string } | null;
}

export default function WinOverlay({
  active, onClose, results, match, winStyle, flashText, flashColor, tileMode, uploadedFile
}: WinOverlayProps) {
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    if (!active) {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      return;
    }

    if (winStyle === 'confetti' || winStyle === 'combo') {
      const cv = canvasRef.current;
      if (!cv) return;
      cv.width = window.innerWidth;
      cv.height = window.innerHeight;
      const ctx = cv.getContext('2d');
      if (!ctx) return;

      const colors = ['#ff4d00','#ffe100','#00e5a0','#00b8ff','#c850ff','#ff3d6e','#fff','#ff8c00'];
      const pieces = Array.from({ length: 200 }, () => ({
        x: Math.random() * cv.width, y: -20 - Math.random() * 200,
        w: 5 + Math.random() * 9, h: 3 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        speed: 2.5 + Math.random() * 4, angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.18, drift: (Math.random() - 0.5) * 1.5,
      }));

      const frame = () => {
        ctx.clearRect(0, 0, cv.width, cv.height);
        let alive = false;
        pieces.forEach(p => {
          p.y += p.speed; p.x += p.drift; p.angle += p.spin;
          if (p.y < cv.height + 20) alive = true;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle);
          ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
        });
        if (alive) animRef.current = requestAnimationFrame(frame);
      };
      animRef.current = requestAnimationFrame(frame);
    }
  }, [active, winStyle]);

  if (!active) return null;

  return (
    <div id="win-overlay" className="active" onClick={onClose}>
      <div className="win-inner">
        <canvas id="confetti-canvas" ref={canvasRef} style={{ display: (winStyle === 'confetti' || winStyle === 'combo') ? 'block' : 'none' }}></canvas>
        
        {winStyle === 'gif' && uploadedFile && (
          <div className="gif-tiler" id="gif-tiler">
            {tileMode === 'single' ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
                {uploadedFile.type.startsWith('video') ? (
                  <video src={uploadedFile.url} autoPlay loop muted playsInline style={{ maxWidth: '75vmin', maxHeight: '75vmin', objectFit: 'contain', borderRadius: '14px', boxShadow: '0 0 80px rgba(0,0,0,0.9)' }} />
                ) : (
                  <img src={uploadedFile.url} style={{ maxWidth: '75vmin', maxHeight: '75vmin', objectFit: 'contain', borderRadius: '14px', boxShadow: '0 0 80px rgba(0,0,0,0.9)' }} />
                )}
              </div>
            ) : (
              Array.from({ length: 12 }).map((_, i) => {
                const x = (i / 12) * 100 + (Math.random() * 8 - 4);
                const rot = (Math.random() - 0.5) * 60;
                const dur = 2 + Math.random() * 2;
                const delay = Math.random() * 2;
                const style = { position: 'absolute' as const, left: `${x}%`, width: '110px', height: '110px', objectFit: 'cover' as const, borderRadius: '10px', '--rot': `${rot}deg` as any, animation: `gifFloat ${dur}s ${delay}s linear both` };
                return uploadedFile.type.startsWith('video') ? (
                  <video key={i} src={uploadedFile.url} autoPlay loop muted playsInline style={style} />
                ) : (
                  <img key={i} src={uploadedFile.url} style={style} />
                );
              })
            )}
          </div>
        )}
        
        <div className="win-content">
          {match && <div className="win-dish-name">{match.dish}</div>}
          
          {winStyle === 'textflash' && (
            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(56px, 11vw, 110px)', letterSpacing: '0.06em', color: flashColor, lineHeight: 0.9, textShadow: `0 0 60px ${flashColor}55, 0 0 120px ${flashColor}22`, marginBottom: '22px' }}>
              {flashText || "LET'S COOK"}
            </div>
          )}
          
          <div className="win-combo-label">{match ? 'The combo that made it' : 'The combo'}</div>
          <div className="win-chips">
            {results.map((r, i) => (
              <div key={i} className="win-chip" style={{ background: `${COMBO_COLORS[i % COMBO_COLORS.length]}33`, color: COMBO_COLORS[i % COMBO_COLORS.length], border: `2px solid ${COMBO_COLORS[i % COMBO_COLORS.length]}66` }}>
                {r.value}
              </div>
            ))}
          </div>
          
          {match?.description && <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)', fontStyle: 'italic', marginBottom: '20px', maxWidth: '480px' }}>{match.description}</div>}
          
          <div className="win-dismiss">tap anywhere to dismiss</div>
        </div>
      </div>
    </div>
  );
}
