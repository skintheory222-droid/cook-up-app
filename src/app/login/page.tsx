"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const router = useRouter();
  const supabase = createClient();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
        setError("Check your email for the confirmation link.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        router.push("/");
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '24px' }}>
      <div style={{ background: 'var(--surface)', padding: '32px', borderRadius: '16px', border: '1px solid var(--border)', width: '100%', maxWidth: '400px' }}>
        <div className="logo" style={{ textAlign: 'center', marginBottom: '8px' }}>
          <span>Chef Vibe</span><span className="s" style={{ color: 'var(--orange)' }}>$</span>
        </div>
        <div className="logo-sub" style={{ textAlign: 'center', marginBottom: '32px' }}>The Cook Up</div>
        
        <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <div className="editor-label" style={{ marginBottom: '8px' }}>Email</div>
            <input 
              type="email" 
              className="slice-input" 
              style={{ width: '100%', fontSize: '14px', padding: '10px 12px' }}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <div className="editor-label" style={{ marginBottom: '8px' }}>Password</div>
            <input 
              type="password" 
              className="slice-input"
              style={{ width: '100%', fontSize: '14px', padding: '10px 12px' }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          {error && (
            <div style={{ color: '#ff5555', fontSize: '12px', textAlign: 'center' }}>{error}</div>
          )}

          <button 
            type="submit" 
            className="spin-btn" 
            style={{ marginTop: '8px', padding: '12px' }}
            disabled={loading}
          >
            {loading ? 'COOKING...' : isSignUp ? 'SIGN UP' : 'LOGIN'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <button 
            className="clear-link" 
            onClick={() => { setIsSignUp(!isSignUp); setError(null); }}
          >
            {isSignUp ? 'Already have an account? Login' : "Don't have an account? Sign up"}
          </button>
        </div>
      </div>
    </div>
  );
}
