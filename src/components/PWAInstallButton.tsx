import React, { useState } from 'react';
import { Check, Copy, Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'chip' | 'settings';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'chip' }) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleTrigger = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2200);
    } catch {
      setCopiedUrl(false);
    }
  };

  return (
    <>
      {variant === 'chip' ? (
        <button
          type="button"
          onClick={handleTrigger}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/35 hover:bg-amber-500/50 border border-amber-300/50 text-xs font-extrabold text-amber-100 transition-colors cursor-pointer whitespace-nowrap backdrop-blur-sm"
        >
          <Download className="w-3.5 h-3.5 text-amber-200" />
          <span>Instalar / APK</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleTrigger}
          className="w-full p-3.5 rounded-2xl bg-amber-500/25 hover:bg-amber-500/40 border border-amber-300/45 flex items-center justify-between font-bold cursor-pointer text-left"
        >
          <span className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-amber-300" />
            <span>Instalar App / APK</span>
          </span>
          <span className="text-xs font-black text-amber-200">
            {isInstallable ? 'INSTALAR' : 'VER'}
          </span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#223970] border-2 border-white/25 p-5 shadow-2xl text-left space-y-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-amber-300" />
                <h3 className="font-display text-lg font-black text-white">
                  Instalar Bloocks Dash
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Cerrar guía de instalación"
                className="p-1.5 rounded-xl bg-black/25 hover:bg-black/40 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="rounded-2xl bg-[#16274f] border border-white/10 p-3.5 space-y-1.5">
                <p className="text-xs font-black uppercase tracking-wider text-amber-300">
                  En iPhone / iPad
                </p>
                <p className="text-xs text-blue-100 leading-relaxed">
                  1. Toca <strong>Compartir</strong> en la barra de Safari.
                  <br />
                  2. Elige <strong>Agregar a inicio</strong> para jugar 100% sin WiFi.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#16274f] border border-white/10 p-3.5 space-y-1.5">
                <p className="text-xs font-black uppercase tracking-wider text-emerald-300">
                  Instalación directa en Android (sin WiFi)
                </p>
                <p className="text-xs text-blue-100 leading-relaxed">
                  {isInIframe
                    ? 'Estás viendo la app dentro de la vista previa. Al abrir su enlace directo en Chrome, toca el menú ⋮ y elige "Instalar aplicación" para tenerla como app offline en tu celular.'
                    : 'En Chrome toca el menú ⋮ arriba a la derecha y elige "Instalar aplicación" o "Agregar a la pantalla principal" para jugarla 100% sin WiFi.'}
                </p>
              </div>
            )}

            <div className="rounded-2xl bg-[#16274f] border border-white/10 p-3.5 space-y-2">
              <p className="text-xs font-black uppercase tracking-wider text-cyan-300">
                Descarga directa del .APK (sin ZIP)
              </p>
              <p className="text-xs text-blue-100 leading-relaxed">
                Descarga <strong className="text-white">BloocksDash.apk</strong> y ábrelo desde la app{' '}
                <strong className="text-white">Files / Mis archivos → Descargas</strong> (no desde el aviso del navegador).
              </p>
              <a
                href="https://github.com/defemo80-eng/Mia-2/releases/latest/download/BloocksDash.apk"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-black text-white flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>Descargar BloocksDash.apk</span>
              </a>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="flex-1 py-2.5 px-3 rounded-xl bg-[#16274f] hover:bg-[#1b3163] border border-white/15 text-xs font-extrabold text-cyan-100 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copiedUrl ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    <span>Enlace copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-cyan-300" />
                    <span>Copiar enlace</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-b from-[#ffac1c] to-[#f28705] border-b-[3px] border-[#bd5e00] text-xs font-black text-white cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
