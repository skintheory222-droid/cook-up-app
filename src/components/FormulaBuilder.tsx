import { FormulaFolder, Wheel, Formula } from "@/lib/types";
import FormulaSidebar from "./FormulaSidebar";
import FormulaCard from "./FormulaCard";

interface FormulaBuilderProps {
  wheels: Wheel[];
  folders: FormulaFolder[];
  activeFolderId: string | null;
  setActiveFolderId: (id: string) => void;
  onAddFolder: () => void;
  onUpdateFolder: (id: string, updates: Partial<FormulaFolder>) => void;
  onRemoveFolder: (id: string) => void;
  onAddFormula: (folderId: string) => void;
  onUpdateFormula: (folderId: string, formulaId: string, updates: Partial<Formula>) => void;
  onRemoveFormula: (folderId: string, formulaId: string) => void;
}

export default function FormulaBuilder({
  wheels, folders, activeFolderId, setActiveFolderId, onAddFolder, onUpdateFolder, onRemoveFolder,
  onAddFormula, onUpdateFormula, onRemoveFormula
}: FormulaBuilderProps) {
  
  const activeFolder = folders.find(f => f.id === activeFolderId);

  return (
    <div className="formula-layout">
      <FormulaSidebar 
        folders={folders}
        activeFolderId={activeFolderId}
        setActiveFolderId={setActiveFolderId}
        onAddFolder={onAddFolder}
        onUpdateFolder={onUpdateFolder}
        onRemoveFolder={onRemoveFolder}
      />
      
      <div className="formula-main">
        {!activeFolder ? (
          <div className="no-folder">Select a folder to view formulas, or create one.</div>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '26px', letterSpacing: '0.06em' }}>{activeFolder.name}</div>
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{activeFolder.formulas.length} formula{activeFolder.formulas.length !== 1 ? 's' : ''}</div>
            </div>
            
            <div className="formula-list">
              {activeFolder.formulas.map(f => (
                <FormulaCard 
                  key={f.id} 
                  formula={f} 
                  wheels={wheels}
                  onUpdate={(id, updates) => onUpdateFormula(activeFolder.id, id, updates)}
                  onRemove={(id) => onRemoveFormula(activeFolder.id, id)}
                />
              ))}
            </div>
            
            <button className="add-formula-btn" onClick={() => onAddFormula(activeFolder.id)}>
              <span style={{ fontSize: '20px' }}>+</span><span>New Formula</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
