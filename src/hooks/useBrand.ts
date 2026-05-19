import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { BrandSettings } from '@/lib/types';
import { DEFAULT_BRAND } from '@/lib/constants';
import { debounce } from '@/lib/utils';

export function useBrand() {
  const [brand, setBrand] = useState<BrandSettings>(DEFAULT_BRAND);
  const supabase = createClient();

  useEffect(() => {
    loadBrand();
  }, []);

  const loadBrand = async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    const { data } = await supabase.from('brand_settings').select('*').eq('user_id', userData.user.id).single();
    if (data) {
      setBrand({
        logoMain: data.logo_main,
        logoAccent: data.logo_accent,
        logoSub: data.logo_sub,
        accentColor: data.accent_color
      });
      document.documentElement.style.setProperty('--orange', data.accent_color);
    } else {
      await supabase.from('brand_settings').insert({ user_id: userData.user.id });
    }
  };

  const updateBrand = useCallback((updates: Partial<BrandSettings>) => {
    setBrand(prev => {
      const next = { ...prev, ...updates };
      document.documentElement.style.setProperty('--orange', next.accentColor);
      
      debounce('save_brand', async () => {
        const { data } = await supabase.auth.getUser();
        if (!data.user) return;
        await supabase.from('brand_settings').upsert({
          user_id: data.user.id,
          logo_main: next.logoMain,
          logo_accent: next.logoAccent,
          logo_sub: next.logoSub,
          accent_color: next.accentColor
        });
      }, 500);
      
      return next;
    });
  }, []);

  return { brand, updateBrand };
}
