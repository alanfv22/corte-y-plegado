"use client";

import { useState, useRef, useEffect, useCallback, KeyboardEvent } from "react";
import Link from "next/link";
import { Trash2, Settings, RotateCcw, Plus } from "lucide-react";
import { getMateriales, ESPESORES, type Espesor, type MaterialData } from "@/lib/materiales";
import { cn, formatARS, formatKg } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Pieza {
  id: string;
  descripcion: string;
  espesor: Espesor;
  largo: number;
  desarrollo: number;
  cantidad: number;
  pesoTotal: number;
  costoTotal: number;
}

function calcular(
  largo: number,
  desarrollo: number,
  cantidad: number,
  mat: MaterialData
): { pesoTotal: number; costoTotal: number } {
  const pesoUnitario = (largo / 1000) * (desarrollo / 1000) * mat.pesoM2;
  const costoUnitario = pesoUnitario * mat.precioKg;
  return {
    pesoTotal: pesoUnitario * cantidad,
    costoTotal: costoUnitario * cantidad,
  };
}

const FORM_DEFAULT = {
  descripcion: "",
  espesor: "1.2" as Espesor,
  largo: "",
  desarrollo: "",
  cantidad: "1",
};

export default function HomePage() {
  const [materiales, setMateriales] = useState<Record<Espesor, MaterialData>>(() => getMateriales());
  const [piezas, setPiezas] = useState<Pieza[]>([]);
  const [form, setForm] = useState(FORM_DEFAULT);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");

  const descripcionRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMateriales(getMateriales());
  }, []);

  const handleAgregar = useCallback(() => {
    const largo = parseFloat(form.largo);
    const desarrollo = parseFloat(form.desarrollo);
    const cantidad = Math.max(1, parseInt(form.cantidad) || 1);

    if (!largo || largo <= 0 || !desarrollo || desarrollo <= 0) {
      setError("Ingresá largo y desarrollo válidos.");
      return;
    }

    setError("");
    const mat = materiales[form.espesor];
    const { pesoTotal, costoTotal } = calcular(largo, desarrollo, cantidad, mat);

    setPiezas((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        descripcion: form.descripcion.trim(),
        espesor: form.espesor,
        largo,
        desarrollo,
        cantidad,
        pesoTotal,
        costoTotal,
      },
    ]);

    setForm((f) => ({ ...FORM_DEFAULT, espesor: f.espesor }));
    setTimeout(() => descripcionRef.current?.focus(), 0);
  }, [form, materiales]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAgregar();
    }
  };

  const handleEliminar = (id: string) => {
    setPiezas((prev) => prev.filter((p) => p.id !== id));
  };

  const handleNuevoPresupuesto = () => {
    setPiezas([]);
    setForm(FORM_DEFAULT);
    setError("");
    setShowConfirm(false);
    setTimeout(() => descripcionRef.current?.focus(), 0);
  };

  const totales = piezas.reduce(
    (acc, p) => ({ peso: acc.peso + p.pesoTotal, costo: acc.costo + p.costoTotal }),
    { peso: 0, costo: 0 }
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg font-bold text-gray-900 truncate">Corte y Plegado</span>
            <span className="hidden sm:block text-xs text-gray-400 font-normal border-l border-gray-200 pl-2 ml-1">
              Presupuestos
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link href="/configuracion">
              <Button variant="ghost" size="sm" className="gap-1.5">
                <Settings className="h-4 w-4" />
                <span className="hidden sm:inline">Configuración</span>
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowConfirm(true)}
              disabled={piezas.length === 0}
              className="gap-1.5"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">Nuevo</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-5 items-start">
        {/* ── FORM ── */}
        <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
            Nueva pieza
          </h2>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAgregar();
            }}
            noValidate
          >
            {/* Descripción */}
            <div className="mb-4">
              <Label htmlFor="descripcion">Descripción (opcional)</Label>
              <Input
                ref={descripcionRef}
                id="descripcion"
                placeholder="Ej: panel lateral, cajón chico…"
                value={form.descripcion}
                onChange={(e) => setForm((f) => ({ ...f, descripcion: e.target.value }))}
                onKeyDown={handleKeyDown}
              />
            </div>

            {/* Espesor */}
            <div className="mb-4">
              <Label>Espesor</Label>
              <div className="grid grid-cols-6 gap-1.5">
                {ESPESORES.map((esp) => (
                  <button
                    key={esp}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, espesor: esp }))}
                    className={cn(
                      "rounded-lg border-2 py-2 px-1 text-xs font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-blue-400",
                      form.espesor === esp
                        ? "border-blue-600 bg-blue-600 text-white shadow-md"
                        : "border-gray-200 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50"
                    )}
                  >
                    {esp}
                  </button>
                ))}
              </div>
            </div>

            {/* Largo / Desarrollo / Cantidad */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div>
                <Label htmlFor="largo">Largo (mm)</Label>
                <Input
                  id="largo"
                  type="number"
                  placeholder="2000"
                  min={1}
                  value={form.largo}
                  onChange={(e) => setForm((f) => ({ ...f, largo: e.target.value }))}
                  onKeyDown={handleKeyDown}
                  className="text-right"
                />
              </div>
              <div>
                <Label htmlFor="desarrollo">Desarrollo (mm)</Label>
                <Input
                  id="desarrollo"
                  type="number"
                  placeholder="200"
                  min={1}
                  value={form.desarrollo}
                  onChange={(e) => setForm((f) => ({ ...f, desarrollo: e.target.value }))}
                  onKeyDown={handleKeyDown}
                  className="text-right"
                />
              </div>
              <div>
                <Label htmlFor="cantidad">Cantidad</Label>
                <Input
                  id="cantidad"
                  type="number"
                  placeholder="1"
                  min={1}
                  value={form.cantidad}
                  onChange={(e) => setForm((f) => ({ ...f, cantidad: e.target.value }))}
                  onKeyDown={handleKeyDown}
                  className="text-right"
                />
              </div>
            </div>

            {/* Preview */}
            {form.largo && form.desarrollo && (
              <div className="mb-4 rounded-lg bg-blue-50 border border-blue-100 px-4 py-2.5 text-sm">
                {(() => {
                  const l = parseFloat(form.largo);
                  const d = parseFloat(form.desarrollo);
                  const c = Math.max(1, parseInt(form.cantidad) || 1);
                  if (!l || !d) return null;
                  const mat = materiales[form.espesor];
                  const { pesoTotal, costoTotal } = calcular(l, d, c, mat);
                  return (
                    <div className="flex justify-between items-center gap-4">
                      <span className="text-blue-700 font-medium">{formatKg(pesoTotal)}</span>
                      <span className="text-blue-900 font-bold text-base">{formatARS(costoTotal)}</span>
                    </div>
                  );
                })()}
              </div>
            )}

            {error && (
              <p className="mb-3 text-xs text-red-600 bg-red-50 border border-red-100 rounded-md px-3 py-2">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full gap-2" size="lg">
              <Plus className="h-4 w-4" />
              Agregar pieza
            </Button>
          </form>
        </section>

        {/* ── LISTA ── */}
        <section className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
              Piezas
              {piezas.length > 0 && (
                <span className="ml-2 bg-gray-100 text-gray-600 rounded-full px-2 py-0.5 text-xs font-medium">
                  {piezas.length}
                </span>
              )}
            </h2>
          </div>

          {piezas.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <svg className="h-12 w-12 mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p className="text-sm">Todavía no hay piezas en este presupuesto.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Descripción</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Esp.</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">Largo × Des.</th>
                    <th className="text-center px-3 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Cant.</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Peso</th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Costo</th>
                    <th className="px-3 py-3 w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {piezas.map((p, i) => (
                    <tr
                      key={p.id}
                      className={cn(
                        "transition-colors hover:bg-gray-50",
                        i % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                      )}
                    >
                      <td className="px-4 py-3 text-gray-800 max-w-[160px]">
                        {p.descripcion || (
                          <span className="text-gray-300 italic">—</span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span className="inline-block bg-slate-100 text-slate-700 rounded px-2 py-0.5 text-xs font-mono font-semibold">
                          {p.espesor}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-center text-gray-600 font-mono text-xs whitespace-nowrap">
                        {p.largo} × {p.desarrollo}
                      </td>
                      <td className="px-3 py-3 text-center text-gray-700 font-medium">
                        {p.cantidad}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-600 font-mono whitespace-nowrap">
                        {formatKg(p.pesoTotal)}
                      </td>
                      <td className="px-4 py-3 text-right text-gray-800 font-semibold whitespace-nowrap">
                        {formatARS(p.costoTotal)}
                      </td>
                      <td className="px-3 py-3 text-center">
                        <button
                          onClick={() => handleEliminar(p.id)}
                          className="text-gray-300 hover:text-red-500 transition-colors p-1 rounded"
                          aria-label="Eliminar pieza"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-blue-600 text-white">
                    <td colSpan={4} className="px-4 py-4 font-semibold text-sm text-blue-100">
                      TOTAL
                    </td>
                    <td className="px-4 py-4 text-right font-bold text-sm font-mono whitespace-nowrap text-blue-100">
                      {formatKg(totales.peso)}
                    </td>
                    <td className="px-4 py-4 text-right font-black text-xl whitespace-nowrap tracking-tight">
                      {formatARS(totales.costo)}
                    </td>
                    <td className="px-3 py-4" />
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Confirm Dialog */}
      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Nuevo presupuesto?</DialogTitle>
            <DialogDescription>
              Esto va a eliminar las {piezas.length} pieza{piezas.length !== 1 ? "s" : ""} del
              presupuesto actual. Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirm(false)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleNuevoPresupuesto}>
              Sí, empezar de nuevo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
