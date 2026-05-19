import { FormulaFolder } from "@/lib/types";
import { useState } from "react";

interface FormulaSidebarProps {
  folders: FormulaFolder[];
  activeFolderId: string | null;
  setActiveFolderId: (id: string) => void;
  onAddFolder: () => void;
  onUpdateFolder: (id: string, updates: Partial<FormulaFolder>) => void;
  onRemoveFolder: (id: string) => void;
}

export default function FormulaSidebar({
  folders, activeFolderId, setActiveFolderId, onAddFolder, onUpdateFolder, onRemoveFolder
}: FormulaSidebarProps) {
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <div className="formula-sidebar">
      <div className="sidebar-label">Formula Folders</div>
      {folders.map(ff => (
        <div 
          key={ff.id} 
          className={`formula-folder-item ${activeFolderId === ff.id ? 'active' : ''}`}
          onClick={() => setActiveFolderId(ff.id)}
        >
          <button 
            className={`ff-toggle ${ff.active ? 'on' : ''}`} 
            title={ff.active ? 'Active' : 'Inactive'} 
            onClick={(e) => { e.stopPropagation(); onUpdateFolder(ff.id, { active: !ff.active }); }}
          >
            {ff.active ? '●' : '○'}
          </button>
          <span className="folder-icon">📁</span>
          
          {editingId === ff.id ? (
            <input 
              autoFocus
              className="folder-name-inp" 
              defaultValue={ff.name} 
              onBlur={(e) => { setEditingId(null); onUpdateFolder(ff.id, { name: e.target.value.trim() || ff.name }); }}
              onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
            />
          ) : (
            <span className="folder-name" onDoubleClick={() => setEditingId(ff.id)}>{ff.name}</span>
          )}
          
          <button className="icon-btn danger" onClick={(e) => { e.stopPropagation(); onRemoveFolder(ff.id); }} style={{ fontSize: '11px' }}>✕</button>
        </div>
      ))}
      <div className="add-folder-btn" onClick={onAddFolder}>
        <span>+</span><span>New Folder</span>
      </div>
    </div>
  );
}
