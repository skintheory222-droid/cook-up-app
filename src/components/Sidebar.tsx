import { WheelFolder } from "@/lib/types";
import { useState } from "react";

interface SidebarProps {
  folders: WheelFolder[];
  activeFolderId: string;
  setActiveFolderId: (id: string) => void;
  onAddFolder: () => void;
  onUpdateFolder: (id: string, updates: Partial<WheelFolder>) => void;
  onRemoveFolder: (id: string) => void;
  onDropWheelOnFolder: (folderId: string) => void;
}

export default function Sidebar({
  folders, activeFolderId, setActiveFolderId, onAddFolder, onUpdateFolder, onRemoveFolder, onDropWheelOnFolder
}: SidebarProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const totalWheels = folders.find(f => f.id === 'home')?.wheelIds.length || 0; // In our state, 'home' has all wheels initially but then wheelIds array gets out of sync? Wait, home represents all wheels. Let's just use the length of the wheelIds for simplicity, except home which needs the total.

  return (
    <div className="sidebar" id="sidebar">
      <div className="sidebar-label">Wheel Sets</div>
      {folders.map(f => {
        const isHome = f.id === 'home';
        return (
          <div
            key={f.id}
            className={`folder-item ${activeFolderId === f.id ? 'active' : ''} ${dragOverId === f.id ? 'drag-over' : ''}`}
            onClick={() => setActiveFolderId(f.id)}
            onDragOver={(e) => { e.preventDefault(); setDragOverId(f.id); }}
            onDragLeave={() => setDragOverId(null)}
            onDrop={(e) => { e.preventDefault(); setDragOverId(null); onDropWheelOnFolder(f.id); }}
          >
            <span className="folder-icon">{isHome ? '🏠' : '📁'}</span>
            
            {editingId === f.id && !isHome ? (
              <input
                autoFocus
                className="folder-name-inp"
                defaultValue={f.name}
                onBlur={(e) => { setEditingId(null); onUpdateFolder(f.id, { name: e.target.value.trim() || f.name }); }}
                onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
              />
            ) : (
              <span className="folder-name" onDoubleClick={() => !isHome && setEditingId(f.id)}>{f.name}</span>
            )}

            <span className="folder-count">{isHome ? 'All' : f.wheelIds.length}</span>
            
            {!isHome && (
              <button className="icon-btn danger" onClick={(e) => { e.stopPropagation(); onRemoveFolder(f.id); }} title="Delete folder" style={{ fontSize: '11px' }}>✕</button>
            )}
          </div>
        );
      })}
      <div className="add-folder-btn" onClick={onAddFolder}>
        <span>+</span><span>New Set</span>
      </div>
    </div>
  );
}
