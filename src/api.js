const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8787';
export const getNotes = async (owner)=> (await fetch(`${API_BASE}/api/notes?owner=${encodeURIComponent(owner)}`)).json();
export const addNote = async ({owner,title,content})=> (await fetch(`${API_BASE}/api/notes`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({owner,title,content})})).json();
export const getPlans = async (owner)=> (await fetch(`${API_BASE}/api/plans?owner=${encodeURIComponent(owner)}`)).json();
export const addPlan = async ({owner,title})=> (await fetch(`${API_BASE}/api/plans`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({owner,title})})).json();
export const togglePlan = async (id)=> (await fetch(`${API_BASE}/api/plans/${id}/toggle`,{method:'PATCH'})).json();
// 👉 añade estas 4 funciones
export async function updateNote(id, partial){
  const r = await fetch(`/api/notes/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type':'application/json' },
    body: JSON.stringify(partial)
  });
  if(!r.ok) throw new Error('No pude editar la nota');
  return r.json();
}

export async function deleteNote(id){
  const r = await fetch(`/api/notes/${id}`, { method: 'DELETE' });
  if(!r.ok) throw new Error('No pude borrar la nota');
  return { id };
}

export async function updatePlan(id, partial){
  const r = await fetch(`/api/plans/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type':'application/json' },
    body: JSON.stringify(partial)
  });
  if(!r.ok) throw new Error('No pude editar el plan');
  return r.json();
}

export async function deletePlan(id){
  const r = await fetch(`/api/plans/${id}`, { method: 'DELETE' });
  if(!r.ok) throw new Error('No pude borrar el plan');
  return { id };
}
