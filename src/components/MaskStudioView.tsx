import React, { useRef, useState } from 'react';
import { Copy, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { LiveOutputState, MaskPoint, MaskShapeType, OutputMask } from '../types';
import { uid } from '../utils/lyrics';
import { SlideCanvas } from './SlideCanvas';

interface MaskStudioViewProps {
  masks: OutputMask[];
  activeMaskId: string | null;
  maskEnabled: boolean;
  live: LiveOutputState;
  onSelectMask: (maskId: string) => void;
  onToggleMaskEnabled: (enabled: boolean) => void;
  onUpdateMask: (maskId: string, patch: Partial<OutputMask>) => void;
  onAddMask: (mask: OutputMask) => void;
  onDeleteMask: (maskId: string) => void;
}

const SHAPE_OPTIONS: { id: MaskShapeType; label: string }[] = [
  { id: 'rect', label: 'Rectangle' },
  { id: 'ellipse', label: 'Oval / Circle' },
  { id: 'arch', label: 'Arch' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'hexagon', label: 'Hexagon' },
  { id: 'pillars', label: 'LED Pillars' },
  { id: 'polygon', label: 'Polygon' },
];

const COLOR_SWATCHES = ['#000000', '#0B0D11', '#111827', '#1F2937', '#FFFFFF'];

export const MaskStudioView: React.FC<MaskStudioViewProps> = ({
  masks,
  activeMaskId,
  maskEnabled,
  live,
  onSelectMask,
  onToggleMaskEnabled,
  onUpdateMask,
  onAddMask,
  onDeleteMask,
}) => {
  const activeMask = masks.find((m) => m.id === activeMaskId) || masks[0] || null;
  const stageRef = useRef<HTMLDivElement>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  if (!activeMask) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <p className="text-sm text-neutral-400">No masks created yet.</p>
        <button
          onClick={() =>
            onAddMask({
              id: uid('mask'),
              name: 'Custom Mask',
              shape: 'rect',
              x: 50,
              y: 50,
              width: 82,
              height: 82,
              borderRadius: 24,
              points: [
                { x: 12, y: 12 },
                { x: 88, y: 12 },
                { x: 88, y: 88 },
                { x: 12, y: 88 },
              ],
              feather: 8,
              invert: false,
              opacity: 1,
              color: '#000000',
              target: 'all',
            })
          }
          className="mt-3 h-9 px-4 rounded-md bg-[#E5A00D] text-[#0B0D11] text-xs font-semibold"
        >
          Create First Mask
        </button>
      </div>
    );
  }

  const updatePointFromEvent = (clientX: number, clientY: number, idx: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, Math.round(((clientX - rect.left) / rect.width) * 1000) / 10));
    const y = Math.max(0, Math.min(100, Math.round(((clientY - rect.top) / rect.height) * 1000) / 10));
    const nextPoints = activeMask.points.map((pt, i) => (i === idx ? { x, y } : pt));
    onUpdateMask(activeMask.id, { points: nextPoints });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (dragIdx === null) return;
    updatePointFromEvent(e.clientX, e.clientY, dragIdx);
  };

  const handlePointerUp = () => {
    setDragIdx(null);
  };

  const handleAddPolygonPoint = () => {
    const pts = activeMask.points;
    if (pts.length < 2) return;
    const last = pts[pts.length - 1];
    const first = pts[0];
    const mid: MaskPoint = {
      x: Math.round(((last.x + first.x) / 2) * 10) / 10,
      y: Math.round(((last.y + first.y) / 2) * 10) / 10,
    };
    onUpdateMask(activeMask.id, { points: [...pts, mid] });
  };

  const handleRemovePolygonPoint = (idx: number) => {
    if (activeMask.points.length <= 3) return;
    onUpdateMask(activeMask.id, {
      points: activeMask.points.filter((_, i) => i !== idx),
    });
  };

  const handleCreateNew = () => {
    onAddMask({
      id: uid('mask'),
      name: `Mask ${masks.length + 1}`,
      shape: 'polygon',
      x: 50,
      y: 50,
      width: 82,
      height: 82,
      borderRadius: 12,
      pillarCount: 3,
      pillarGap: 5,
      points: [
        { x: 14, y: 12 },
        { x: 86, y: 12 },
        { x: 92, y: 88 },
        { x: 8, y: 88 },
      ],
      feather: 4,
      invert: false,
      opacity: 1,
      color: '#000000',
      target: 'all',
    });
  };

  const handleDuplicate = () => {
    onAddMask({
      ...activeMask,
      id: uid('mask'),
      name: `${activeMask.name} Copy`,
      points: activeMask.points.map((p) => ({ ...p })),
    });
  };

  const handleResetGeometry = () => {
    onUpdateMask(activeMask.id, {
      x: 50,
      y: 50,
      width: 82,
      height: 82,
      borderRadius: activeMask.shape === 'rect' ? 16 : 0,
      points: [
        { x: 12, y: 10 },
        { x: 88, y: 10 },
        { x: 88, y: 90 },
        { x: 12, y: 90 },
      ],
      feather: 4,
      invert: false,
      opacity: 1,
    });
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-white/[0.07] bg-[#0F1218] shrink-0">
        <div>
          <h2 className="font-display text-sm font-semibold text-white">Mask Studio</h2>
          <p className="text-[11px] text-neutral-400">
            Shape your projector output for LED walls, arches, soft-edge blends, or custom polygon mapping.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onToggleMaskEnabled(!maskEnabled)}
            className={`h-8 px-3.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
              maskEnabled
                ? 'bg-[#E5484D] text-white hover:bg-[#F0575C]'
                : 'bg-[#171B23] text-neutral-200 border border-white/[0.1] hover:border-[#E5A00D]'
            }`}
          >
            {maskEnabled ? 'Mask Active (M)' : 'Enable Mask (M)'}
          </button>
          <button
            onClick={handleCreateNew}
            className="flex items-center gap-1.5 h-8 px-3 rounded-md bg-[#E5A00D] hover:bg-[#F0AF24] text-[#0B0D11] text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            New Mask
          </button>
        </div>
      </div>

      {/* Split Layout: Mask Presets Rail + Interactive Canvas & Controls */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Saved Masks Library */}
        <div className="w-48 shrink-0 border-r border-white/[0.07] bg-[#0E1116] overflow-y-auto p-2 space-y-1.5">
          {masks.map((m) => {
            const isSelected = m.id === activeMask.id;
            return (
              <button
                key={m.id}
                onClick={() => onSelectMask(m.id)}
                className={`w-full text-left rounded-md p-2 border transition-colors ${
                  isSelected
                    ? 'bg-[#1B202B] border-[#E5A00D]'
                    : 'bg-[#141820] border-white/[0.06] hover:border-white/20'
                }`}
              >
                <div className="relative rounded overflow-hidden border border-white/[0.08] mb-1.5">
                  <SlideCanvas
                    text=""
                    background={live.activeBackground}
                    style={live.activeStyle}
                    activeMask={m}
                    maskEnabled
                    animateMotion={false}
                    isThumbnail
                  />
                </div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-medium text-white truncate">{m.name}</span>
                  {isSelected && maskEnabled && (
                    <span className="text-[10px] font-semibold text-[#E5484D] shrink-0">On</span>
                  )}
                </div>
                <div className="text-[10px] text-neutral-500 capitalize">
                  {m.shape} · {m.target === 'all' ? 'All' : 'Media'}
                </div>
              </button>
            );
          })}
        </div>

        {/* Center Interactive Mask Canvas + Inspector */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Interactive 16:9 Stage */}
          <div className="max-w-3xl mx-auto">
            <div
              ref={stageRef}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="relative rounded-md overflow-hidden border border-white/[0.15] shadow-xl touch-none"
            >
              <SlideCanvas
                text={live.activeSlide?.text || 'Preview Output'}
                subtext={live.activeSlide?.subtext}
                background={live.activeBackground}
                style={live.activeStyle}
                activeMask={activeMask}
                maskEnabled
                animateMotion={false}
              />

              {/* Interactive Draggable Vertex Handles for Polygon Mode */}
              {activeMask.shape === 'polygon' && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <polygon
                    points={activeMask.points.map((p) => `${p.x},${p.y}`).join(' ')}
                    fill="none"
                    stroke="#E5A00D"
                    strokeWidth="0.35"
                    strokeDasharray="1.2 1"
                  />
                </svg>
              )}

              {activeMask.shape === 'polygon' &&
                activeMask.points.map((pt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                      setDragIdx(idx);
                    }}
                    title={`Point ${idx + 1}: ${pt.x}%, ${pt.y}%`}
                    style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 h-5 w-5 rounded-full border-2 flex items-center justify-center font-mono text-[9px] font-bold cursor-grab active:cursor-grabbing transition-transform ${
                      dragIdx === idx
                        ? 'bg-[#E5A00D] text-[#0B0D11] border-white scale-125'
                        : 'bg-[#0B0D11]/90 text-[#E5A00D] border-[#E5A00D] hover:scale-110'
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
            </div>
            {activeMask.shape === 'polygon' && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-400">
                <span>Drag the numbered corner points directly on the screen to map your projection wall.</span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleAddPolygonPoint}
                    className="h-6 px-2.5 rounded bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.09] text-neutral-200"
                  >
                    + Add Point
                  </button>
                  {activeMask.points.length > 3 && (
                    <button
                      onClick={() => handleRemovePolygonPoint(activeMask.points.length - 1)}
                      className="h-6 px-2.5 rounded bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.09] text-neutral-300"
                    >
                      − Remove Last
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Mask Properties Controls */}
          <div className="max-w-3xl mx-auto pt-3 border-t border-white/[0.08] space-y-4">
            {/* Row 1: Name, Actions, Target */}
            <div className="flex flex-wrap items-center gap-2.5">
              <input
                value={activeMask.name}
                onChange={(e) => onUpdateMask(activeMask.id, { name: e.target.value })}
                aria-label="Mask name"
                className="h-8 w-52 rounded bg-[#171B23] border border-white/[0.1] px-2.5 text-xs font-medium text-white focus:outline-none focus:border-[#E5A00D]"
              />
              <div className="flex items-center gap-1 p-0.5 rounded bg-[#0B0D11] border border-white/[0.07]">
                <button
                  onClick={() => onUpdateMask(activeMask.id, { target: 'all' })}
                  className={`h-7 px-2.5 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                    activeMask.target === 'all'
                      ? 'bg-[#1E232E] text-white'
                      : 'text-neutral-500 hover:text-neutral-200'
                  }`}
                >
                  All Output
                </button>
                <button
                  onClick={() => onUpdateMask(activeMask.id, { target: 'media' })}
                  className={`h-7 px-2.5 rounded text-[11px] font-medium transition-colors whitespace-nowrap ${
                    activeMask.target === 'media'
                      ? 'bg-[#1E232E] text-white'
                      : 'text-neutral-500 hover:text-neutral-200'
                  }`}
                >
                  Media Only
                </button>
              </div>
              <label className="flex items-center gap-1.5 text-xs text-neutral-300 cursor-pointer ml-1">
                <input
                  type="checkbox"
                  checked={activeMask.invert}
                  onChange={(e) => onUpdateMask(activeMask.id, { invert: e.target.checked })}
                  className="accent-[#E5A00D]"
                />
                Invert Cutout
              </label>

              <div className="flex items-center gap-1 ml-auto">
                <button
                  onClick={handleDuplicate}
                  title="Duplicate mask"
                  className="h-8 w-8 flex items-center justify-center rounded bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.08] text-neutral-300"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={handleResetGeometry}
                  title="Reset mask shape"
                  className="h-8 w-8 flex items-center justify-center rounded bg-[#171B23] hover:bg-[#1E232E] border border-white/[0.08] text-neutral-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                {masks.length > 1 && (
                  <button
                    onClick={() => onDeleteMask(activeMask.id)}
                    title="Delete mask"
                    className="h-8 w-8 flex items-center justify-center rounded bg-[#171B23] hover:bg-[#E5484D]/20 border border-white/[0.08] text-neutral-300 hover:text-[#E5484D]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Row 2: Shape Picker */}
            <div className="flex flex-wrap gap-1.5">
              {SHAPE_OPTIONS.map((sh) => (
                <button
                  key={sh.id}
                  onClick={() => onUpdateMask(activeMask.id, { shape: sh.id })}
                  className={`h-7 px-3 rounded text-xs font-medium border transition-colors whitespace-nowrap ${
                    activeMask.shape === sh.id
                      ? 'bg-[#E5A00D] text-[#0B0D11] border-[#E5A00D] font-semibold'
                      : 'bg-[#171B23] text-neutral-300 border-white/[0.08] hover:border-white/25'
                  }`}
                >
                  {sh.label}
                </button>
              ))}
            </div>

            {/* Row 3: Sliders */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {activeMask.shape !== 'polygon' && (
                <>
                  <SliderControl
                    label="Width"
                    value={activeMask.width}
                    min={10}
                    max={115}
                    suffix="%"
                    onChange={(v) => onUpdateMask(activeMask.id, { width: v })}
                  />
                  <SliderControl
                    label="Height"
                    value={activeMask.height}
                    min={10}
                    max={115}
                    suffix="%"
                    onChange={(v) => onUpdateMask(activeMask.id, { height: v })}
                  />
                  <SliderControl
                    label="Center X"
                    value={activeMask.x}
                    min={0}
                    max={100}
                    suffix="%"
                    onChange={(v) => onUpdateMask(activeMask.id, { x: v })}
                  />
                  <SliderControl
                    label="Center Y"
                    value={activeMask.y}
                    min={0}
                    max={100}
                    suffix="%"
                    onChange={(v) => onUpdateMask(activeMask.id, { y: v })}
                  />
                </>
              )}

              {(activeMask.shape === 'rect' || activeMask.shape === 'pillars') && (
                <SliderControl
                  label="Corner Radius"
                  value={activeMask.borderRadius}
                  min={0}
                  max={220}
                  suffix="px"
                  onChange={(v) => onUpdateMask(activeMask.id, { borderRadius: v })}
                />
              )}

              {activeMask.shape === 'pillars' && (
                <>
                  <SliderControl
                    label="Pillars"
                    value={activeMask.pillarCount || 3}
                    min={2}
                    max={5}
                    onChange={(v) => onUpdateMask(activeMask.id, { pillarCount: v })}
                  />
                  <SliderControl
                    label="Pillar Gap"
                    value={activeMask.pillarGap ?? 5}
                    min={1}
                    max={15}
                    suffix="%"
                    onChange={(v) => onUpdateMask(activeMask.id, { pillarGap: v })}
                  />
                </>
              )}

              <SliderControl
                label="Edge Feather"
                value={activeMask.feather}
                min={0}
                max={80}
                suffix="px"
                onChange={(v) => onUpdateMask(activeMask.id, { feather: v })}
              />

              <SliderControl
                label="Opacity"
                value={Math.round(activeMask.opacity * 100)}
                min={10}
                max={100}
                suffix="%"
                onChange={(v) => onUpdateMask(activeMask.id, { opacity: v / 100 })}
              />

              <div>
                <div className="flex items-center justify-between text-[11px] text-neutral-400 mb-1.5">
                  <span>Mask Color</span>
                  <span className="font-mono text-neutral-500">{activeMask.color}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      onClick={() => onUpdateMask(activeMask.id, { color: hex })}
                      title={hex}
                      style={{ backgroundColor: hex }}
                      className={`h-6 w-6 rounded border transition-transform ${
                        activeMask.color.toLowerCase() === hex.toLowerCase()
                          ? 'border-[#E5A00D] scale-110'
                          : 'border-white/25'
                      }`}
                    />
                  ))}
                  <input
                    type="color"
                    value={activeMask.color}
                    onChange={(e) => onUpdateMask(activeMask.id, { color: e.target.value })}
                    aria-label="Custom mask color"
                    className="h-6 w-7 rounded cursor-pointer bg-transparent border-0 p-0"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  suffix?: string;
  onChange: (v: number) => void;
}

const SliderControl: React.FC<SliderControlProps> = ({
  label,
  value,
  min,
  max,
  suffix = '',
  onChange,
}) => (
  <div>
    <div className="flex items-center justify-between text-[11px] text-neutral-400 mb-1">
      <span>{label}</span>
      <span className="font-mono text-neutral-300 tabular-nums">
        {value}
        {suffix}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full accent-[#E5A00D] h-1 bg-white/10 rounded-lg cursor-pointer"
    />
  </div>
);
