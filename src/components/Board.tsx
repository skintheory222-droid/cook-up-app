import { Wheel, WheelFolder } from "@/lib/types";
import WheelCard from "./WheelCard";

interface BoardProps {
  wheels: Wheel[];
  activeFolderId: string;
  folders: WheelFolder[];
  setActiveFolderId: (id: string) => void;
  onUpdateWheel: (id: string, updates: Partial<Wheel>) => void;
  onRemoveWheel: (id: string) => void;
  onAddWheel: () => void;
  onSpinWheel: (id: string) => void;
  dragWheelId: string | null;
  setDragWheelId: (id: string | null) => void;
  onReorderWheels: (fromId: string, toId: string) => void;
}

export default function Board({
  wheels, activeFolderId, folders, setActiveFolderId, onUpdateWheel, onRemoveWheel, onAddWheel, onSpinWheel, dragWheelId, setDragWheelId, onReorderWheels
}: BoardProps) {
  
  const getVisibleWheels = () => {
    if (activeFolderId === 'home') return wheels;
    const folder = folders.find(f => f.id === activeFolderId);
    if (!folder) return wheels;
    return wheels.filter(w => folder.wheelIds.includes(w.id));
  };

  const visibleWheels = getVisibleWheels();
  const folder = folders.find(f => f.id === activeFolderId);

  return (
    <>
      {activeFolderId !== 'home' && (
        <div className="breadcrumb" style={{ display: 'flex' }}>
          <span className="crumb-home" onClick={() => setActiveFolderId('home')}>🏠 All Wheels</span>
          <span className="crumb-sep">›</span>
          <span className="crumb-current">{folder?.name}</span>
        </div>
      )}
      
      <div className="board">
        {visibleWheels.map(w => (
          <WheelCard 
            key={w.id} 
            wheel={w} 
            onUpdate={onUpdateWheel} 
            onRemove={onRemoveWheel} 
            onSpin={onSpinWheel}
            dragWheelId={dragWheelId}
            setDragWheelId={setDragWheelId}
            onReorder={onReorderWheels}
          />
        ))}
        
        <div className="add-tile" onClick={onAddWheel}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
          </svg>
          <span>Add wheel</span>
        </div>
      </div>
    </>
  );
}
