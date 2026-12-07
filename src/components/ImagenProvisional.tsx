import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface Props {
  src: string;
  alt: string;
  className?: string;
  /** Icono decorativo para el espacio provisional mientras no exista la imagen */
  icono?: React.ReactNode;
  etiqueta?: string;
}

/**
 * Imagen con espacio provisional: intenta cargar la ruta local;
 * si aún no existe, muestra un bloque visual degradado sin romper el diseño.
 */
export function ImagenProvisional({ src, alt, className = '', icono, etiqueta }: Props) {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-gol-600 via-gol-700 to-carbón-900 text-white/90 ${className}`}
        aria-label={alt}
      >
        {icono ?? <ImageOff className="h-8 w-8 opacity-70" />}
        {etiqueta && <span className="text-[10px] uppercase tracking-widest opacity-70">{etiqueta}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setError(true)}
      className={`object-cover ${className}`}
    />
  );
}
