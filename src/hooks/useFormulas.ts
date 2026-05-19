import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { FormulaFolder, Formula } from '@/lib/types';
import { genId, debounce } from '@/lib/utils';

export function useFormulas() {
  const [folders, setFolders] = useState<FormulaFolder[]>([]);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    const [{ data: ffData }, { data: fData }] = await Promise.all([
      supabase.from('formula_folders').select('*'),
      supabase.from('formulas').select('*')
    ]);

    if (!ffData) return;

    const loadedFolders: FormulaFolder[] = ffData.map(ff => ({
      id: ff.id,
      name: ff.name,
      active: ff.active,
      formulas: (fData || []).filter(f => f.folder_id === ff.id).map(f => ({
        id: f.id,
        folderId: f.folder_id,
        dish: f.dish,
        description: f.description,
        conditions: f.conditions,
        active: f.active
      }))
    }));

    setFolders(loadedFolders);
    if (loadedFolders.length > 0) setActiveFolderId(loadedFolders[0].id);
  };

  const saveFolder = useCallback((f: FormulaFolder) => {
    debounce(`save_ff_${f.id}`, async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;
      await supabase.from('formula_folders').upsert({
        id: f.id, user_id: data.user.id, name: f.name, active: f.active
      });
    }, 500);
  }, []);

  const saveFormula = useCallback((f: Formula) => {
    debounce(`save_f_${f.id}`, async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;
      await supabase.from('formulas').upsert({
        id: f.id, folder_id: f.folderId, user_id: data.user.id, dish: f.dish,
        description: f.description, conditions: f.conditions, active: f.active
      });
    }, 500);
  }, []);

  const addFolder = async () => {
    const id = genId();
    const newF: FormulaFolder = { id, name: 'New Folder', active: true, formulas: [] };
    setFolders(prev => [...prev, newF]);
    setActiveFolderId(id);
    saveFolder(newF);
  };

  const updateFolder = (id: string, updates: Partial<FormulaFolder>) => {
    setFolders(prev => {
      const next = prev.map(f => f.id === id ? { ...f, ...updates } : f);
      const updated = next.find(f => f.id === id);
      if (updated) saveFolder(updated);
      return next;
    });
  };

  const removeFolder = async (id: string) => {
    setFolders(prev => prev.filter(f => f.id !== id));
    if (activeFolderId === id) setActiveFolderId(null);
    await supabase.from('formula_folders').delete().eq('id', id);
  };

  const addFormula = (folderId: string) => {
    const id = genId();
    const newF: Formula = { id, folderId, dish: 'NEW DISH', description: '', conditions: [], active: true };
    setFolders(prev => prev.map(f => f.id === folderId ? { ...f, formulas: [...f.formulas, newF] } : f));
    saveFormula(newF);
  };

  const updateFormula = (folderId: string, formulaId: string, updates: Partial<Formula>) => {
    setFolders(prev => {
      const next = prev.map(f => {
        if (f.id !== folderId) return f;
        return { ...f, formulas: f.formulas.map(form => form.id === formulaId ? { ...form, ...updates } : form) };
      });
      const updatedFolder = next.find(f => f.id === folderId);
      const updatedFormula = updatedFolder?.formulas.find(form => form.id === formulaId);
      if (updatedFormula) saveFormula(updatedFormula);
      return next;
    });
  };

  const removeFormula = async (folderId: string, formulaId: string) => {
    setFolders(prev => prev.map(f => f.id === folderId ? { ...f, formulas: f.formulas.filter(form => form.id !== formulaId) } : f));
    await supabase.from('formulas').delete().eq('id', formulaId);
  };

  return {
    folders, activeFolderId, setActiveFolderId,
    addFolder, updateFolder, removeFolder,
    addFormula, updateFormula, removeFormula
  };
}
