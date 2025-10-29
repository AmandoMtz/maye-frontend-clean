import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function Login(){
  const [name, setName] = useState('');
  const nav = useNavigate();
  const loc = useLocation();

  const submit = (e) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    localStorage.setItem('maye_auth','true');
    localStorage.setItem('maye_user', name.trim());
    nav(loc.state?.from?.pathname || '/home', { replace: true });
  };

  // pequeña clase para el marco con glow rosa
  const frameClass =
    "bg-white rounded-[12px] shadow-xl border border-pink-300/40 p-2 flex flex-col items-center " +
    "ring-2 ring-pink-400/50 ring-offset-2 ring-offset-white/70 " +
    "drop-shadow-[0_0_12px_rgba(255,143,220,.6)]";

  return (
    <div
      className="relative min-h-screen flex items-center justify-center p-6 overflow-hidden"
    >
      {/* FONDO MELANIE / fiesta */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/melanie-bg.gif')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      {/* overlay oscurito + blur */}
      <div className="absolute inset-0 bg-[rgba(10,0,20,0.35)] backdrop-blur-[4px]" />

      {/* CARD LOGIN */}
      <div className="relative card-kawaii max-w-md w-full p-8 pt-10 text-center rounded-[1.5rem] shadow-xl border border-white/40 bg-white/90">
        {/* badge arriba */}
        <div
          className="absolute -top-6 left-1/2 -translate-x-1/2 px-5 h-12 rounded-chubby shadow-plush
                     flex items-center justify-center font-display text-lg text-ink
                     bg-[linear-gradient(135deg,#ff8bd5_0%,#b069ff_58%,#ffd1f1_120%)]
                     text-white border border-white/50
                     drop-shadow-[0_12px_20px_rgba(0,0,0,.4)]"
        >
          ♥ Maye ♥
        </div>

        <h1 className="mt-2 font-display text-3xl leading-tight text-petal drop-shadow-[0_1px_1px_rgba(255,255,255,.7)]">
          Bienvenida a nuestro
          <br />
          lugarcito
        </h1>
        <p className="text-sm text-ink/80 mt-3">
          Inicia para entrar a nuestro mundo uwu ✨
        </p>

        <form className="mt-8 space-y-4 text-left" onSubmit={submit}>
          <input
            className="input-kawaii w-full text-ink placeholder:text-gray-500"
            placeholder="Tu nombre mi amor :3…"
            value={name}
            onChange={e=>setName(e.target.value)}
          />

          <button
            className="btn-kawaii w-full text-center justify-center flex items-center"
            type="submit"
          >
            Entrar
          </button>

          <p className="text-[11px] text-center text-ink/60 leading-relaxed">
            * No te pido contraseña porque es un espacio privado de amor
            para los dos jeje. 🌸
          </p>
        </form>
      </div>

      {/* ======= STICKERS / FOTOS ALREDEDOR ======= */}
      {/* Foto 1 (arriba izquierda) */}
      <div
        className="hidden sm:block absolute"
        style={{
          top: '12%',
          left: '22%',
          rotate: '-6deg',
        }}
      >
        <div className={`${frameClass} w-[120px]`}>
          <img
            src="/maye1.jpg"
            alt="nosotros 💕"
            className="rounded-[8px] w-full h-[95px] object-cover object-center"
          />
          <span className="text-[10px] text-[#b069ff] font-semibold mt-1">
            mi niña 💗
          </span>
        </div>
      </div>

      {/* Foto 2 (abajo izquierda) */}
      <div
        className="hidden sm:block absolute"
        style={{
          bottom: '15%',
          left: '15%',
          rotate: '5deg',
        }}
      >
        <div className={`${frameClass} w-[115px]`}>
          <img
            src="/maye2.jpg"
            alt="momentito lindo"
            className="rounded-[8px] w-full h-[90px] object-cover object-center"
          />
          <span className="text-[10px] text-[#ff8bd5] font-semibold mt-1">
            siempre 💞
          </span>
        </div>
      </div>

      {/* Foto 3 (abajo derecha) */}
      <div
        className="hidden sm:block absolute"
        style={{
          bottom: '14%',
          right: '18%',
          rotate: '-2deg',
        }}
      >
        <div className={`${frameClass} w-[120px]`}>
          <img
            src="/maye3.jpg"
            alt="nosotros ✨"
            className="rounded-[8px] w-full h-[95px] object-cover object-center"
          />
          <span className="text-[10px] text-[#ff8bd5] font-semibold mt-1">
            nosotros ✨
          </span>
        </div>
      </div>

      {/* Foto 4 EXTRA (arriba derecha flotando) */}
      <div
        className="hidden lg:block absolute"
        style={{
          top: '10%',
          right: '25%',
          rotate: '7deg',
        }}
      >
        <div className={`${frameClass} w-[110px]`}>
          <img
            src="/maye4.jpg"
            alt="recuerdo bonito"
            className="rounded-[8px] w-full h-[85px] object-cover object-center"
          />
          <span className="text-[10px] text-[#b069ff] font-semibold mt-1">
            mi favorito 🌷
          </span>
        </div>
      </div>

      {/* Foto 5 EXTRA (medio izquierda más abajo) */}
      <div
        className="hidden lg:block absolute"
        style={{
          top: '55%',
          left: '27%',
          rotate: '-10deg',
        }}
      >
        <div className={`${frameClass} w-[105px]`}>
          <img
            src="/maye5.jpg"
            alt="ustedes riendo"
            className="rounded-[8px] w-full h-[80px] object-cover object-center"
          />
          <span className="text-[10px] text-[#ff8bd5] font-semibold mt-1">
            risitas 🥺
          </span>
        </div>
      </div>

      {/* Foto 6 EXTRA (medio derecha más arriba) */}
      <div
        className="hidden lg:block absolute"
        style={{
          top: '40%',
          right: '20%',
          rotate: '4deg',
        }}
      >
        <div className={`${frameClass} w-[110px]`}>
          <img
            src="/maye6.jpg"
            alt="besito uwu"
            className="rounded-[8px] w-full h-[85px] object-cover object-center"
          />
          <span className="text-[10px] text-[#ff8bd5] font-semibold mt-1">
            besito uwu 💋
          </span>
        </div>
      </div>
    </div>
  );
}
