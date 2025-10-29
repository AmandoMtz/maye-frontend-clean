import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import CuteAvatar from "../components/CuteAvatar.jsx";
import KawaiiCard from '../components/KawaiiCard.jsx';
import CuteModal from '../components/CuteModal.jsx';
import {
  getNotes, addNote, getPlans, addPlan, togglePlan,
  updateNote, deleteNote, updatePlan, deletePlan
} from '../api';

const pastel = {
  enter: { opacity: 0, y: 10, scale: 0.98 },
  show:  { opacity: 1, y: 0,  scale: 1, transition: { duration: .35, ease: 'easeOut' } },
  exit:  { opacity: 0, y: 8,  scale: 0.98, transition: { duration: .2 } }
};

// Helpers para “extra actividades” via localStorage (no requiere backend)
const ls = {
  get: (k, d=[]) => JSON.parse(localStorage.getItem(k) ?? JSON.stringify(d)),
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};

export default function Home(){
  const nav = useNavigate();

  const [user, setUser] = useState('Amor');
  const [notes, setNotes] = useState([]);
  const [plans, setPlans] = useState([]);

  // colecciones locales
  const [ideas, setIdeas]       = useState([]);
  const [retos, setRetos]       = useState([]);
  const [lugares, setLugares]   = useState([]);
  const [gratitud, setGratitud] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  // inputs
  const [newNote, setNewNote] = useState({ title:'', content:'' });
  const [newPlan, setNewPlan] = useState('');
  const [newIdea, setNewIdea] = useState('');
  const [newReto, setNewReto] = useState('');
  const [newLugar, setNewLugar] = useState('');
  const [newGracias, setNewGracias] = useState('');
  const [newWish, setNewWish] = useState('');

  // Modal última guardada
  const [lastSaved, setLastSaved] = useState(null);   // {type, payload}
  const [openModal, setOpenModal] = useState(false);

  // Cumple en vivo
  const [countdown, setCountdown] = useState({ d:0, h:0, m:0, s:0 });
  const [isBday, setIsBday] = useState(false);

  // edición local (ideas / retos / lugares / etc)
  // editLocal = { type:'ideas'|'retos'|'lugares'|'gratitud'|'wishlist', id:'..', text:'..' }
  const [editLocal, setEditLocal] = useState(null);
  const startEditLocal = (type, item) => setEditLocal({ type, id:item.id, text:item.text });
  const cancelEditLocal = () => setEditLocal(null);
  const saveEditLocal = () => {
    if(!editLocal) return;
    const { type, id, text } = editLocal;
    const map = {
      ideas:setIdeas,
      retos:setRetos,
      lugares:setLugares,
      gratitud:setGratitud,
      wishlist:setWishlist
    };
    updateLS(type, id, { text }, map[type]);
    setEditLocal(null);
  };

  useEffect(() => {
    const u = localStorage.getItem('maye_user') || 'Mayela';
    setUser(u);

    (async () => {
      setNotes(await getNotes(u));
      setPlans(await getPlans(u));
    })();

    setIdeas(ls.get('ideas', ["Picnic nocturno ✨"]));
    setRetos(ls.get('retos', ["Hablar con notitas 1h"]));
    setLugares(ls.get('lugares', ["Cafecito cute"]));
    setGratitud(ls.get('gratitud', []));
    setWishlist(ls.get('wishlist', []));

    // Countdown en vivo al 20 Nov
    const tick = () => {
      const now = new Date();
      const y = now.getFullYear();
      const thisYearTarget = new Date(y, 10, 20, 0, 0, 0); // nov = mes 10
      const target = now > thisYearTarget
        ? new Date(y+1, 10, 20, 0, 0, 0)
        : thisYearTarget;

      if (now.toDateString() === target.toDateString()) {
        setIsBday(true);
        setCountdown({ d:0, h:0, m:0, s:0 });
        return;
      } else {
        setIsBday(false);
      }

      const sec = Math.max(0, Math.floor((target - now)/1000));
      const d = Math.floor(sec/86400);
      const h = Math.floor((sec % 86400)/3600);
      const m = Math.floor((sec % 3600)/60);
      const s = Math.floor(sec % 60);
      setCountdown({ d,h,m,s });
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const logout = () => {
    localStorage.removeItem('maye_auth');
    nav('/login', { replace: true });
  };

  // ====== Guardados de backend ======
  const handleSaveNote = async () => {
    if(!newNote.title.trim() && !newNote.content.trim()) return;
    const saved = await addNote({ owner:user, ...newNote });
    setNotes([saved, ...notes]);
    setNewNote({ title:'', content:'' });
    setLastSaved({ type:'nota', payload:saved });
    setOpenModal(true);
  };

  const handleAddPlan = async () => {
    if(!newPlan.trim()) return;
    const saved = await addPlan({ owner:user, title:newPlan });
    setPlans([saved, ...plans]);
    setNewPlan('');
    setLastSaved({ type:'plan', payload:saved });
    setOpenModal(true);
  };

  // ====== Helpers LocalStorage ======
  const pushLS = (key, value, set) => {
    const arr = [value, ...ls.get(key, [])];
    ls.set(key, arr);
    set(arr);
  };

  const updateLS = (key, id, patch, set) => {
    const arr = ls.get(key, []);
    const upd = arr.map(it => it.id === id ? { ...it, ...patch } : it);
    ls.set(key, upd);
    set(upd);
  };

  const removeLS = (key, id, set) => {
    const arr = ls.get(key, []);
    const upd = arr.filter(it => it.id !== id);
    ls.set(key, upd);
    set(upd);
  };

  // ====== Add a las listas locales ======
  const handleAddIdea = () => {
    if(!newIdea.trim()) return;
    const obj = { id: crypto.randomUUID(), text: newIdea.trim() };
    pushLS('ideas', obj, setIdeas);
    setNewIdea('');
    setLastSaved({ type:'idea', payload:obj });
    setOpenModal(true);
  };

  const handleAddReto = () => {
    if(!newReto.trim()) return;
    const obj = { id: crypto.randomUUID(), text: newReto.trim() };
    pushLS('retos', obj, setRetos);
    setNewReto('');
    setLastSaved({ type:'reto', payload:obj });
    setOpenModal(true);
  };

  const handleAddLugar = () => {
    if(!newLugar.trim()) return;
    const obj = { id: crypto.randomUUID(), text: newLugar.trim() };
    pushLS('lugares', obj, setLugares);
    setNewLugar('');
    setLastSaved({ type:'lugar', payload:obj });
    setOpenModal(true);
  };

  const handleAddGracias = () => {
    if(!newGracias.trim()) return;
    const obj = { id: crypto.randomUUID(), text: newGracias.trim(), t: Date.now() };
    pushLS('gratitud', obj, setGratitud);
    setNewGracias('');
    setLastSaved({ type:'gratitud', payload:obj });
    setOpenModal(true);
  };

  const handleAddWish = () => {
    if(!newWish.trim()) return;
    const obj = { id: crypto.randomUUID(), text: newWish.trim(), done:false };
    pushLS('wishlist', obj, setWishlist);
    setNewWish('');
    setLastSaved({ type:'wishlist', payload:obj });
    setOpenModal(true);
  };

  return (
    <div className="min-h-screen p-6 text-ink relative overflow-hidden uwu-theme">
      {/* === Estilos “uwu” embebidos para contorno rosita brillante === */}
      <style>{`
        .uwu-theme{
          --uwu-rose:#ff8bd5; --uwu-violet:#b069ff;
        }
        .uwu-theme .card-kawaii{
          position:relative; border-radius:1.25rem;
          box-shadow:0 0 0 1.5px rgba(255,139,213,.75),
                     0 12px 28px rgba(255,160,210,.28),
                     0 0 34px rgba(255,160,210,.45);
        }
        .uwu-theme .card-kawaii::before{
          content:""; position:absolute; inset:-2px; border-radius:inherit; pointer-events:none;
          background:conic-gradient(from 180deg,
                    rgba(255,139,213,.45),
                    rgba(176,105,255,.35),
                    rgba(255,139,213,.45));
          filter:blur(10px); opacity:.9; z-index:-1;
        }
        .uwu-theme .input-kawaii{
          border-radius:1.1rem; background:rgba(255,255,255,.88);
          box-shadow:inset 0 2px 6px rgba(0,0,0,.03),
                     0 0 0 1.5px rgba(255,139,213,.75),
                     0 0 22px rgba(255,160,210,.35);
          outline:none;
        }
        .uwu-theme .input-kawaii:focus{
          box-shadow:inset 0 2px 6px rgba(0,0,0,.03),
                     0 0 0 2px var(--uwu-rose),
                     0 0 26px rgba(255,160,210,.55);
        }
        .uwu-theme .btn-kawaii{
          border-radius:1.2rem;
          background-image:linear-gradient(135deg,var(--uwu-rose),var(--uwu-violet));
          color:#fff;
          box-shadow:0 8px 18px rgba(255,160,210,.38),
                     0 0 0 1.5px rgba(255,139,213,.75);
          transition:transform .15s ease, box-shadow .2s ease, filter .2s ease;
        }
        .uwu-theme .btn-kawaii:hover{
          filter:brightness(1.05);
          box-shadow:0 10px 22px rgba(255,160,210,.55),
                     0 0 0 2px rgba(255,139,213,.9);
        }
        .uwu-theme .btn-kawaii:active{ transform:scale(.98); }
        .uwu-theme .btn-kawaii.subtle{
          background:#fff; color:#cc4ea4;
          box-shadow:0 0 0 1.5px rgba(255,139,213,.7),
                     0 8px 16px rgba(255,160,210,.20);
        }
        .uwu-theme .chip, .uwu-theme .countdown-box{
          background:rgba(255,255,255,.9);
          box-shadow:0 0 0 1.5px rgba(255,139,213,.7),
                     0 6px 14px rgba(255,160,210,.25);
          border-radius:999px;
        }
        .uwu-theme .countdown-box{ border-radius:.9rem; }
        @media (prefers-reduced-motion: reduce){
          .uwu-theme .card-kawaii::before{ filter:blur(6px); opacity:.6; }
        }
      `}</style>

      {/* === FONDO MELANIE (puedes cambiar la ruta del GIF) === */}
      <div className="pointer-events-none select-none fixed inset-0 -z-10">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-75"
          style={{ backgroundImage: "url('/melanie-bg-2.gif')" }}
        />
        {/* Degradé rosita + un pelín de blur para suavizar */}
        <div className="absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_0%,rgba(255,209,241,.55),rgba(255,255,255,0)_70%)]" />
        <div className="absolute inset-0 backdrop-blur-[1.2px]" />
      </div>

      {/* Header */}  
            <header className="max-w-6xl mx-auto flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <CuteAvatar userKey={user} size={40} />
          <h2 className="font-display text-2xl text-petal">Hola, {user} ♡</h2>
        </div>
        <div className="flex gap-3">
          <button onClick={() => nav('/tareas')} className="btn-kawaii">Tareas/Uni</button>
          <button onClick={logout} className="btn-kawaii">Inicio</button>
        </div>
      </header>



      {/* Bloque superior */}
      <section className="max-w-6xl mx-auto grid lg:grid-cols-4 md:grid-cols-2 gap-5 mb-6">

        {/* Nueva notita */}
        <motion.div variants={pastel} initial="enter" animate="show" exit="exit" className="card-kawaii p-4">
          <h3 className="font-display text-xl mb-2 text-petal">Nueva notita</h3>
          <input
            className="input-kawaii mb-2 text-ink placeholder:text-gray-500"
            placeholder="Título"
            value={newNote.title}
            onChange={e=>setNewNote(n=>({...n, title:e.target.value}))}
          />
          <textarea
            className="input-kawaii mb-2 text-ink placeholder:text-gray-500"
            rows="3"
            placeholder="Contenido"
            value={newNote.content}
            onChange={e=>setNewNote(n=>({...n, content:e.target.value}))}
          />
          <div className="flex items-center gap-2">
            <button className="btn-kawaii" onClick={handleSaveNote}>Guardar nota</button>
            {lastSaved?.type==='nota' && (
              <button className="btn-kawaii subtle" onClick={()=>setOpenModal(true)}>Ver última</button>
            )}
          </div>
        </motion.div>

        {/* Nuevo plan */}
        <motion.div variants={pastel} initial="enter" animate="show" exit="exit" className="card-kawaii p-4">
          <h3 className="font-display text-xl mb-2 text-petal">Nuevo plan</h3>
          <input
            className="input-kawaii mb-2 text-ink placeholder:text-gray-500"
            placeholder="Ir por helado rosa…"
            value={newPlan}
            onChange={e=>setNewPlan(e.target.value)}
          />
          <div className="flex items-center gap-2">
            <button className="btn-kawaii" onClick={handleAddPlan}>Añadir plan</button>
            {lastSaved?.type==='plan' && (
              <button className="btn-kawaii subtle" onClick={()=>setOpenModal(true)}>Ver último</button>
            )}
          </div>
          <p className="mt-2 text-sm text-ink/60">Toca un plan en la lista para marcarlo hecho.</p>
        </motion.div>

        {/* Cumple + wishlist */}
        <motion.div variants={pastel} initial="enter" animate="show" className="card-kawaii p-4">
          <h3 className="font-display text-xl mb-2 text-petal">🎂 Cumple 20 de Nov</h3>

          {isBday ? (
            <div className="confetti rounded-2xl p-4 text-center bg-white">
              <p className="text-2xl font-extrabold bg-clip-text text-transparent bg-[linear-gradient(90deg,#ff8bd5,#b069ff,#ffd1f1)]">
                ¡Feliz cumpleaños, Maye! 💖
              </p>
              <p className="mt-1 text-ink/80">Hoy celebramos tu magia. Te amo mucho. ✨</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  {v: countdown.d, l:'Días'},
                  {v: countdown.h, l:'Horas'},
                  {v: countdown.m, l:'Min'},
                  {v: countdown.s, l:'Seg'}
                ].map(({v,l})=>(
                  <div key={l} className="countdown-box">
                    <div className="text-2xl font-bold">{v}</div>
                    <div className="text-xs text-ink/60">{l}</div>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex gap-2">
                <input
                  className="input-kawaii flex-1 text-ink placeholder:text-gray-500"
                  placeholder="Idea para wishlist…"
                  value={newWish}
                  onChange={e=>setNewWish(e.target.value)}
                />
                <button className="btn-kawaii" onClick={handleAddWish}>Guardar</button>
                {lastSaved?.type==='wishlist' && (
                  <button className="btn-kawaii subtle" onClick={()=>setOpenModal(true)}>Ver</button>
                )}
              </div>
            </>
          )}
        </motion.div>

        {/* Gratitud */}
        <motion.div variants={pastel} initial="enter" animate="show" className="card-kawaii p-4">
          <h3 className="font-display text-xl mb-2 text-petal">🍯 Gratitud</h3>
          <div className="flex gap-2">
            <input
              className="input-kawaii flex-1 text-ink placeholder:text-gray-500"
              placeholder="Hoy agradezco por…"
              value={newGracias}
              onChange={e=>setNewGracias(e.target.value)}
            />
            <button className="btn-kawaii" onClick={handleAddGracias}>Guardar</button>
            {lastSaved?.type==='gratitud' && (
              <button className="btn-kawaii subtle" onClick={()=>setOpenModal(true)}>Ver</button>
            )}
          </div>
          <div className="mt-2 flex gap-2 flex-wrap">
            {gratitud.slice(0,5).map(g=>(
              <span key={g.id} className="chip">{g.text}</span>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Actividades extra (con editar/borrar en localStorage) */}
      <section className="max-w-6xl mx-auto grid md:grid-cols-3 gap-5 mb-6">

        {/* IDEAS DE CITAS */}
        <KawaiiCard title="✨ Ideas de citas" footer="Creativo & cute">
          <div className="flex gap-2 mb-2">
            <input
              className="input-kawaii flex-1 text-ink placeholder:text-gray-500"
              placeholder="Ej. picnic nocturno"
              value={newIdea}
              onChange={e=>setNewIdea(e.target.value)}
            />
            <button className="btn-kawaii" onClick={handleAddIdea}>Añadir</button>

            {lastSaved?.type==='idea' && (
              <button
                className="btn-kawaii subtle"
                onClick={()=>setOpenModal(true)}
              >
                Ver
              </button>
            )}
          </div>

          <ul className="pl-5 space-y-2">
            {ideas.map(x => (
              <li key={x.id} className="flex items-start gap-2">
                {editLocal?.type === 'ideas' && editLocal.id === x.id ? (
                  // === MODO EDICIÓN ===
                  <div className="w-full flex flex-col gap-2">
                    <input
                      className="input-kawaii flex-1 text-ink"
                      value={editLocal.text}
                      onChange={e=>setEditLocal(s=>({ ...s, text:e.target.value }))}
                    />
                    <div className="flex gap-2">
                      <button
                        className="btn-kawaii subtle text-xs"
                        onClick={saveEditLocal}
                      >
                        Guardar
                      </button>
                      <button
                        className="btn-kawaii subtle text-xs"
                        onClick={cancelEditLocal}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  // === MODO NORMAL ===
                  <>
                    <span className="flex-1">• {x.text}</span>

                    {/* Botón editar */}
                    <button
                      className="btn-kawaii subtle text-xs"
                      onClick={()=>startEditLocal('ideas', x)}
                      title="Editar"
                    >
                      ✏️
                    </button>

                    {/* Botón borrar */}
                    <button
                      className="btn-kawaii subtle text-xs"
                      onClick={()=>{
                        removeLS('ideas', x.id, setIdeas);
                      }}
                      title="Borrar"
                    >
                      🗑️
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </KawaiiCard>

        {/* RETOS LINDOS */}
        <KawaiiCard title="🎀 Retos lindos" footer="Reto del día">
          <div className="flex gap-2 mb-2">
            <input
              className="input-kawaii flex-1 text-ink placeholder:text-gray-500"
              placeholder="Ej. hablar con notitas 1h"
              value={newReto}
              onChange={e=>setNewReto(e.target.value)}
            />
            <button className="btn-kawaii" onClick={handleAddReto}>Añadir</button>

            {lastSaved?.type==='reto' && (
              <button
                className="btn-kawaii subtle"
                onClick={()=>setOpenModal(true)}
              >
                Ver
              </button>
            )}
          </div>

          <ul className="pl-5 space-y-2">
            {retos.map(x => (
              <li key={x.id} className="flex items-start gap-2">
                {editLocal?.type === 'retos' && editLocal.id === x.id ? (
                  // === MODO EDICIÓN ===
                  <div className="w-full flex flex-col gap-2">
                    <input
                      className="input-kawaii flex-1 text-ink"
                      value={editLocal.text}
                      onChange={e=>setEditLocal(s=>({ ...s, text:e.target.value }))}
                    />
                    <div className="flex gap-2">
                      <button
                        className="btn-kawaii subtle text-xs"
                        onClick={saveEditLocal}
                      >
                        Guardar
                      </button>
                      <button
                        className="btn-kawaii subtle text-xs"
                        onClick={cancelEditLocal}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  // === MODO NORMAL ===
                  <>
                    <span className="flex-1">• {x.text}</span>

                    {/* Botón editar */}
                    <button
                      className="btn-kawaii subtle text-xs"
                      onClick={()=>startEditLocal('retos', x)}
                      title="Editar"
                    >
                      ✏️
                    </button>

                    {/* Botón borrar */}
                    <button
                      className="btn-kawaii subtle text-xs"
                      onClick={()=>{
                        removeLS('retos', x.id, setRetos);
                      }}
                      title="Borrar"
                    >
                      🗑️
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </KawaiiCard>

        {/* LUGARES POR VISITAR */}
        <KawaiiCard title="🗺️ Lugares por visitar" footer="Date spots">
          <div className="flex gap-2 mb-2">
            <input
              className="input-kawaii flex-1 text-ink placeholder:text-gray-500"
              placeholder="Ej. cafecito vintage"
              value={newLugar}
              onChange={e=>setNewLugar(e.target.value)}
            />
            <button className="btn-kawaii" onClick={handleAddLugar}>Añadir</button>

            {lastSaved?.type==='lugar' && (
              <button
                className="btn-kawaii subtle"
                onClick={()=>setOpenModal(true)}
              >
                Ver
              </button>
            )}
          </div>

          <ul className="pl-5 space-y-2">
            {lugares.map(x => (
              <li key={x.id} className="flex items-start gap-2">
                {editLocal?.type === 'lugares' && editLocal.id === x.id ? (
                  // === MODO EDICIÓN ===
                  <div className="w-full flex flex-col gap-2">
                    <input
                      className="input-kawaii flex-1 text-ink"
                      value={editLocal.text}
                      onChange={e=>setEditLocal(s=>({ ...s, text:e.target.value }))}
                    />
                    <div className="flex gap-2">
                      <button
                        className="btn-kawaii subtle text-xs"
                        onClick={saveEditLocal}
                      >
                        Guardar
                      </button>
                      <button
                        className="btn-kawaii subtle text-xs"
                        onClick={cancelEditLocal}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  // === MODO NORMAL ===
                  <>
                    <span className="flex-1">• {x.text}</span>

                    {/* Botón editar */}
                    <button
                      className="btn-kawaii subtle text-xs"
                      onClick={()=>startEditLocal('lugares', x)}
                      title="Editar"
                    >
                      ✏️
                    </button>

                    {/* Botón borrar */}
                    <button
                      className="btn-kawaii subtle text-xs"
                      onClick={()=>{
                        removeLS('lugares', x.id, setLugares);
                      }}
                      title="Borrar"
                    >
                      🗑️
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </KawaiiCard>

      </section>

      {/* Listas de BD (notas/planes) con editar/borrar */}
      <main className="max-w-6xl mx-auto grid md:grid-cols-2 gap-5">

        {/* NOTITAS BD */}
        <KawaiiCard title="💌 Tus notitas (BD)">
          <ul className="pl-5 space-y-3">
            {notes.map(n => (
              <li key={n.id} className="flex items-start gap-2">
                {n._editing ? (
                  <div className="w-full grid gap-2">
                    <input
                      className="input-kawaii text-ink"
                      value={n._title ?? n.title}
                      onChange={e=>setNotes(notes.map(x=>x.id===n.id?{...x,_title:e.target.value}:x))}
                      placeholder="Título"
                    />
                    <textarea
                      className="input-kawaii text-ink"
                      rows="3"
                      value={n._content ?? n.content}
                      onChange={e=>setNotes(notes.map(x=>x.id===n.id?{...x,_content:e.target.value}:x))}
                      placeholder="Contenido"
                    />
                    <div className="flex gap-2">
                      <button
                        className="btn-kawaii subtle text-xs"
                        onClick={async ()=>{
                          const upd = await updateNote(
                            n.id,
                            { title:n._title ?? n.title, content:n._content ?? n.content }
                          );
                          setNotes(notes.map(x=>x.id===n.id?{...upd,_editing:false}:x));
                        }}
                      >
                        Guardar
                      </button>
                      <button
                        className="btn-kawaii subtle text-xs"
                        onClick={()=>{
                          setNotes(notes.map(x=>x.id===n.id?{
                            ...x,
                            _editing:false,
                            _title:undefined,
                            _content:undefined
                          }:x));
                        }}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex-1">
                      <b>{n.title}:</b> {n.content}
                    </div>

                    <button
                      className="btn-kawaii subtle text-xs"
                      onClick={()=>setNotes(notes.map(x=>x.id===n.id?{...x,_editing:true}:x))}
                      title="Editar"
                    >
                      ✏️
                    </button>

                    <button
                      className="btn-kawaii subtle text-xs"
                      onClick={async ()=>{
                        await deleteNote(n.id);
                        setNotes(notes.filter(x=>x.id!==n.id));
                      }}
                      title="Borrar"
                    >
                      🗑️
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </KawaiiCard>

        {/* PLANES BD */}
        <KawaiiCard title="🧸 Planes (BD)" footer="Click para marcar hecho">
          <ul className="pl-5 space-y-2">
            {plans.map(p => (
              <li key={p.id} className="flex items-center gap-2">
                {p._editing ? (
                  <>
                    <input
                      className="input-kawaii flex-1 text-ink"
                      value={p._title ?? p.title}
                      onChange={e=>setPlans(plans.map(x=>x.id===p.id?{...x,_title:e.target.value}:x))}
                    />
                    <button
                      className="btn-kawaii subtle text-xs"
                      onClick={async ()=>{
                        const upd = await updatePlan(
                          p.id,
                          { title: p._title ?? p.title }
                        );
                        setPlans(plans.map(x=>x.id===p.id?{...upd,_editing:false}:x));
                      }}
                    >
                      Guardar
                    </button>
                    <button
                      className="btn-kawaii subtle text-xs"
                      onClick={()=>{
                        setPlans(plans.map(x=>x.id===p.id?{
                          ...x,
                          _editing:false,
                          _title:undefined
                        }:x));
                      }}
                    >
                      Cancelar
                    </button>
                  </>
                ) : (
                  <>
                    {/* toggle hecho */}
                    <button
                      onClick={async () => {
                        const upd = await togglePlan(p.id);
                        setPlans(plans.map(x => x.id === upd.id ? upd : x));
                      }}
                      className="flex-1 text-left underline decoration-dotted decoration-pink-300/70 hover:text-pink-500"
                      title="Marcar hecho"
                    >
                      {p.done ? '✅' : '⬜️'} {p.title}
                    </button>

                    <button
                      className="btn-kawaii subtle text-xs"
                      onClick={()=>setPlans(plans.map(x=>x.id===p.id?{...x,_editing:true}:x))}
                      title="Editar"
                    >
                      ✏️
                    </button>

                    <button
                      className="btn-kawaii subtle text-xs"
                      onClick={async ()=>{
                        await deletePlan(p.id);
                        setPlans(plans.filter(x=>x.id!==p.id));
                      }}
                      title="Borrar"
                    >
                      🗑️
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </KawaiiCard>
      </main>

      {/* Modal “ver lo que escribí” */}
      <AnimatePresence>
        {openModal && (
          <CuteModal onClose={() => setOpenModal(false)}>
            <div className="space-y-2">
              <h3 className="font-display text-xl text-petal">
                {lastSaved?.type === 'nota'     && '💌 Nota guardada'}
                {lastSaved?.type === 'plan'     && '🧸 Plan añadido'}
                {lastSaved?.type === 'idea'     && '✨ Idea añadida'}
                {lastSaved?.type === 'reto'     && '🎀 Reto añadido'}
                {lastSaved?.type === 'lugar'    && '🗺️ Lugar añadido'}
                {lastSaved?.type === 'gratitud' && '🍯 Agradecimiento'}
                {lastSaved?.type === 'wishlist' && '🎂 Wishlist'}
              </h3>

              <p className="text-sm leading-relaxed text-ink">
                {lastSaved?.type === 'nota'
                  ? <><b>{lastSaved?.payload?.title}:</b> {lastSaved?.payload?.content}</>
                  : lastSaved?.payload?.text}
              </p>

              <div className="flex gap-2">
                <button
                  className="btn-kawaii"
                  onClick={() => setOpenModal(false)}
                >
                  ¡Lindo!
                </button>

                {lastSaved?.type !== 'plan' && (
                  <button
                    className="btn-kawaii subtle"
                    onClick={() => {
                      setNewPlan(lastSaved?.payload?.text || 'Plan espontáneo');
                      setOpenModal(false);
                    }}
                  >
                    Crear plan con esto
                  </button>
                )}
              </div>
            </div>
          </CuteModal>
        )}
      </AnimatePresence>
    </div>
  );
}
