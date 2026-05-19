import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { HistoryEntry, SpinResult, Formula } from '@/lib/types';

export function useSpinHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const supabase = createClient();

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    const { data } = await supabase.from('spin_history').select('*, formulas(*)').order('created_at', { ascending: false }).limit(50);
    if (data) {
      setHistory(data.map((h, i) => ({
        id: h.id,
        n: data.length - i,
        results: h.results as SpinResult[],
        match: h.formulas ? {
          id: h.formulas.id,
          folderId: h.formulas.folder_id,
          dish: h.formulas.dish,
          description: h.formulas.description,
          conditions: h.formulas.conditions,
          active: h.formulas.active
        } : null,
        time: new Date(h.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        createdAt: h.created_at
      })));
    }
  };

  const addHistory = async (results: SpinResult[], match: Formula | null) => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    const { data } = await supabase.from('spin_history').insert({
      user_id: userData.user.id,
      results,
      matched_formula_id: match?.id || null
    }).select().single();

    if (data) {
      setHistory(prev => [{
        id: data.id,
        n: (prev[0]?.n || 0) + 1,
        results,
        match,
        time: new Date(data.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }, ...prev]);
    }
  };

  const clearHistory = async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    await supabase.from('spin_history').delete().eq('user_id', userData.user.id);
    setHistory([]);
  };

  return { history, addHistory, clearHistory };
}
