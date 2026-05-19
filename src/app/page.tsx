"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import Board from "@/components/Board";
import SpinBar from "@/components/SpinBar";
import HistorySection from "@/components/HistorySection";
import FormulaBuilder from "@/components/FormulaBuilder";
import WinOverlay from "@/components/WinOverlay";
import WinSettings from "@/components/WinSettings";
import BrandEditor from "@/components/BrandEditor";
import { useWheels } from "@/hooks/useWheels";
import { useFormulas } from "@/hooks/useFormulas";
import { useBrand } from "@/hooks/useBrand";
import { useSpinHistory } from "@/hooks/useSpinHistory";
import { WinStyle, TileMode, SpinResult, Formula } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function Home() {
  const [activeTab, setActiveTab] = useState<'board' | 'formulas'>('board');
  const [brandEditorOpen, setBrandEditorOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  
  const [winStyle, setWinStyle] = useState<WinStyle>('confetti');
  const [flashText, setFlashText] = useState("LET'S COOK");
  const [flashColor, setFlashColor] = useState("#ffe100");
  const [tileMode, setTileMode] = useState<TileMode>('flood');
  const [uploadedFile, setUploadedFile] = useState<{ url: string; type: string; name: string } | null>(null);

  const [winActive, setWinActive] = useState(false);
  const [winResults, setWinResults] = useState<SpinResult[]>([]);
  const [winMatch, setWinMatch] = useState<Formula | null>(null);
  const [spinAllDisabled, setSpinAllDisabled] = useState(false);
  const [comboValues, setComboValues] = useState<string[]>([]);
  const [dragWheelId, setDragWheelId] = useState<string | null>(null);

  const { wheels, setWheels, folders: wheelFolders, activeFolderId: activeWheelFolderId, setActiveFolderId: setActiveWheelFolderId, updateWheel, addWheel, removeWheel, addFolder: addWFolder, updateFolder: updateWFolder, removeFolder: removeWFolder, loading: wheelsLoading } = useWheels();
  const { folders: formulaFolders, activeFolderId: activeFormulaFolderId, setActiveFolderId: setActiveFormulaFolderId, addFolder: addFFolder, updateFolder: updateFFolder, removeFolder: removeFFolder, addFormula, updateFormula, removeFormula } = useFormulas();
  const { brand, updateBrand } = useBrand();
  const { history, addHistory, clearHistory } = useSpinHistory();
  
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
  };

  const getVisibleWheels = () => {
    if (activeWheelFolderId === 'home') return wheels;
    const folder = wheelFolders.find(f => f.id === activeWheelFolderId);
    if (!folder) return wheels;
    return wheels.filter(w => folder.wheelIds.includes(w.id));
  };

  const spinWheel = (id: string) => {
    const wIndex = wheels.findIndex(x => x.id === id);
    if (wIndex < 0) return;
    const w = wheels[wIndex];
    if (w.spinning || !w.slices.length) return;

    updateWheel(id, { spinning: true });
    
    const n = w.slices.length;
    const arc = (2 * Math.PI) / n;
    const extraSpins = (6 + Math.random() * 6) * 2 * Math.PI;
    const targetSlice = Math.floor(Math.random() * n);
    const targetAngle = -(targetSlice * arc + arc / 2) - w.angle;
    const totalRot = extraSpins + ((targetAngle % (2 * Math.PI)) + (2 * Math.PI)) % (2 * Math.PI);
    const duration = 3200 + Math.random() * 1800;
    const startAngle = w.angle;
    const startTime = performance.now();

    const frame = (now: number) => {
      const t = Math.min((now - startTime) / duration, 1);
      const e = 1 - Math.pow(1 - t, 4.5);
      
      setWheels(prev => prev.map(pw => pw.id === id ? { ...pw, angle: startAngle + totalRot * e } : pw));

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        const result = w.slices[targetSlice];
        setWheels(prev => prev.map(pw => pw.id === id ? { 
          ...pw, 
          angle: startAngle + totalRot, 
          spinning: false, 
          result 
        } : pw));
      }
    };
    requestAnimationFrame(frame);
  };

  const checkFormulas = (results: SpinResult[]) => {
    for (const ff of formulaFolders) {
      if (!ff.active) continue;
      for (const f of ff.formulas) {
        if (!f.active) continue;
        if (f.conditions.length === 0) continue;
        const allMatch = f.conditions.every(cond => {
          const res = results.find(r => {
            const ww = wheels.find(wx => wx.id === cond.wheelId);
            return ww && ww.title === r.wheel;
          });
          return res && res.value === cond.value;
        });
        if (allMatch) return f;
      }
    }
    return null;
  };

  const spinAll = () => {
    setSpinAllDisabled(true);
    const visible = getVisibleWheels();
    visible.forEach((w, i) => setTimeout(() => spinWheel(w.id), i * 220));
    
    const maxDur = 5800;
    setTimeout(() => {
      setSpinAllDisabled(false);
      setWheels(currentWheels => {
        const currentVisible = activeWheelFolderId === 'home' 
          ? currentWheels 
          : currentWheels.filter(w => wheelFolders.find(f => f.id === activeWheelFolderId)?.wheelIds.includes(w.id));
          
        const results = currentVisible.map(w => ({ wheel: w.title, value: w.result })).filter(r => r.value) as SpinResult[];
        
        if (results.length) {
          const values = results.map(r => r.value);
          setComboValues(values);
          const match = checkFormulas(results);
          addHistory(results, match);
          setWinResults(results);
          setWinMatch(match);
          setWinActive(true);
        }
        return currentWheels;
      });
    }, maxDur);
  };

  const handleReorderWheels = (fromId: string, toId: string) => {
    const fromIndex = wheels.findIndex(w => w.id === fromId);
    const toIndex = wheels.findIndex(w => w.id === toId);
    if (fromIndex < 0 || toIndex < 0) return;
    
    const newWheels = [...wheels];
    const [moved] = newWheels.splice(fromIndex, 1);
    newWheels.splice(toIndex, 0, moved);
    
    newWheels.forEach((w, i) => { w.sortOrder = i; });
    setWheels(newWheels);
    updateWheel(fromId, { sortOrder: toIndex });
  };

  const handleDropWheelOnFolder = (folderId: string) => {
    if (!dragWheelId || folderId === 'home') return;
    const folder = wheelFolders.find(f => f.id === folderId);
    if (!folder) return;
    if (!folder.wheelIds.includes(dragWheelId)) {
      updateWFolder(folderId, { wheelIds: [...folder.wheelIds, dragWheelId] });
    }
  };

  if (wheelsLoading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}><div className="logo"><span className="s" style={{ color: 'var(--orange)' }}>COOKING...</span></div></div>;

  return (
    <>
      <Header 
        brand={brand}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenBrandEditor={() => setBrandEditorOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onClearHistory={() => { clearHistory(); setComboValues([]); }}
        onSpinAll={spinAll}
        spinAllDisabled={spinAllDisabled}
        onLogout={handleLogout}
      />

      <BrandEditor 
        open={brandEditorOpen}
        onClose={() => setBrandEditorOpen(false)}
        brand={brand}
        onSave={updateBrand}
      />

      <div className="app-body" style={{ display: activeTab === 'board' ? 'flex' : 'none' }}>
        <Sidebar 
          folders={wheelFolders}
          activeFolderId={activeWheelFolderId}
          setActiveFolderId={setActiveWheelFolderId}
          onAddFolder={addWFolder}
          onUpdateFolder={updateWFolder}
          onRemoveFolder={removeWFolder}
          onDropWheelOnFolder={handleDropWheelOnFolder}
        />
        <div className="main">
          <SpinBar onSpinAll={spinAll} spinAllDisabled={spinAllDisabled} comboValues={comboValues} />
          <Board 
            wheels={wheels}
            folders={wheelFolders}
            activeFolderId={activeWheelFolderId}
            setActiveFolderId={setActiveWheelFolderId}
            onUpdateWheel={updateWheel}
            onRemoveWheel={removeWheel}
            onAddWheel={addWheel}
            onSpinWheel={spinWheel}
            dragWheelId={dragWheelId}
            setDragWheelId={setDragWheelId}
            onReorderWheels={handleReorderWheels}
          />
          <HistorySection history={history} onClearHistory={() => { clearHistory(); setComboValues([]); }} />
        </div>
      </div>

      <div style={{ display: activeTab === 'formulas' ? 'block' : 'none' }}>
        <FormulaBuilder 
          wheels={wheels}
          folders={formulaFolders}
          activeFolderId={activeFormulaFolderId}
          setActiveFolderId={setActiveFormulaFolderId}
          onAddFolder={addFFolder}
          onUpdateFolder={updateFFolder}
          onRemoveFolder={removeFFolder}
          onAddFormula={addFormula}
          onUpdateFormula={updateFormula}
          onRemoveFormula={removeFormula}
        />
      </div>

      <WinOverlay 
        active={winActive}
        onClose={() => setWinActive(false)}
        results={winResults}
        match={winMatch}
        winStyle={winStyle}
        flashText={flashText}
        flashColor={flashColor}
        tileMode={tileMode}
        uploadedFile={uploadedFile}
      />

      <WinSettings 
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        winStyle={winStyle}
        setWinStyle={setWinStyle}
        flashText={flashText}
        setFlashText={setFlashText}
        flashColor={flashColor}
        setFlashColor={setFlashColor}
        tileMode={tileMode}
        setTileMode={setTileMode}
        uploadedFile={uploadedFile}
        setUploadedFile={setUploadedFile}
      />
    </>
  );
}
