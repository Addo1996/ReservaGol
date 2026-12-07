import { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, User, Phone, Trophy, ShieldCheck } from 'lucide-react';
import { MarcoAuth } from '@/auth/MarcoAuth';
import { usarApp } from '@/contexto/AppContexto';
import { usarAvisos } from '@/components/Avisos';

type Vista = 'login' | 'registro' | 'recuperar';

/** Pantalla inicial: inicio de sesión, registro y recuperación de contraseña */
export function PantallaAuth() {
  const { iniciarSesion, registrarUsuario, recuperarPassword } = usarApp();
  const avisar = usarAvisos();
  const [vista, setVista] = useState<Vista>('login');

  // Campos de inicio de sesión
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [verPassword, setVerPassword] = useState(false);

  // Campos de registro
  const [registro, setRegistro] = useState({
    nombre: '',
    apellidos: '',
    correo: '',
    telefono: '',
    password: '',
    confirmar: '',
  });

  const [correoRecuperar, setCorreoRecuperar] = useState('');

  const alIniciar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!correo.trim() || !password) return avisar('Completa todos los campos.', 'error');
    const r = iniciarSesion(correo, password);
    if (!r.ok) avisar(r.mensaje, 'error');
    else avisar(r.mensaje);
  };

  const alRegistrar = (e: React.FormEvent) => {
    e.preventDefault();
    const { nombre, apellidos, correo, telefono, password, confirmar } = registro;
    // Validaciones del formulario de registro
    if (!nombre.trim() || !apellidos.trim() || !correo.trim() || !telefono.trim())
      return avisar('Completa todos los campos.', 'error');
    if (!/^\S+@\S+\.\S+$/.test(correo.trim()))
      return avisar('Ingresa un correo electrónico válido.', 'error');
    if (password.length < 6) return avisar('La contraseña debe tener al menos 6 caracteres.', 'error');
    if (password !== confirmar) return avisar('Las contraseñas no coinciden.', 'error');

    const r = registrarUsuario(nombre, apellidos, correo, telefono, password);
    if (!r.ok) avisar(r.mensaje, 'error');
    else avisar(r.mensaje);
  };

  const alRecuperar = (e: React.FormEvent) => {
    e.preventDefault();
    const r = recuperarPassword(correoRecuperar);
    avisar(r.mensaje, r.ok ? 'exito' : 'error');
    if (r.ok) setVista('login');
  };

  /** Llena el formulario con una cuenta de demostración */
  const usarCredenciales = (tipo: 'usuario' | 'admin') => {
    setVista('login');
    if (tipo === 'admin') {
      setCorreo('admin@reservagol.com');
      setPassword('admin123');
    } else {
      setCorreo('usuario@reservagol.com');
      setPassword('usuario123');
    }
  };

  return (
    <MarcoAuth>
      <div className="w-full max-w-md">
        <div className="tarjeta animate-deslizar-arriba p-6 sm:p-8">
          {vista === 'login' && (
            <>
              <h1 className="font-display text-2xl font-bold text-gray-900">Iniciar sesión</h1>
              <p className="mb-6 text-sm text-gray-500">
                Ingresa tus datos para reservar tu cancha.
              </p>
              <form onSubmit={alIniciar} className="space-y-4">
                <div>
                  <label className="etiqueta">Correo electrónico</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      className="campo pl-10"
                      placeholder="tu@correo.com"
                      value={correo}
                      onChange={(e) => setCorreo(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="etiqueta">Contraseña</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type={verPassword ? 'text' : 'password'}
                      className="campo pl-10 pr-10"
                      placeholder="Tu contraseña"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setVerPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {verPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setVista('recuperar')}
                    className="text-sm font-medium text-gol-600 hover:text-gol-700 hover:underline"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <button type="submit" className="btn-primario w-full py-3">
                  Ingresar
                </button>
              </form>

              {/* Credenciales de demostración */}
              <div className="mt-6 rounded-xl bg-gray-50 p-4 ring-1 ring-gray-200">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Cuentas de demostración
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    onClick={() => usarCredenciales('usuario')}
                    className="btn-secundario flex-1 text-xs"
                  >
                    <User className="h-4 w-4 text-gol-600" />
                    Cliente
                  </button>
                  <button
                    onClick={() => usarCredenciales('admin')}
                    className="btn-secundario flex-1 text-xs"
                  >
                    <ShieldCheck className="h-4 w-4 text-gol-600" />
                    Administrador
                  </button>
                </div>
                <p className="mt-2 text-center text-[11px] leading-relaxed text-gray-400">
                  usuario@reservagol.com / usuario123 · admin@reservagol.com / admin123
                </p>
              </div>

              <p className="mt-6 text-center text-sm text-gray-500">
                ¿No tienes cuenta?{' '}
                <button
                  onClick={() => setVista('registro')}
                  className="font-semibold text-gol-600 hover:underline"
                >
                  Regístrate
                </button>
              </p>
            </>
          )}

          {vista === 'registro' && (
            <>
              <h1 className="font-display text-2xl font-bold text-gray-900">Crear cuenta</h1>
              <p className="mb-6 text-sm text-gray-500">Únete a ReservaGol y empieza a jugar.</p>
              <form onSubmit={alRegistrar} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="etiqueta">Nombres</label>
                    <input
                      className="campo"
                      placeholder="Juan"
                      value={registro.nombre}
                      onChange={(e) => setRegistro({ ...registro, nombre: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="etiqueta">Apellidos</label>
                    <input
                      className="campo"
                      placeholder="Pérez"
                      value={registro.apellidos}
                      onChange={(e) => setRegistro({ ...registro, apellidos: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="etiqueta">Correo electrónico</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      className="campo pl-10"
                      placeholder="tu@correo.com"
                      value={registro.correo}
                      onChange={(e) => setRegistro({ ...registro, correo: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="etiqueta">Teléfono</label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      className="campo pl-10"
                      placeholder="0999 999 999"
                      value={registro.telefono}
                      onChange={(e) => setRegistro({ ...registro, telefono: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="etiqueta">Contraseña</label>
                    <input
                      type="password"
                      className="campo"
                      placeholder="Mínimo 6 caracteres"
                      value={registro.password}
                      onChange={(e) => setRegistro({ ...registro, password: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="etiqueta">Confirmar</label>
                    <input
                      type="password"
                      className="campo"
                      placeholder="Repite la contraseña"
                      value={registro.confirmar}
                      onChange={(e) => setRegistro({ ...registro, confirmar: e.target.value })}
                    />
                  </div>
                </div>
                <button type="submit" className="btn-primario w-full py-3">
                  Crear cuenta
                </button>
              </form>
              <p className="mt-6 text-center text-sm text-gray-500">
                ¿Ya tienes cuenta?{' '}
                <button
                  onClick={() => setVista('login')}
                  className="font-semibold text-gol-600 hover:underline"
                >
                  Inicia sesión
                </button>
              </p>
            </>
          )}

          {vista === 'recuperar' && (
            <>
              <h1 className="font-display text-2xl font-bold text-gray-900">Recuperar contraseña</h1>
              <p className="mb-6 text-sm text-gray-500">
                Ingresa tu correo y te enviaremos un enlace para restablecerla.
              </p>
              <form onSubmit={alRecuperar} className="space-y-4">
                <div>
                  <label className="etiqueta">Correo electrónico</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      className="campo pl-10"
                      placeholder="tu@correo.com"
                      value={correoRecuperar}
                      onChange={(e) => setCorreoRecuperar(e.target.value)}
                    />
                  </div>
                </div>
                <button type="submit" className="btn-primario w-full py-3">
                  Enviar enlace
                </button>
              </form>
              <p className="mt-6 text-center text-sm text-gray-500">
                <button
                  onClick={() => setVista('login')}
                  className="font-semibold text-gol-600 hover:underline"
                >
                  Volver a iniciar sesión
                </button>
              </p>
            </>
          )}
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-white/50">
          <Trophy className="h-3.5 w-3.5" />
          Reserva, juega y repite con ReservaGol
        </p>
      </div>
    </MarcoAuth>
  );
}
