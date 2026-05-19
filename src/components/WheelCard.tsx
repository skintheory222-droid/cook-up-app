import { Wheel } from "@/lib/types";
import { PALETTES } from "@/lib/constants";
import WheelCanvas from "./WheelCanvas";
import { useState } from "react";

interface WheelCardProps {
  wheel: Wheel;
  onUpdate: (id: string, updates: Partial<Wheel>) => void;
  onRemove: (id: string) => void;
  onSpin: (id: string) => void;
  dragWheelId: string | null;
  setDragWheelId: (id: string | null) => void;
  onReorder: (fromId: string, toId: string) => void;
}

export default function WheelCard({
  wheel, onUpdate, onRemove, onSpin, dragWheelId, setDragWheelId, onReorder
}: WheelCardProps) {
  const [dragTarget, setDragTarget] = useState(false);

  const toggleEditor = () => onUpdate(wheel.id, { editorOpen: !wheel.editorOpen });
  const toggleTitleEdit = () => {
    if (wheel.editingTitle) onUpdate(wheel.id, { editingTitle: false });
    else onUpdate(wheel.id, { editingTitle: true });
  };
  
  const handleSliceUpdate = (idx: number, val: string) => {
    const newSlices = [...wheel.slices];
    newSlices[idx] = val;
    onUpdate(wheel.id, { slices: newSlices });
  };
  
  const removeSlice = (idx: number) => {
    if (wheel.slices.length <= 2) return;
    const newSlices = [...wheel.slices];
    newSlices.splice(idx, 1);
    onUpdate(wheel.id, { slices: newSlices });
  };
  
  const addSlice = () => {
    onUpdate(wheel.id, { slices: [...wheel.slices, 'New option'] });
  };

  return (
    <div 
      className={`wheel-card ${dragWheelId === wheel.id ? 'dragging' : ''} ${dragTarget ? 'drag-target' : ''}`}
      draggable
      onDragStart={(e) => { setDragWheelId(wheel.id); e.dataTransfer.effectAllowed = 'move'; }}
      onDragEnd={() => setDragWheelId(null)}
      onDragOver={(e) => { e.preventDefault(); if (dragWheelId && dragWheelId !== wheel.id) setDragTarget(true); }}
      onDragLeave={() => setDragTarget(false)}
      onDrop={(e) => { e.preventDefault(); setDragTarget(false); if (dragWheelId && dragWheelId !== wheel.id) onReorder(dragWheelId, wheel.id); }}
    >
      <div className="wcard-header">
        <span className="drag-handle" title="Drag to reorder">⠿</span>
        {wheel.editingTitle ? (
          <input 
            className="title-inp" 
            autoFocus
            defaultValue={wheel.title} 
            onBlur={(e) => { onUpdate(wheel.id, { title: e.target.value.trim().toUpperCase() || wheel.title, editingTitle: false }) }}
            onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
          />
        ) : (
          <div className="wtitle">{wheel.title}</div>
        )}
        <button className="icon-btn" onClick={toggleTitleEdit} title="Rename">✏️</button>
        <button className="icon-btn danger" onClick={() => onRemove(wheel.id)} title="Remove">✕</button>
      </div>

      <div className="canvas-wrap">
        <div className="wheel-pointer"></div>
        <WheelCanvas wheel={wheel} />
      </div>

      <button className="spin-btn" onClick={() => onSpin(wheel.id)} disabled={wheel.spinning}>
        {wheel.spinning ? 'COOKING...' : 'SPIN'}
      </button>

      <div className="result-box">
        <span className="result-label">landed on</span>
        <span className="result-value">{wheel.result || '—'}</span>
      </div>

      <div className="palette-row">
        {PALETTES.map((p, i) => (
          <div 
            key={i} 
            className={`pal-swatch ${i === wheel.paletteIdx ? 'active' : ''}`} 
            style={{ background: p.colors[0] }} 
            title={p.name} 
            onClick={() => onUpdate(wheel.id, { paletteIdx: i })}
          ></div>
        ))}
      </div>

      <button className="editor-toggle-btn" onClick={toggleEditor}>
        {wheel.editorOpen ? '▲ Close editor' : '✏️ Edit options'}
      </button>

      <div className={`editor-panel ${wheel.editorOpen ? 'open' : ''}`}>
        <div className="editor-label">Options</div>
        <div>
          {wheel.slices.map((s, i) => {
            const pal = PALETTES[wheel.paletteIdx]?.colors || PALETTES[0].colors;
            return (
              <div key={i} className="slice-row">
                <div className="slice-dot" style={{ background: pal[i % pal.length] }}></div>
                <input 
                  className="slice-input" 
                  value={s} 
                  onChange={(e) => handleSliceUpdate(i, e.target.value)} 
                />
                <button className="icon-btn danger" onClick={() => removeSlice(i)}>✕</button>
              </div>
            );
          })}
        </div>
        <button className="add-slice-btn" onClick={addSlice}>+ Add option</button>
      </div>
    </div>
  );
}
