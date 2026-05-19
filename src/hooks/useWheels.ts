import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Wheel, WheelFolder } from '@/lib/types';
import { DEFAULT_WHEELS } from '@/lib/constants';
import { genId, debounce } from '@/lib/utils';

export function useWheels() {
  const [wheels, setWheels] = useState<Wheel[]>([]);
  const [folders, setFolders] = useState<WheelFolder[]>([{ id: 'home', name: 'All Wheels', wheelIds: [], sortOrder: 0 }]);
  const [activeFolderId, setActiveFolderId] = useState('home');
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    const [{ data: wData }, { data: fData }] = await Promise.all([
      supabase.from('wheels').select('*').order('sort_order', { ascending: true }),
      supabase.from('wheel_folders').select('*').order('sort_order', { ascending: true })
    ]);

    let loadedWheels: Wheel[] = [];
    if (!wData || wData.length === 0) {
      // Seed defaults
      const seeded = DEFAULT_WHEELS.map((w, i) => ({
        id: genId(),
        title: w.title,
        slices: w.slices,
        paletteIdx: w.paletteIdx,
        sortOrder: i,
        angle: 0, spinning: false, result: null, editorOpen: false, editingTitle: false
      }));
      await supabase.from('wheels').insert(seeded.map(w => ({
        id: w.id, title: w.title, slices: w.slices, palette_idx: w.paletteIdx, sort_order: w.sortOrder, user_id: userData.user!.id
      })));
      loadedWheels = seeded;
    } else {
      loadedWheels = wData.map(w => ({
        id: w.id, title: w.title, slices: w.slices, paletteIdx: w.palette_idx, sortOrder: w.sort_order,
        angle: 0, spinning: false, result: null, editorOpen: false, editingTitle: false
      }));
    }
    setWheels(loadedWheels);

    const loadedFolders = [{ id: 'home', name: 'All Wheels', wheelIds: [], sortOrder: 0 }];
    if (fData && fData.length > 0) {
      loadedFolders.push(...fData.map(f => ({
        id: f.id, name: f.name, wheelIds: f.wheel_ids, sortOrder: f.sort_order
      })));
    }
    setFolders(loadedFolders);
    setLoading(false);
  };

  const saveWheel = useCallback((w: Wheel) => {
    debounce(`save_w_${w.id}`, async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;
      await supabase.from('wheels').upsert({
        id: w.id, user_id: data.user.id, title: w.title, slices: w.slices, palette_idx: w.paletteIdx, sort_order: w.sortOrder
      });
    }, 500);
  }, []);

  const saveFolder = useCallback((f: WheelFolder) => {
    if (f.id === 'home') return;
    debounce(`save_wf_${f.id}`, async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;
      await supabase.from('wheel_folders').upsert({
        id: f.id, user_id: data.user.id, name: f.name, wheel_ids: f.wheelIds, sort_order: f.sortOrder
      });
    }, 500);
  }, []);

  const updateWheel = (id: string, updates: Partial<Wheel>) => {
    setWheels(prev => {
      const next = prev.map(w => w.id === id ? { ...w, ...updates } : w);
      const updated = next.find(w => w.id === id);
      if (updated && (updates.title !== undefined || updates.slices !== undefined || updates.paletteIdx !== undefined || updates.sortOrder !== undefined)) {
        saveWheel(updated);
      }
      return next;
    });
  };

  const addWheel = () => {
    const id = genId();
    const newW: Wheel = {
      id, title: 'NEW WHEEL', slices: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
      paletteIdx: 0, sortOrder: wheels.length, angle: 0, spinning: false, result: null,
      editorOpen: true, editingTitle: true
    };
    setWheels(prev => [...prev, newW]);
    saveWheel(newW);

    if (activeFolderId !== 'home') {
      updateFolder(activeFolderId, { wheelIds: [...(folders.find(f => f.id === activeFolderId)?.wheelIds || []), id] });
    }
  };

  const removeWheel = async (id: string) => {
    if (wheels.length <= 1) return;
    setWheels(prev => prev.filter(w => w.id !== id));
    setFolders(prev => prev.map(f => f.id === 'home' ? f : { ...f, wheelIds: f.wheelIds.filter(wid => wid !== id) }));
    await supabase.from('wheels').delete().eq('id', id);
  };

  const addFolder = () => {
    const id = genId();
    const newF: WheelFolder = { id, name: 'New Set', wheelIds: [], sortOrder: folders.length };
    setFolders(prev => [...prev, newF]);
    saveFolder(newF);
  };

  const updateFolder = (id: string, updates: Partial<WheelFolder>) => {
    setFolders(prev => {
      const next = prev.map(f => f.id === id ? { ...f, ...updates } : f);
      const updated = next.find(f => f.id === id);
      if (updated) saveFolder(updated);
      return next;
    });
  };

  const removeFolder = async (id: string) => {
    setFolders(prev => prev.filter(f => f.id !== id));
    if (activeFolderId === id) setActiveFolderId('home');
    await supabase.from('wheel_folders').delete().eq('id', id);
  };

  return {
    wheels, setWheels, folders, activeFolderId, setActiveFolderId, loading,
    updateWheel, addWheel, removeWheel, addFolder, updateFolder, removeFolder
  };
}
