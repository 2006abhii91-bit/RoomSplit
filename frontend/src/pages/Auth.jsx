import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSubmit } from '../components/ui';

export default function Auth({ register }) {
  const { user, enter } = useAuth();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [show, setShow] = useState(false);
  const [submit, busy] = useSubmit(() => enter(register ? 'register' : 'login', f), register ? 'Account created' : 'Logged in');
  if (user) return <Navigate to="/" />;
  const field = (name) => ({ className: 'input', required: true, value: f[name], onChange: (e) => setF({ ...f, [name]: e.target.value }) });
  return (
    <main className="grid min-h-screen place-items-center bg-indigo-950 p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-3">
        <h1 className="text-2xl font-bold text-indigo-950">RoomSplit</h1>
        <p className="text-slate-500">{register ? 'Create your account' : 'Log in to see who owes what'}</p>
        {register && <input {...field('name')} minLength={2} maxLength={60} placeholder="Name" />}
        <input {...field('email')} type="email" placeholder="Email" />
        <div className="relative">
          <input {...field('password')} type={show ? 'text' : 'password'} minLength={register ? 8 : 1} maxLength={72} placeholder="Password" />
          <button type="button" className="absolute right-3 top-2.5" aria-label="Show or hide password" onClick={() => setShow(!show)}>{show ? <EyeOff size={20} /> : <Eye size={20} />}</button>
        </div>
        <button className="btn w-full" disabled={busy}>{busy ? 'Please wait' : register ? 'Create account' : 'Log in'}</button>
        <Link className="block text-center text-sm text-indigo-600" to={register ? '/login' : '/register'}>{register ? 'I already have an account' : 'Create an account'}</Link>
      </form>
    </main>
  );
}
