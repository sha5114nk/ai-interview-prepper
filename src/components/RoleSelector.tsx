import { useState } from 'react';

const DEFAULT_ROLES = [
  'MERN Developer',
  'Product Manager',
  'Fresher (Campus Placements)'
];

export default function RoleSelector({ onChange, roles = DEFAULT_ROLES }: { onChange: (role: string) => void; roles?: string[]; }) {
  const [role, setRole] = useState(roles[0] ?? '');
  return (
    <div className="flex items-center gap-3">
      <label className="text-sm text-neutral-300">Role</label>
      <select
        value={role}
        onChange={(e) => { const v = e.target.value; setRole(v); onChange(v); }}
        className="rounded-xl bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-600"
      >
        {roles.map((r) => (<option key={r} value={r}>{r}</option>))}
      </select>
    </div>
  );
}