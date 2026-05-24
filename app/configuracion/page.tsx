"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Save, RotateCcw } from "lucide-react";
import {
  ESPESORES,
  MATERIALES_DEFAULT,
  getMateriales,
  saveMateriales,
  type Espesor,
} from "@/lib/materiales";
import { formatARS } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ConfiguracionPage() {
  const [precios, setPrecios] = useState<Record<Espesor, string>>(() => {
    const defaults = MATERIALES_DEFAULT;
    return Object.fromEntries(
      ESPESORES.map((e) => [e, String(defaults[e].precioKg)])
    ) as Record<Espesor, string>;
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const mat = getMateriales();
    setPrecios(
      Object.fromEntries(ESPESORES.map((e) => [e, String(mat[e].precioKg)])) as Record<Espesor, string>
    );
  }, []);

  const handleGuardar = () => {
    const parsed = Object.fromEntries(
      ESPESORES.map((e) => [e, parseFloat(precios[e]) || MATERIALES_DEFAULT[e].precioKg])
    ) as Record<Espesor, number>;
    saveMateriales(parsed);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleRestaurar = () => {
    setPrecios(
      Object.fromEntries(
        ESPESORES.map((e) => [e, String(MATERIALES_DEFAULT[e].precioKg)])
      ) as Record<Espesor, string>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-3">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-1.5">
              <ArrowLeft className="h-4 w-4" />
              Volver
            </Button>
          </Link>
          <span className="text-base font-semibold text-gray-900">Configuración</span>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900">Precio por kg según espesor</h2>
            <p className="mt-1 text-sm text-gray-500">
              Los cambios se guardan localmente y se aplican a todos los cálculos.
            </p>
          </div>

          <div className="px-6 py-5 space-y-4">
            {ESPESORES.map((esp) => (
              <div key={esp} className="flex items-center gap-4">
                {/* Espesor badge */}
                <div className="w-20 shrink-0">
                  <span className="inline-flex items-center justify-center w-full rounded-lg border-2 border-slate-200 bg-slate-50 px-2 py-2 text-sm font-mono font-bold text-slate-700">
                    {esp} mm
                  </span>
                </div>

                {/* Info fija */}
                <div className="text-xs text-gray-400 w-28 shrink-0">
                  {MATERIALES_DEFAULT[esp].pesoM2} kg/m²
                </div>

                {/* Precio */}
                <div className="flex-1">
                  <Label htmlFor={`precio-${esp}`} className="sr-only">
                    Precio por kg — {esp} mm
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium pointer-events-none">
                      $
                    </span>
                    <Input
                      id={`precio-${esp}`}
                      type="number"
                      min={1}
                      value={precios[esp]}
                      onChange={(e) =>
                        setPrecios((prev) => ({ ...prev, [esp]: e.target.value }))
                      }
                      className="pl-7 text-right font-mono"
                    />
                  </div>
                </div>

                {/* Preview */}
                <div className="w-24 text-right text-xs text-gray-400 shrink-0 hidden sm:block">
                  {formatARS(parseFloat(precios[esp]) || 0)}/kg
                </div>
              </div>
            ))}
          </div>

          <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-3">
            <Button variant="ghost" size="sm" onClick={handleRestaurar} className="gap-1.5 text-gray-500">
              <RotateCcw className="h-3.5 w-3.5" />
              Restaurar valores por defecto
            </Button>
            <Button onClick={handleGuardar} className="gap-2" size="default">
              {saved ? (
                <>
                  <span className="text-base">✓</span> Guardado
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Guardar cambios
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Tabla referencia */}
        <div className="mt-6 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700">Tabla de referencia</h3>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Espesor</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Peso m²</th>
                <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Precio/kg</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {ESPESORES.map((esp, i) => (
                <tr key={esp} className={i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}>
                  <td className="px-6 py-3 font-mono font-semibold text-gray-800">{esp} mm</td>
                  <td className="px-6 py-3 text-right text-gray-600">{MATERIALES_DEFAULT[esp].pesoM2} kg/m²</td>
                  <td className="px-6 py-3 text-right font-semibold text-gray-800">
                    {formatARS(parseFloat(precios[esp]) || MATERIALES_DEFAULT[esp].precioKg)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
