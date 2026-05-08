import React, { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { LogIn, UserPlus } from 'lucide-react';

export default function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-8 bg-surface rounded-2xl border border-primary/20 shadow-xl">
      <div className="flex flex-col items-center mb-8">
        <div className="w-12 h-12 rounded-lg bg-primary flex items-center justify-center text-black font-bold text-xl mb-4 shadow-[0_0_15px_rgba(212,175,55,0.3)]">
          Ψ
        </div>
        <h1 className="text-2xl font-bold font-serif uppercase tracking-wider text-white">
          {mode === 'login' ? 'Dual Vault Login' : 'Create Vault Account'}
        </h1>
      </div>

      <form onSubmit={handleAuth} className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-muted uppercase">Email Address</label>
          <Input 
            type="email" 
            placeholder="duelist@example.com" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold text-muted uppercase">Password</label>
          <Input 
            type="password" 
            placeholder="••••••••" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && (
          <div className="p-3 bg-red-900/30 border border-red-500/50 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <Button 
          type="submit" 
          className="w-full h-12" 
          disabled={loading}
        >
          {loading ? 'Authenticating...' : mode === 'login' ? 'Login' : 'Sign Up'}
          {mode === 'login' ? <LogIn className="ml-2 w-4 h-4" /> : <UserPlus className="ml-2 w-4 h-4" />}
        </Button>
      </form>

      <div className="mt-8 pt-6 border-t border-border-subtle text-center">
        <p className="text-muted text-sm">
          {mode === 'login' ? "Don't have an account?" : "Already have an account?"}
          <Link 
            to={mode === 'login' ? '/signup' : '/login'} 
            className="ml-2 text-primary font-semibold hover:underline"
          >
            {mode === 'login' ? 'Sign Up' : 'Login'}
          </Link>
        </p>
      </div>
    </div>
  );
}
