import React, { useState, useMemo, useRef } from 'react';
import {
  TakoyakiCharacter,
  SpecialTray,
  SpecialTrayColorTheme,
} from '../types';
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Palette,
  Search,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Heart,
  Flame,
  RefreshCw,
  Layers,
} from 'lucide-react';
import { TakoyakiBallCover } from './TakoyakiStallHero';
import { playTakoyakiSizzle } from '../utils/sizzleSound';
import { useSiteAssets } from '../utils/caoBelAssets';

export interface TrayThemeConfig {
  id: SpecialTrayColorTheme;
  label: string;
  swatch: string;
  // Outer wooden tray body (exact Fresh tab tray structure)
  outerBg: string;
  outerBorder: string;
  outerShadow: string;
  // Left & Right carved side handle slots
  handleBg: string;
  // Recessed inner wooden partition grid
  partitionBg: string;
  partitionBorder: string;
  partitionShadow: string;
  // Recessed square compartment with vertical wood plank lines (.wood-board-surface style)
  compartmentColor: string;
  compartmentPlankLine: string;
  compartmentGradientOverlay: string;
  compartmentBorder: string;
  compartmentShadow: string;
  // Typography & badges on tray header
  titleColor: string;
  subtitleColor: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  // Character name pill under each takoyaki ball
  pillBg: string;
  pillText: string;
  pillBorder: string;
}

export const SPECIAL_TRAY_THEMES: Record<SpecialTrayColorTheme, TrayThemeConfig> = {
  hinoki: {
    id: 'hinoki',
    label: 'Gỗ Kem Hinoki Pastel',
    swatch: '#DFC39D',
    outerBg: 'linear-gradient(180deg, #E8CFAF 0%, #DFC39D 50%, #D4B58C 100%)',
    outerBorder: '#C2A074',
    outerShadow:
      'inset 0 2px 3px rgba(255, 252, 245, 0.78), inset 0 -6px 12px rgba(110, 74, 38, 0.18), 0 11px 0 #B08E62, 0 20px 34px rgba(68, 44, 22, 0.15)',
    handleBg: '#9C784C',
    partitionBg: 'linear-gradient(145deg, #D1B288 0%, #C7A67B 50%, #BD9B6E 100%)',
    partitionBorder: '#B08D60',
    partitionShadow:
      'inset 0 3px 8px rgba(78, 50, 22, 0.25), 0 1px 0 rgba(255, 250, 240, 0.55)',
    compartmentColor: '#EFE0C9',
    compartmentPlankLine: 'rgba(148, 108, 66, 0.14)',
    compartmentGradientOverlay:
      'linear-gradient(180deg, rgba(255, 250, 242, 0.35) 0%, rgba(140, 98, 56, 0.12) 100%)',
    compartmentBorder: '#B89668',
    compartmentShadow:
      'inset 0 6px 14px rgba(88, 56, 26, 0.22), inset 0 2px 4px rgba(60, 36, 14, 0.16), 0 1px 0 rgba(255, 250, 240, 0.6)',
    titleColor: '#432818',
    subtitleColor: '#6E4B33',
    badgeBg: '#FFFDF9',
    badgeText: '#5C3718',
    badgeBorder: '#C2A074',
    pillBg: '#FFFDF9',
    pillText: '#3D251E',
    pillBorder: '#D4B68F',
  },
  walnut: {
    id: 'walnut',
    label: 'Nâu Trà Sữa Pastel',
    swatch: '#C9B19F',
    outerBg: 'linear-gradient(180deg, #D8C3B4 0%, #C9B19F 50%, #BCA18E 100%)',
    outerBorder: '#A68A76',
    outerShadow:
      'inset 0 2px 3px rgba(255, 250, 246, 0.75), inset 0 -6px 12px rgba(86, 58, 42, 0.18), 0 11px 0 #997D69, 0 20px 34px rgba(60, 40, 28, 0.15)',
    handleBg: '#856A57',
    partitionBg: 'linear-gradient(145deg, #B89E8B 0%, #AD927E 50%, #A18571 100%)',
    partitionBorder: '#947864',
    partitionShadow:
      'inset 0 3px 8px rgba(64, 42, 28, 0.26), 0 1px 0 rgba(255, 246, 240, 0.5)',
    compartmentColor: '#E6D7CC',
    compartmentPlankLine: 'rgba(115, 84, 64, 0.14)',
    compartmentGradientOverlay:
      'linear-gradient(180deg, rgba(255, 248, 244, 0.35) 0%, rgba(105, 74, 54, 0.12) 100%)',
    compartmentBorder: '#9E826E',
    compartmentShadow:
      'inset 0 6px 14px rgba(72, 48, 34, 0.22), inset 0 2px 4px rgba(48, 30, 20, 0.16), 0 1px 0 rgba(255, 246, 240, 0.55)',
    titleColor: '#3E281D',
    subtitleColor: '#634637',
    badgeBg: '#FFFDF9',
    badgeText: '#4E3325',
    badgeBorder: '#A68A76',
    pillBg: '#FFFDF9',
    pillText: '#3B2216',
    pillBorder: '#C4AE9E',
  },
  'urushi-red': {
    id: 'urushi-red',
    label: 'Đỏ Dâu Sữa Pastel',
    swatch: '#E5A59E',
    outerBg: 'linear-gradient(180deg, #F0B8B2 0%, #E5A59E 50%, #D9948C 100%)',
    outerBorder: '#C47E76',
    outerShadow:
      'inset 0 2px 3px rgba(255, 246, 245, 0.78), inset 0 -6px 12px rgba(128, 52, 45, 0.18), 0 11px 0 #B87068, 0 20px 34px rgba(88, 36, 30, 0.15)',
    handleBg: '#A35D55',
    partitionBg: 'linear-gradient(145deg, #D18B83 0%, #C77E76 50%, #BC726A 100%)',
    partitionBorder: '#AD645C',
    partitionShadow:
      'inset 0 3px 8px rgba(102, 38, 32, 0.26), 0 1px 0 rgba(255, 244, 242, 0.52)',
    compartmentColor: '#F7D5D1',
    compartmentPlankLine: 'rgba(156, 76, 68, 0.14)',
    compartmentGradientOverlay:
      'linear-gradient(180deg, rgba(255, 248, 246, 0.36) 0%, rgba(148, 66, 58, 0.12) 100%)',
    compartmentBorder: '#B86E66',
    compartmentShadow:
      'inset 0 6px 14px rgba(112, 44, 38, 0.22), inset 0 2px 4px rgba(82, 28, 24, 0.15), 0 1px 0 rgba(255, 245, 244, 0.58)',
    titleColor: '#521E19',
    subtitleColor: '#78332C',
    badgeBg: '#FFFDF9',
    badgeText: '#7D2920',
    badgeBorder: '#C47E76',
    pillBg: '#FFFDF9',
    pillText: '#5E160F',
    pillBorder: '#DFA6A0',
  },
  'matcha-wood': {
    id: 'matcha-wood',
    label: 'Xanh Matcha Sữa Pastel',
    swatch: '#B5CEB1',
    outerBg: 'linear-gradient(180deg, #C6DEC2 0%, #B5CEB1 50%, #A4BF9F 100%)',
    outerBorder: '#8CA887',
    outerShadow:
      'inset 0 2px 3px rgba(246, 255, 245, 0.78), inset 0 -6px 12px rgba(48, 78, 45, 0.18), 0 11px 0 #7E9B79, 0 20px 34px rgba(38, 60, 35, 0.15)',
    handleBg: '#6B8766',
    partitionBg: 'linear-gradient(145deg, #9DB898 0%, #90AC8B 50%, #84A17F 100%)',
    partitionBorder: '#779472',
    partitionShadow:
      'inset 0 3px 8px rgba(40, 66, 38, 0.25), 0 1px 0 rgba(244, 253, 242, 0.52)',
    compartmentColor: '#DCECD9',
    compartmentPlankLine: 'rgba(72, 108, 68, 0.14)',
    compartmentGradientOverlay:
      'linear-gradient(180deg, rgba(248, 255, 246, 0.36) 0%, rgba(64, 98, 60, 0.12) 100%)',
    compartmentBorder: '#819E7C',
    compartmentShadow:
      'inset 0 6px 14px rgba(46, 74, 43, 0.22), inset 0 2px 4px rgba(32, 54, 30, 0.15), 0 1px 0 rgba(245, 253, 244, 0.58)',
    titleColor: '#213B1E',
    subtitleColor: '#3B5E38',
    badgeBg: '#F9FDF8',
    badgeText: '#2A4B27',
    badgeBorder: '#8CA887',
    pillBg: '#FFFDF9',
    pillText: '#223821',
    pillBorder: '#ABC4A7',
  },
  'sakura-wood': {
    id: 'sakura-wood',
    label: 'Hồng Phấn Sakura Pastel',
    swatch: '#EEB8BE',
    outerBg: 'linear-gradient(180deg, #F7C9CE 0%, #EEB8BE 50%, #E3A6AD 100%)',
    outerBorder: '#CC8D94',
    outerShadow:
      'inset 0 2px 3px rgba(255, 248, 249, 0.82), inset 0 -6px 12px rgba(120, 56, 64, 0.17), 0 11px 0 #BF7E86, 0 20px 34px rgba(84, 38, 44, 0.14)',
    handleBg: '#A86870',
    partitionBg: 'linear-gradient(145deg, #DBA0A7 0%, #CF9198 50%, #C4848B 100%)',
    partitionBorder: '#B5747B',
    partitionShadow:
      'inset 0 3px 8px rgba(96, 40, 46, 0.24), 0 1px 0 rgba(255, 246, 247, 0.55)',
    compartmentColor: '#FCE0E3',
    compartmentPlankLine: 'rgba(158, 86, 94, 0.13)',
    compartmentGradientOverlay:
      'linear-gradient(180deg, rgba(255, 250, 251, 0.38) 0%, rgba(148, 76, 84, 0.11) 100%)',
    compartmentBorder: '#C28088',
    compartmentShadow:
      'inset 0 6px 14px rgba(108, 46, 53, 0.2), inset 0 2px 4px rgba(78, 30, 36, 0.14), 0 1px 0 rgba(255, 246, 248, 0.6)',
    titleColor: '#542027',
    subtitleColor: '#7A3740',
    badgeBg: '#FFFDF9',
    badgeText: '#6E2A33',
    badgeBorder: '#CC8D94',
    pillBg: '#FFFDF9',
    pillText: '#572024',
    pillBorder: '#E3B1B7',
  },
  'ocean-indigo': {
    id: 'ocean-indigo',
    label: 'Xanh Mây Trời Pastel',
    swatch: '#AEC6DE',
    outerBg: 'linear-gradient(180deg, #C1D7EC 0%, #AEC6DE 50%, #9BB5CF 100%)',
    outerBorder: '#829EB8',
    outerShadow:
      'inset 0 2px 3px rgba(245, 250, 255, 0.8), inset 0 -6px 12px rgba(42, 68, 96, 0.18), 0 11px 0 #7490AB, 0 20px 34px rgba(32, 54, 78, 0.15)',
    handleBg: '#607C96',
    partitionBg: 'linear-gradient(145deg, #95B0CA 0%, #88A3BE 50%, #7B97B3 100%)',
    partitionBorder: '#6D89A6',
    partitionShadow:
      'inset 0 3px 8px rgba(34, 58, 84, 0.25), 0 1px 0 rgba(242, 249, 255, 0.52)',
    compartmentColor: '#D9E7F5',
    compartmentPlankLine: 'rgba(66, 98, 130, 0.14)',
    compartmentGradientOverlay:
      'linear-gradient(180deg, rgba(248, 252, 255, 0.38) 0%, rgba(58, 88, 120, 0.12) 100%)',
    compartmentBorder: '#7894B0',
    compartmentShadow:
      'inset 0 6px 14px rgba(40, 66, 94, 0.22), inset 0 2px 4px rgba(26, 46, 68, 0.15), 0 1px 0 rgba(242, 249, 255, 0.58)',
    titleColor: '#1C344D',
    subtitleColor: '#365575',
    badgeBg: '#F8FBFF',
    badgeText: '#234261',
    badgeBorder: '#829EB8',
    pillBg: '#FFFDF9',
    pillText: '#172E45',
    pillBorder: '#A8C0D8',
  },
  'charcoal-gold': {
    id: 'charcoal-gold',
    label: 'Tím Khoai Môn Pastel',
    swatch: '#C7B8D6',
    outerBg: 'linear-gradient(180deg, #D7CAE3 0%, #C7B8D6 50%, #B7A6C7 100%)',
    outerBorder: '#9E8CB0',
    outerShadow:
      'inset 0 2px 3px rgba(252, 248, 255, 0.8), inset 0 -6px 12px rgba(68, 52, 86, 0.18), 0 11px 0 #8F7CA3, 0 20px 34px rgba(52, 38, 68, 0.15)',
    handleBg: '#7A678E',
    partitionBg: 'linear-gradient(145deg, #B09EC2 0%, #A390B5 50%, #9682A8 100%)',
    partitionBorder: '#877399',
    partitionShadow:
      'inset 0 3px 8px rgba(58, 42, 74, 0.25), 0 1px 0 rgba(250, 245, 255, 0.52)',
    compartmentColor: '#E8DFF0',
    compartmentPlankLine: 'rgba(102, 82, 122, 0.14)',
    compartmentGradientOverlay:
      'linear-gradient(180deg, rgba(252, 248, 255, 0.38) 0%, rgba(92, 72, 112, 0.12) 100%)',
    compartmentBorder: '#9480A6',
    compartmentShadow:
      'inset 0 6px 14px rgba(64, 48, 82, 0.22), inset 0 2px 4px rgba(44, 32, 58, 0.15), 0 1px 0 rgba(250, 245, 255, 0.58)',
    titleColor: '#322244',
    subtitleColor: '#533D6B',
    badgeBg: '#FCF9FF',
    badgeText: '#412C57',
    badgeBorder: '#9E8CB0',
    pillBg: '#FFFDF9',
    pillText: '#322244',
    pillBorder: '#C0B0D0',
  },
  'honey-amber': {
    id: 'honey-amber',
    label: 'Vàng Bơ Mật Ong Pastel',
    swatch: '#F0C68C',
    outerBg: 'linear-gradient(180deg, #F8D6A4 0%, #F0C68C 50%, #E5B575 100%)',
    outerBorder: '#CC9B5A',
    outerShadow:
      'inset 0 2px 3px rgba(255, 251, 242, 0.82), inset 0 -6px 12px rgba(122, 78, 24, 0.18), 0 11px 0 #BD8C4B, 0 20px 34px rgba(84, 52, 14, 0.15)',
    handleBg: '#A67738',
    partitionBg: 'linear-gradient(145deg, #DEA968 0%, #D19B58 50%, #C48E4B 100%)',
    partitionBorder: '#B37D3B',
    partitionShadow:
      'inset 0 3px 8px rgba(96, 60, 16, 0.25), 0 1px 0 rgba(255, 248, 235, 0.55)',
    compartmentColor: '#FCE6C5',
    compartmentPlankLine: 'rgba(158, 104, 38, 0.14)',
    compartmentGradientOverlay:
      'linear-gradient(180deg, rgba(255, 251, 242, 0.38) 0%, rgba(148, 94, 30, 0.12) 100%)',
    compartmentBorder: '#C28C48',
    compartmentShadow:
      'inset 0 6px 14px rgba(108, 68, 18, 0.22), inset 0 2px 4px rgba(76, 46, 10, 0.15), 0 1px 0 rgba(255, 248, 235, 0.6)',
    titleColor: '#4A2C0B',
    subtitleColor: '#734818',
    badgeBg: '#FFFDF9',
    badgeText: '#633B0F',
    badgeBorder: '#CC9B5A',
    pillBg: '#FFFDF9',
    pillText: '#4A2205',
    pillBorder: '#DFBA88',
  },
};

const THEME_LIST: TrayThemeConfig[] = Object.values(SPECIAL_TRAY_THEMES);

interface SpecialTraysSectionProps {
  trays: SpecialTray[];
  characters: TakoyakiCharacter[];
  favorites: string[];
  isCreatorMode: boolean;
  isRefreshing?: boolean;
  onSelectCharacter: (character: TakoyakiCharacter) => void;
  onSaveTray: (tray: SpecialTray) => Promise<void>;
  onDeleteTray: (trayId: string) => Promise<void>;
  onReorderTrays: (updatedTrays: SpecialTray[]) => Promise<void>;
  onRefreshTrays?: () => void;
}

interface SlidingGlassLidProps {
  trayId: string;
  trayName: string;
  isOpen: boolean;
  theme: TrayThemeConfig;
  onToggle: (nextOpen: boolean) => void;
}

const HANDLE_DOCK_WIDTH = 42;

const SlidingGlassLid: React.FC<SlidingGlassLidProps> = ({
  trayName,
  isOpen,
  theme,
  onToggle,
}) => {
  const lidRef = useRef<HTMLDivElement | null>(null);
  const [dragPx, setDragPx] = useState<number | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startOffset: number;
    maxSlide: number;
    moved: boolean;
  } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const lidEl = lidRef.current;
    if (!lidEl) return;
    const maxSlide = Math.max(0, lidEl.offsetWidth - HANDLE_DOCK_WIDTH);
    const startOffset = isOpen ? maxSlide : 0;

    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startOffset,
      maxSlide,
      moved: false,
    };

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors on synthetic events
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    const deltaX = e.clientX - st.startX;
    if (Math.abs(deltaX) > 6) {
      st.moved = true;
    }
    const nextOffset = Math.min(st.maxSlide, Math.max(0, st.startOffset + deltaX));
    setDragPx(nextOffset);
  };

  const finishPointerDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    dragStateRef.current = null;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }

    const deltaX = e.clientX - st.startX;
    let nextOpen = isOpen;

    if (!st.moved || Math.abs(deltaX) <= 6) {
      nextOpen = !isOpen;
    } else {
      const finalOffset = Math.min(st.maxSlide, Math.max(0, st.startOffset + deltaX));
      if (!isOpen) {
        nextOpen = finalOffset > st.maxSlide * 0.22;
      } else {
        nextOpen = finalOffset > st.maxSlide * 0.78;
      }
    }

    setDragPx(null);
    if (nextOpen !== isOpen) {
      if (nextOpen) {
        playTakoyakiSizzle();
      }
      onToggle(nextOpen);
    }
  };

  const isDragging = dragPx !== null;
  const lidTransform = isDragging
    ? `translate3d(${dragPx}px, 0, 0)`
    : isOpen
    ? `translate3d(calc(100% - ${HANDLE_DOCK_WIDTH}px), 0, 0)`
    : 'translate3d(0px, 0, 0)';

  return (
    <div
      ref={lidRef}
      role="button"
      tabIndex={0}
      aria-label={
        isOpen
          ? `Đậy nắp trong suốt của khay ${trayName}`
          : `Kéo mở nắp trong suốt của khay ${trayName}`
      }
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (!isOpen) playTakoyakiSizzle();
          onToggle(!isOpen);
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishPointerDrag}
      onPointerCancel={finishPointerDrag}
      style={{
        transform: lidTransform,
        transition: isDragging
          ? 'none'
          : 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
        background:
          'linear-gradient(125deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.10) 20%, rgba(255,255,255,0.03) 24%, rgba(255,255,255,0.04) 48%, rgba(255,255,255,0.28) 54%, rgba(255,255,255,0.06) 60%, rgba(255,255,255,0.02) 78%, rgba(255,255,255,0.24) 86%, rgba(255,255,255,0.08) 100%)',
        boxShadow:
          'inset 0 2px 3px rgba(255, 255, 255, 0.92), inset 0 -2px 5px rgba(255, 255, 255, 0.4), inset 2px 0 4px rgba(255, 255, 255, 0.7), -10px 0 24px rgba(38, 20, 8, 0.28)',
      }}
      className={`absolute inset-0 z-30 rounded-[20px] sm:rounded-[22px] border-2 border-white/65 backdrop-blur-[1.2px] select-none touch-pan-y ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Top & Bottom Acrylic Bevel Reflections */}
      <div className="pointer-events-none absolute inset-x-3 top-1.5 h-[2px] rounded-full bg-white/75" />
      <div className="pointer-events-none absolute inset-x-3 bottom-1.5 h-[1.5px] rounded-full bg-white/45" />

      {/* 4 Acrylic Lid Corner Screws / Brass Rivets */}
      {[
        'top-2.5 left-3',
        'top-2.5 right-3',
        'bottom-2.5 left-3',
        'bottom-2.5 right-3',
      ].map((pos, idx) => (
        <span
          key={idx}
          className={`pointer-events-none absolute ${pos} w-2.5 h-2.5 rounded-full border border-black/30 shadow-2xs`}
          style={{
            background:
              'radial-gradient(circle at 35% 35%, #FFFDF9 0%, #E2C28B 55%, #9B733E 100%)',
          }}
        />
      ))}

      {/* Subtle Warm Steam / Condensation Sheen around edges */}
      <div
        className="pointer-events-none absolute inset-0 rounded-[18px] sm:rounded-[20px]"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 55%, rgba(255, 252, 245, 0.22) 100%)',
        }}
      />

      {/* Left-Edge Wooden Pull Handle Bar (Stays docked on the right side when slid open!) */}
      <div
        className="absolute left-1.5 top-1/2 -translate-y-1/2 w-7 sm:w-8 h-28 sm:h-32 rounded-full flex flex-col items-center justify-center gap-1.5 border transition-transform hover:scale-105"
        style={{
          background: theme.outerBg,
          borderColor: theme.outerBorder,
          boxShadow:
            'inset 0 1px 2px rgba(255,250,240,0.7), 0 4px 10px rgba(0,0,0,0.32)',
        }}
        title={isOpen ? 'Kéo sang trái hoặc bấm để đậy nắp' : 'Kéo sang phải hoặc bấm để mở nắp'}
      >
        {/* Grip Ridges on the Wooden Handle */}
        <div className="flex flex-col items-center gap-1">
          <span className="w-3.5 h-0.5 rounded-full bg-black/30" />
          <span className="w-3.5 h-0.5 rounded-full bg-black/30" />
          <span className="w-3.5 h-0.5 rounded-full bg-black/30" />
        </div>
        {isOpen ? (
          <ChevronLeft className="w-4 h-4 text-[#FFFDF9] drop-shadow-xs animate-pulse" />
        ) : (
          <ChevronRight className="w-4 h-4 text-[#FFFDF9] drop-shadow-xs animate-pulse" />
        )}
        <div className="flex flex-col items-center gap-1">
          <span className="w-3.5 h-0.5 rounded-full bg-black/30" />
          <span className="w-3.5 h-0.5 rounded-full bg-black/30" />
          <span className="w-3.5 h-0.5 rounded-full bg-black/30" />
        </div>
      </div>
    </div>
  );
};

export const SpecialTraysSection: React.FC<SpecialTraysSectionProps> = ({
  trays,
  characters,
  favorites,
  isCreatorMode,
  isRefreshing = false,
  onSelectCharacter,
  onSaveTray,
  onDeleteTray,
  onReorderTrays,
  onRefreshTrays,
}) => {
  const { assets, fallbacks } = useSiteAssets();
  const [isAllFlipped, setIsAllFlipped] = useState(false);
  const [revealedKey, setRevealedKey] = useState<string | null>(null);
  const [selectedTrayFilter, setSelectedTrayFilter] = useState<string>('all');
  // Track which trays have their transparent sliding lid open
  const [openLidByTrayId, setOpenLidByTrayId] = useState<Record<string, boolean>>({});

  // Admin: Create New Tray Form State
  const [isCreatingTray, setIsCreatingTray] = useState(false);
  const [newTrayName, setNewTrayName] = useState('');
  const [newTrayDesc, setNewTrayDesc] = useState('');
  const [newTrayTheme, setNewTrayTheme] = useState<SpecialTrayColorTheme>('hinoki');
  const [newTrayCharIds, setNewTrayCharIds] = useState<string[]>([]);
  const [isSavingNewTray, setIsSavingNewTray] = useState(false);

  // Admin: Inline Edit Tray Metadata (Name, Description, Color Theme)
  const [editingTrayId, setEditingTrayId] = useState<string | null>(null);
  const [editTrayName, setEditTrayName] = useState('');
  const [editTrayDesc, setEditTrayDesc] = useState('');
  const [editTrayTheme, setEditTrayTheme] = useState<SpecialTrayColorTheme>('hinoki');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Admin: Character Picker Modal for a Specific Tray
  const [pickerTrayId, setPickerTrayId] = useState<string | null>(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerFlavorFilter, setPickerFlavorFilter] = useState<'all' | 'original' | 'spicy'>('all');

  // Admin: Confirm Delete Tray ID
  const [confirmDeleteTrayId, setConfirmDeleteTrayId] = useState<string | null>(null);

  const lastPointerTypeRef = useRef<string>('mouse');

  const charById = useMemo(() => {
    const map = new Map<string, TakoyakiCharacter>();
    for (const c of characters) {
      map.set(c.id, c);
    }
    return map;
  }, [characters]);

  const sortedTrays = useMemo(() => {
    return [...trays].sort((a, b) => {
      if ((a.order ?? 0) !== (b.order ?? 0)) return (a.order ?? 0) - (b.order ?? 0);
      return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
    });
  }, [trays]);

  const visibleTrays = useMemo(() => {
    if (selectedTrayFilter === 'all') return sortedTrays;
    return sortedTrays.filter((t) => t.id === selectedTrayFilter);
  }, [sortedTrays, selectedTrayFilter]);

  const pickerTray = useMemo(
    () => sortedTrays.find((t) => t.id === pickerTrayId) || null,
    [sortedTrays, pickerTrayId]
  );

  const filteredPickerCharacters = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return characters.filter((c) => {
      if (pickerFlavorFilter === 'original' && c.is_spicy) return false;
      if (pickerFlavorFilter === 'spicy' && !c.is_spicy) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.shortDescription && c.shortDescription.toLowerCase().includes(q)) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [characters, pickerSearch, pickerFlavorFilter]);

  const handleBallClick = (trayId: string, char: TakoyakiCharacter) => {
    const key = `${trayId}:${char.id}`;
    const isTouchDevice =
      lastPointerTypeRef.current === 'touch' ||
      lastPointerTypeRef.current === 'pen' ||
      (typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches);

    if (isTouchDevice && !isAllFlipped && revealedKey !== key) {
      playTakoyakiSizzle();
      setRevealedKey(key);
      return;
    }
    onSelectCharacter(char);
  };

  // Admin: Create a new wooden tray
  const handleCreateTraySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newTrayName.trim();
    if (!trimmedName || isSavingNewTray) return;

    setIsSavingNewTray(true);
    const now = new Date().toISOString();
    const newTray: SpecialTray = {
      id: `tray_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name: trimmedName.slice(0, 160),
      description: newTrayDesc.trim().slice(0, 500),
      colorTheme: newTrayTheme,
      characterIds: newTrayCharIds,
      order: sortedTrays.length,
      createdAt: now,
      updatedAt: now,
    };

    try {
      await onSaveTray(newTray);
      setNewTrayName('');
      setNewTrayDesc('');
      setNewTrayTheme('hinoki');
      setNewTrayCharIds([]);
      setIsCreatingTray(false);
    } finally {
      setIsSavingNewTray(false);
    }
  };

  // Admin: Start editing an existing tray's name, description, and color
  const startEditingTray = (tray: SpecialTray) => {
    setEditingTrayId(tray.id);
    setEditTrayName(tray.name);
    setEditTrayDesc(tray.description || '');
    setEditTrayTheme(tray.colorTheme || 'hinoki');
  };

  const handleSaveTrayEdit = async (tray: SpecialTray) => {
    const trimmedName = editTrayName.trim();
    if (!trimmedName || isSavingEdit) return;
    setIsSavingEdit(true);
    try {
      await onSaveTray({
        ...tray,
        name: trimmedName.slice(0, 160),
        description: editTrayDesc.trim().slice(0, 500),
        colorTheme: editTrayTheme,
        updatedAt: new Date().toISOString(),
      });
      setEditingTrayId(null);
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Admin: Quick change tray color theme
  const handleQuickColorChange = async (
    tray: SpecialTray,
    themeId: SpecialTrayColorTheme
  ) => {
    if (editingTrayId === tray.id) {
      setEditTrayTheme(themeId);
    }
    await onSaveTray({
      ...tray,
      colorTheme: themeId,
      updatedAt: new Date().toISOString(),
    });
  };

  // Admin: Toggle character inside a tray
  const handleToggleCharacterInTray = async (tray: SpecialTray, charId: string) => {
    const exists = tray.characterIds.includes(charId);
    const nextIds = exists
      ? tray.characterIds.filter((id) => id !== charId)
      : [...tray.characterIds, charId];
    playTakoyakiSizzle();
    await onSaveTray({
      ...tray,
      characterIds: nextIds,
      updatedAt: new Date().toISOString(),
    });
  };

  // Admin: Shift character left/right inside a tray
  const handleMoveCharacterInTray = async (
    tray: SpecialTray,
    charId: string,
    delta: -1 | 1
  ) => {
    const idx = tray.characterIds.indexOf(charId);
    const targetIdx = idx + delta;
    if (idx === -1 || targetIdx < 0 || targetIdx >= tray.characterIds.length) return;
    const nextIds = [...tray.characterIds];
    [nextIds[idx], nextIds[targetIdx]] = [nextIds[targetIdx], nextIds[idx]];
    playTakoyakiSizzle();
    await onSaveTray({
      ...tray,
      characterIds: nextIds,
      updatedAt: new Date().toISOString(),
    });
  };

  // Admin: Move tray up/down in collection order
  const handleMoveTrayOrder = async (index: number, delta: -1 | 1) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= sortedTrays.length) return;
    const reordered = [...sortedTrays];
    [reordered[index], reordered[targetIdx]] = [reordered[targetIdx], reordered[index]];
    const now = new Date().toISOString();
    const withUpdatedOrder = reordered.map((t, idx) => ({
      ...t,
      order: idx,
      updatedAt: now,
    }));
    await onReorderTrays(withUpdatedOrder);
  };

  return (
    <section className="max-w-[1260px] mx-auto px-3 sm:px-6 pt-6 pb-20 space-y-6">
      {/* =================================================================== */}
      {/* TOP HEADER BANNER & SERVER-WIDE COLLECTION CONTROLS                 */}
      {/* =================================================================== */}
      <div className="rounded-[28px] bg-[#FFFDF9] border-2 border-[#E5D3B3] p-5 sm:p-7 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <img
            src={assets.foxChef}
            onError={(e) => {
              if (e.currentTarget.src !== fallbacks.foxChef) {
                e.currentTarget.src = fallbacks.foxChef;
              }
            }}
            alt="Đầu bếp Cáo Bel"
            className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-md shrink-0"
          />
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#432314] tracking-tight">
                Special Collections
              </h1>
              <span className="text-xs font-semibold text-[#8C6239]">
                · {sortedTrays.length} khay trưng bày
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#7A5C4F] max-w-2xl leading-relaxed">
              Nơi chủ tiệm Cáo Bel bày biện những khay gỗ takoyaki theo từng bộ sưu tập, vũ trụ và chủ đề đặc biệt để thực khách toàn server cùng thưởng thức.
            </p>
          </div>
        </div>

        {/* Right Actions: Refresh + Admin New Tray Button */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">

          {onRefreshTrays && (
            <button
              type="button"
              onClick={onRefreshTrays}
              disabled={isRefreshing}
              title="Đồng bộ khay mới nhất từ server"
              className="p-2.5 rounded-xl bg-[#F5EBD9] hover:bg-[#EADBC2] text-[#432314] border border-[#D4A373] transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#E57C29]' : ''}`} />
            </button>
          )}

          {isCreatorMode && (
            <button
              type="button"
              onClick={() => setIsCreatingTray((prev) => !prev)}
              className="px-4 py-2.5 rounded-xl bg-[#E57C29] hover:bg-[#D46B1A] text-white text-xs sm:text-sm font-bold shadow-sm transition-all cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              {isCreatingTray ? (
                <>
                  <X className="w-4 h-4" />
                  <span>Đóng khung tạo khay</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Thêm khay gỗ mới</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* =================================================================== */}
      {/* ADMIN ONLY: CREATE NEW WOODEN COLLECTION TRAY PANEL                 */}
      {/* =================================================================== */}
      {isCreatorMode && isCreatingTray && (
        <form
          onSubmit={handleCreateTraySubmit}
          className="rounded-[26px] bg-[#FFFDF9] border-2 border-[#E57C29] p-5 sm:p-7 shadow-lg space-y-5"
        >
          <div className="flex items-center justify-between gap-3 border-b border-[#E5D3B3] pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#FFF3E0] border border-[#FDBA74] flex items-center justify-center text-[#E57C29]">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#432314]">
                  Tạo Khay Gỗ Mới (Hiển thị toàn Server)
                </h2>
                <p className="text-xs text-[#846C5B]">
                  Đặt tên collection, chọn màu khay gỗ và gắp những viên takoyaki bạn muốn bỏ vào khay
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsCreatingTray(false)}
              className="p-1.5 rounded-lg text-[#846C5B] hover:text-[#432314] hover:bg-[#F5EBD9] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#432314] mb-1.5">
                1. Tên khay / Tên bộ sưu tập *
              </label>
              <input
                type="text"
                required
                maxLength={160}
                value={newTrayName}
                onChange={(e) => setNewTrayName(e.target.value)}
                placeholder="Ví dụ: F4 Aobane, Bộ Sưu Tập Học Đường, Vũ Trụ Cổ Trang..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF5EB] border border-[#D4A373] text-sm text-[#432314] placeholder-[#A68F80] focus:outline-none focus:ring-2 focus:ring-[#E57C29]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#432314] mb-1.5">
                2. Mô tả ngắn về khay (không bắt buộc)
              </label>
              <input
                type="text"
                maxLength={500}
                value={newTrayDesc}
                onChange={(e) => setNewTrayDesc(e.target.value)}
                placeholder="Ví dụ: F4 Thanh Xuân Vườn Trường..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF5EB] border border-[#D4A373] text-sm text-[#432314] placeholder-[#A68F80] focus:outline-none focus:ring-2 focus:ring-[#E57C29]"
              />
            </div>
          </div>

          {/* Step 3: Pick Tray Color / Material */}
          <div>
            <label className="block text-xs font-bold text-[#432314] mb-2">
              3. Chọn màu khay gỗ:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {THEME_LIST.map((theme) => {
                const isSelected = newTrayTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setNewTrayTheme(theme.id)}
                    className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#FFF3E0] border-[#E57C29] ring-2 ring-[#E57C29]/40 font-bold'
                        : 'bg-[#FAF5EB]/70 hover:bg-[#F5EBD9] border-[#E5D3B3]'
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full shrink-0 border-2 shadow-inner"
                      style={{
                        background: theme.outerBg,
                        borderColor: theme.outerBorder,
                      }}
                    />
                    <span className="text-xs text-[#432314] truncate">{theme.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 4: Optional immediate character selection */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <label className="text-xs font-bold text-[#432314]">
                4. Chọn nhanh viên takoyaki bỏ vào khay ({newTrayCharIds.length} viên đã chọn):
              </label>
              {newTrayCharIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setNewTrayCharIds([])}
                  className="text-xs text-[#C84B31] hover:underline font-semibold cursor-pointer"
                >
                  Bỏ chọn tất cả
                </button>
              )}
            </div>

            {characters.length === 0 ? (
              <p className="text-xs text-[#846C5B] italic">
                Chưa có viên takoyaki nào trên quầy. Bạn vẫn có thể tạo khay trước rồi thêm bánh sau nha!
              </p>
            ) : (
              <div className="max-h-56 overflow-y-auto p-3 rounded-2xl bg-[#FAF5EB] border border-[#E5D3B3] grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {characters.map((char) => {
                  const selected = newTrayCharIds.includes(char.id);
                  return (
                    <button
                      key={char.id}
                      type="button"
                      onClick={() => {
                        setNewTrayCharIds((prev) =>
                          prev.includes(char.id)
                            ? prev.filter((id) => id !== char.id)
                            : [...prev, char.id]
                        );
                      }}
                      className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#E57C29] text-white border-[#C84B31] shadow-2xs'
                          : 'bg-[#FFFDF9] hover:bg-[#F5EBD9] text-[#432314] border-[#E5D3B3]'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-[#302119] shrink-0 border border-black/15">
                        {char.artwork ? (
                          <img
                            src={char.artwork}
                            alt={char.name}
                            referrerPolicy="no-referrer"
                            style={{ objectPosition: char.imagePosition || 'center' }}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs font-bold text-white">
                            {char.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold truncate">{char.name}</p>
                        <p
                          className={`text-[10px] truncate ${
                            selected
                              ? 'text-[#FFF3E0]'
                              : char.is_spicy
                              ? 'text-[#C84B31] font-semibold'
                              : 'text-[#846C5B]'
                          }`}
                        >
                          {char.is_spicy ? '🌶 Vị cay tê' : 'Vị truyền thống'}
                        </p>
                      </div>
                      {selected && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#E5D3B3]">
            <button
              type="button"
              onClick={() => setIsCreatingTray(false)}
              className="px-4 py-2.5 rounded-xl bg-[#F5EBD9] hover:bg-[#EADBC2] text-[#432314] text-xs sm:text-sm font-semibold cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSavingNewTray || !newTrayName.trim()}
              className="px-6 py-2.5 rounded-xl bg-[#E57C29] hover:bg-[#D46B1A] disabled:opacity-50 text-white text-xs sm:text-sm font-bold shadow-sm cursor-pointer inline-flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{isSavingNewTray ? 'Đang tạo khay...' : 'Tạo khay trưng bày ngay'}</span>
            </button>
          </div>
        </form>
      )}

      {/* =================================================================== */}
      {/* COLLECTION FILTER BAR (WHEN MULTIPLE TRAYS EXIST)                   */}
      {/* =================================================================== */}
      {sortedTrays.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSelectedTrayFilter('all')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              selectedTrayFilter === 'all'
                ? 'bg-[#432314] text-[#FFFDF9] border-[#432314] shadow-2xs'
                : 'bg-[#FFFDF9] hover:bg-[#F5EBD9] text-[#6E503B] border-[#E5D3B3]'
            }`}
          >
            Tất cả khay ({sortedTrays.length})
          </button>
          {sortedTrays.map((tray) => {
            const theme = SPECIAL_TRAY_THEMES[tray.colorTheme] || SPECIAL_TRAY_THEMES.hinoki;
            const isSelected = selectedTrayFilter === tray.id;
            const validCount = tray.characterIds.filter((id) => charById.has(id)).length;
            return (
              <button
                key={tray.id}
                type="button"
                onClick={() => setSelectedTrayFilter(tray.id)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer border inline-flex items-center gap-2 ${
                  isSelected
                    ? 'bg-[#E57C29] text-white border-[#C84B31] shadow-2xs'
                    : 'bg-[#FFFDF9] hover:bg-[#F5EBD9] text-[#432314] border-[#E5D3B3]'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0 border border-black/25"
                  style={{ background: theme.outerBg }}
                />
                <span>{tray.name}</span>
                <span
                  className={`text-[11px] ${
                    isSelected ? 'text-[#FFF3E0]' : 'text-[#846C5B]'
                  }`}
                >
                  ({validCount})
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* =================================================================== */}
      {/* EMPTY STATE WHEN NO SPECIAL TRAYS HAVE BEEN CREATED YET             */}
      {/* =================================================================== */}
      {sortedTrays.length === 0 ? (
        <div className="rounded-[32px] bg-[#FFFDF9] border-2 border-dashed border-[#D4A373] p-10 sm:p-14 text-center max-w-2xl mx-auto my-6 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#F5EBD9] border border-[#D4A373] flex items-center justify-center text-[#E57C29] mx-auto">
            <Layers className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#432314]">
              Quầy Khay Gỗ Đặc Biệt đang chờ mẻ bánh đầu tiên
            </h2>
            <p className="text-xs sm:text-sm text-[#846C5B] leading-relaxed">
              {isCreatorMode
                ? 'Bạn đang là chủ tiệm Cáo Bel! Hãy bấm nút "+ Thêm khay gỗ mới" bên dưới để tạo các khay gỗ trưng bày takoyaki theo bộ sưu tập, đổi tên khay và đổi màu khay cho toàn server cùng ngắm nhé.'
                : 'Chủ tiệm Cáo Bel đang chuẩn bị sắp xếp các bộ sưu tập takoyaki đặc biệt lên khay gỗ. Bạn ghé lại sau một xíu nha!'}
            </p>
          </div>
          {isCreatorMode && !isCreatingTray && (
            <button
              type="button"
              onClick={() => setIsCreatingTray(true)}
              className="px-6 py-3 rounded-xl bg-[#E57C29] hover:bg-[#D46B1A] text-white text-sm font-bold shadow-sm transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Tạo khay gỗ trưng bày đầu tiên</span>
            </button>
          )}
        </div>
      ) : (
        /* =================================================================== */
        /* LIST OF WOODEN TRAYS (EXACT FRESH TAB WOODEN TRAY STRUCTURE)        */
        /* =================================================================== */
        <div className="space-y-10">
          {visibleTrays.map((tray) => {
            const globalIndex = sortedTrays.findIndex((t) => t.id === tray.id);
            const theme =
              SPECIAL_TRAY_THEMES[
                editingTrayId === tray.id ? editTrayTheme : tray.colorTheme
              ] || SPECIAL_TRAY_THEMES.hinoki;
            const trayCharacters = tray.characterIds
              .map((id) => charById.get(id))
              .filter((c): c is TakoyakiCharacter => Boolean(c));

            const isEditingThis = editingTrayId === tray.id;
            const isLidOpen = Boolean(openLidByTrayId[tray.id]);
            const gridColsClass =
              trayCharacters.length === 3
                ? 'grid-cols-2 sm:grid-cols-3'
                : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4';

            return (
              <div
                key={tray.id}
                className="relative rounded-[28px] sm:rounded-[32px] p-3.5 sm:p-5 md:p-6 border transition-all duration-300"
                style={{
                  background: theme.outerBg,
                  borderColor: theme.outerBorder,
                  boxShadow: theme.outerShadow,
                }}
              >
                {/* Left & Right Carved Wooden Tray Side Handles (Giống hệt khay bên Fresh) */}
                <div
                  className="pointer-events-none absolute left-1.5 top-1/2 -translate-y-1/2 w-2 h-24 rounded-full"
                  style={{
                    background: theme.handleBg,
                    boxShadow:
                      'inset 0 2px 4px rgba(0,0,0,0.48), 1px 0 0 rgba(255,248,235,0.45)',
                  }}
                />
                <div
                  className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 w-2 h-24 rounded-full"
                  style={{
                    background: theme.handleBg,
                    boxShadow:
                      'inset 0 2px 4px rgba(0,0,0,0.48), -1px 0 0 rgba(255,248,235,0.45)',
                  }}
                />

                {/* ========================================================= */}
                {/* TRAY HEADER (COLLECTION TITLE, SUBTITLE & ADMIN CONTROLS) */}
                {/* ========================================================= */}
                <div className="px-1.5 sm:px-2 pb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  {isEditingThis ? (
                    <div className="flex-1 bg-[#FFFDF9] p-4 rounded-2xl border-2 border-[#E57C29] shadow-md space-y-3.5 text-[#432314]">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-[#6E503B] mb-1">
                            Tên khay bộ sưu tập
                          </label>
                          <input
                            type="text"
                            value={editTrayName}
                            onChange={(e) => setEditTrayName(e.target.value)}
                            maxLength={160}
                            className="w-full px-3 py-2 rounded-xl bg-[#FAF5EB] border border-[#D4A373] text-sm font-bold text-[#432314] focus:outline-none focus:ring-2 focus:ring-[#E57C29]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#6E503B] mb-1">
                            Mô tả ngắn (tùy chọn)
                          </label>
                          <input
                            type="text"
                            value={editTrayDesc}
                            onChange={(e) => setEditTrayDesc(e.target.value)}
                            maxLength={500}
                            placeholder="Mô tả chủ đề khay bánh..."
                            className="w-full px-3 py-2 rounded-xl bg-[#FAF5EB] border border-[#D4A373] text-xs sm:text-sm text-[#432314] focus:outline-none focus:ring-2 focus:ring-[#E57C29]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-[#6E503B] mb-1.5">
                          Đổi màu khay gỗ:
                        </label>
                        <div className="flex flex-wrap items-center gap-2">
                          {THEME_LIST.map((tOpt) => (
                            <button
                              key={tOpt.id}
                              type="button"
                              onClick={() => setEditTrayTheme(tOpt.id)}
                              className={`px-2.5 py-1.5 rounded-xl border text-xs flex items-center gap-1.5 cursor-pointer transition-all ${
                                editTrayTheme === tOpt.id
                                  ? 'bg-[#FFF3E0] border-[#E57C29] ring-2 ring-[#E57C29]/40 font-bold text-[#432314]'
                                  : 'bg-[#FAF5EB] hover:bg-[#F5EBD9] border-[#E5D3B3] text-[#6E503B]'
                              }`}
                            >
                              <span
                                className="w-4 h-4 rounded-full border border-black/25"
                                style={{ background: tOpt.outerBg }}
                              />
                              <span>{tOpt.label}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setEditingTrayId(null)}
                          className="px-3.5 py-1.5 rounded-xl bg-[#F5EBD9] hover:bg-[#EADBC2] text-xs font-semibold text-[#432314] cursor-pointer"
                        >
                          Hủy
                        </button>
                        <button
                          type="button"
                          disabled={isSavingEdit || !editTrayName.trim()}
                          onClick={() => handleSaveTrayEdit(tray)}
                          className="px-4 py-1.5 rounded-xl bg-[#E57C29] hover:bg-[#D46B1A] text-white text-xs font-bold shadow-xs cursor-pointer inline-flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{isSavingEdit ? 'Đang lưu...' : 'Lưu thay đổi'}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h2
                          className="font-display text-xl sm:text-2xl md:text-[26px] font-bold tracking-tight"
                          style={{
                            color: theme.titleColor,
                            textShadow: '0 1px 0 rgba(255, 255, 255, 0.55)',
                          }}
                        >
                          {tray.name}
                        </h2>
                        <span
                          className="px-2.5 py-0.5 rounded-full text-xs font-bold border shadow-2xs"
                          style={{
                            backgroundColor: theme.badgeBg,
                            color: theme.badgeText,
                            borderColor: theme.badgeBorder,
                          }}
                        >
                          {trayCharacters.length} viên
                        </span>
                      </div>
                      {tray.description && (
                        <p
                          className="text-xs sm:text-sm font-medium max-w-2xl leading-relaxed"
                          style={{ color: theme.subtitleColor }}
                        >
                          {tray.description}
                        </p>
                      )}
                    </div>
                  )}

                  {/* RIGHT CONTROLS: SLIDING LID TOGGLE + ADMIN CONTROLS */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {/* Slide Lid Open / Close Toggle Button (For All Guests & Admin) */}
                    <button
                      type="button"
                      onClick={() => {
                        const nextOpen = !isLidOpen;
                        if (nextOpen) playTakoyakiSizzle();
                        setOpenLidByTrayId((prev) => ({
                          ...prev,
                          [tray.id]: nextOpen,
                        }));
                      }}
                      className={`px-3.5 py-2 rounded-full text-xs font-bold border shadow-xs transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                        isLidOpen
                          ? 'bg-[#432314] text-[#FFFDF9] border-[#2A150B]'
                          : 'bg-[#FFFDF9]/90 hover:bg-[#FFFDF9] text-[#432314] border-white'
                      }`}
                    >
                      {isLidOpen ? (
                        <>
                          <ChevronLeft className="w-3.5 h-3.5 text-[#FDBA74]" />
                          <span>Đậy nắp kính lại</span>
                        </>
                      ) : (
                        <>
                          <span>Kéo mở nắp kính</span>
                          <ChevronRight className="w-3.5 h-3.5 text-[#E57C29]" />
                        </>
                      )}
                    </button>

                    {isCreatorMode && (
                      <>
                        {/* Quick Wood Color Swatch Bar */}
                        <div
                          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#FFFDF9]/65 backdrop-blur-xs border border-white/75 shadow-2xs"
                          title="Đổi nhanh màu khay gỗ pastel"
                        >
                          <Palette className="w-3.5 h-3.5 text-[#5C3A21] mr-0.5" />
                          {THEME_LIST.map((tOpt) => {
                            const active = tray.colorTheme === tOpt.id;
                            return (
                              <button
                                key={tOpt.id}
                                type="button"
                                onClick={() => handleQuickColorChange(tray, tOpt.id)}
                                title={`Màu khay: ${tOpt.label}`}
                                className={`w-5 h-5 rounded-full transition-transform cursor-pointer border ${
                                  active
                                    ? 'scale-125 ring-2 ring-[#432314] border-white shadow-sm'
                                    : 'border-black/20 opacity-90 hover:opacity-100 hover:scale-110'
                                }`}
                                style={{ background: tOpt.outerBg }}
                              />
                            );
                          })}
                        </div>

                        {/* Add / Remove Takoyaki Balls in Tray */}
                        <button
                          type="button"
                          onClick={() => {
                            setPickerTrayId(tray.id);
                            setPickerSearch('');
                            setPickerFlavorFilter('all');
                          }}
                          className="px-3.5 py-2 rounded-full bg-[#FFFDF9] hover:bg-[#FFF3E0] text-[#432314] border border-[#D4A373] text-xs font-bold shadow-xs transition-colors cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <Plus className="w-3.5 h-3.5 text-[#E57C29] stroke-[2.5]" />
                          <span>Bỏ bánh vào khay</span>
                        </button>

                        {/* Edit Tray Name & Description */}
                        {!isEditingThis && (
                          <button
                            type="button"
                            onClick={() => startEditingTray(tray)}
                            className="px-3 py-2 rounded-full bg-[#FFFDF9]/95 hover:bg-[#FFFDF9] text-[#432314] border border-[#D4A373] text-xs font-semibold shadow-xs transition-colors cursor-pointer inline-flex items-center gap-1"
                            title="Đổi tên khay & mô tả"
                          >
                            <Pencil className="w-3.5 h-3.5 text-[#E57C29]" />
                            <span>Đổi tên</span>
                          </button>
                        )}

                        {/* Move Tray Up / Down */}
                        {sortedTrays.length > 1 && (
                          <div className="inline-flex items-center rounded-full bg-[#FFFDF9]/95 border border-[#D4A373] overflow-hidden">
                            <button
                              type="button"
                              disabled={globalIndex <= 0}
                              onClick={() => handleMoveTrayOrder(globalIndex, -1)}
                              title="Đưa khay lên trên"
                              className="p-2 text-[#432314] hover:bg-[#F5EBD9] disabled:opacity-30 cursor-pointer"
                            >
                              <ChevronUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={globalIndex >= sortedTrays.length - 1}
                              onClick={() => handleMoveTrayOrder(globalIndex, 1)}
                              title="Đưa khay xuống dưới"
                              className="p-2 text-[#432314] hover:bg-[#F5EBD9] disabled:opacity-30 cursor-pointer border-l border-[#E5D3B3]"
                            >
                              <ChevronDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}

                        {/* Delete Tray */}
                        {confirmDeleteTrayId === tray.id ? (
                          <div className="inline-flex items-center gap-1 bg-[#FDECE8] border border-[#FCA5A5] px-2.5 py-1 rounded-full">
                            <span className="text-[11px] font-bold text-[#991B1B]">
                              Xóa khay?
                            </span>
                            <button
                              type="button"
                              onClick={async () => {
                                await onDeleteTray(tray.id);
                                setConfirmDeleteTrayId(null);
                              }}
                              className="px-2 py-0.5 rounded-full bg-[#C84B31] text-white text-[11px] font-bold cursor-pointer"
                            >
                              Xóa
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteTrayId(null)}
                              className="px-1.5 py-0.5 rounded-full text-[#432314] text-[11px] font-semibold cursor-pointer"
                            >
                              Hủy
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteTrayId(tray.id)}
                            title="Xóa khay gỗ này"
                            className="p-2 rounded-full bg-[#FFFDF9]/95 hover:bg-[#FDECE8] text-[#C84B31] border border-[#D4A373] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* ========================================================= */}
                {/* WOODEN PARTITION GRID + SLIDING TRANSPARENT GLASS LID     */}
                {/* ========================================================= */}
                <div className="relative rounded-[20px] sm:rounded-[22px] overflow-hidden">
                  {/* Top & Bottom Wooden Groove Tracks for the Sliding Glass Lid */}
                  <div
                    className="pointer-events-none absolute inset-x-2 top-0.5 h-1 rounded-full z-20 opacity-45"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(255,255,255,0.35) 100%)',
                    }}
                  />
                  <div
                    className="pointer-events-none absolute inset-x-2 bottom-0.5 h-1 rounded-full z-20 opacity-45"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(255,255,255,0.35) 100%)',
                    }}
                  />

                  {/* Interactive Transparent Sliding Glass/Acrylic Lid */}
                  <SlidingGlassLid
                    trayId={tray.id}
                    trayName={tray.name}
                    isOpen={isLidOpen}
                    theme={theme}
                    onToggle={(nextOpen) =>
                      setOpenLidByTrayId((prev) => ({
                        ...prev,
                        [tray.id]: nextOpen,
                      }))
                    }
                  />

                  <div
                    className={`rounded-[20px] sm:rounded-[22px] p-3 sm:p-4 grid ${gridColsClass} gap-3 sm:gap-4 border`}
                    style={{
                      background: theme.partitionBg,
                      borderColor: theme.partitionBorder,
                      boxShadow: theme.partitionShadow,
                    }}
                  >
                    {trayCharacters.length === 0 ? (
                      Array.from({ length: 4 }).map((_, emptyIdx) => (
                        <div
                          key={`${tray.id}-empty-${emptyIdx}`}
                          className="relative aspect-square rounded-[16px] sm:rounded-[18px] p-4 flex flex-col items-center justify-center text-center border"
                          style={{
                            backgroundColor: theme.compartmentColor,
                            backgroundImage: `repeating-linear-gradient(90deg, transparent, transparent 68px, ${theme.compartmentPlankLine} 68px, ${theme.compartmentPlankLine} 70px), ${theme.compartmentGradientOverlay}`,
                            borderColor: theme.compartmentBorder,
                            boxShadow: theme.compartmentShadow,
                          }}
                        >
                          {isCreatorMode && emptyIdx === 0 ? (
                            <button
                              type="button"
                              onClick={() => {
                                setPickerTrayId(tray.id);
                                setPickerSearch('');
                                setPickerFlavorFilter('all');
                              }}
                              className="flex flex-col items-center gap-2 px-4 py-3 rounded-2xl bg-[#FFFDF9]/90 hover:bg-[#FFFDF9] text-[#432314] border border-dashed border-[#D4A373] shadow-xs transition-transform hover:scale-105 cursor-pointer"
                            >
                              <Plus className="w-6 h-6 text-[#E57C29]" />
                              <span className="text-xs font-bold">Bỏ bánh vào khay</span>
                            </button>
                          ) : (
                            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 border-dashed border-black/15 opacity-50" />
                          )}
                        </div>
                      ))
                    ) : (
                      trayCharacters.map((char, index) => {
                        const isFav = favorites.includes(char.id);
                        const ballKey = `${tray.id}:${char.id}`;
                        const isRevealed = isAllFlipped || revealedKey === ballKey;

                        return (
                          <div
                            key={ballKey}
                            onPointerDown={(e) => {
                              lastPointerTypeRef.current = e.pointerType;
                            }}
                            onMouseEnter={playTakoyakiSizzle}
                            onClick={() => handleBallClick(tray.id, char)}
                            className="group relative aspect-square rounded-[16px] sm:rounded-[18px] p-3.5 sm:p-5 flex flex-col items-center justify-center gap-3 text-center cursor-pointer transition-all duration-200 border hover:border-[#E57C29] active:scale-95"
                            style={{
                              backgroundColor: theme.compartmentColor,
                              backgroundImage: `repeating-linear-gradient(90deg, transparent, transparent 68px, ${theme.compartmentPlankLine} 68px, ${theme.compartmentPlankLine} 70px), ${theme.compartmentGradientOverlay}`,
                              borderColor: theme.compartmentBorder,
                              boxShadow: theme.compartmentShadow,
                            }}
                          >
                            {/* Admin Reorder & Remove Quick Buttons on Hover */}
                            {isCreatorMode && (
                              <>
                                {index > 0 && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleMoveCharacterInTray(tray, char.id, -1);
                                    }}
                                    title="Dời sang trái"
                                    className="opacity-0 group-hover:opacity-100 transition-opacity absolute left-2 top-1/2 -translate-y-1/2 z-40 w-7 h-7 rounded-full bg-[#FFFDF9] hover:bg-[#E57C29] text-[#432314] hover:text-white border border-[#D4A373] shadow-md flex items-center justify-center cursor-pointer"
                                  >
                                    <ChevronLeft className="w-4 h-4" />
                                  </button>
                                )}
                                {index < trayCharacters.length - 1 && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleMoveCharacterInTray(tray, char.id, 1);
                                    }}
                                    title="Dời sang phải"
                                    className="opacity-0 group-hover:opacity-100 transition-opacity absolute right-2 top-1/2 -translate-y-1/2 z-40 w-7 h-7 rounded-full bg-[#FFFDF9] hover:bg-[#E57C29] text-[#432314] hover:text-white border border-[#D4A373] shadow-md flex items-center justify-center cursor-pointer"
                                  >
                                    <ChevronRight className="w-4 h-4" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleCharacterInTray(tray, char.id);
                                  }}
                                  title="Gỡ viên bánh này khỏi khay"
                                  className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-2 left-2 z-40 w-6 h-6 rounded-full bg-[#FFFDF9] hover:bg-[#C84B31] text-[#C84B31] hover:text-white border border-[#FCA5A5] shadow-md flex items-center justify-center cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}

                            {/* Center Takoyaki Ball inside Square Wooden Compartment */}
                            <div className="relative w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 shrink-0">
                              <div
                                className={`relative w-full h-full rounded-full overflow-hidden bg-[#302119] transition-transform duration-300 group-hover:scale-105 ${
                                  isRevealed ? 'scale-105' : ''
                                }`}
                                style={{
                                  boxShadow: '0 8px 18px rgba(45, 25, 10, 0.36)',
                                }}
                              >
                                {char.artwork ? (
                                  <img
                                    src={
                                      char.artwork.startsWith('data:')
                                        ? char.artwork
                                        : char.artwork +
                                          (char.artwork.includes('?') ? '&' : '?') +
                                          't=' +
                                          (char.updatedAt
                                            ? new Date(char.updatedAt).getTime()
                                            : Date.now())
                                    }
                                    alt={char.name}
                                    referrerPolicy="no-referrer"
                                    style={{
                                      objectPosition: char.imagePosition || 'center',
                                    }}
                                    className={`w-full h-full object-cover object-${
                                      char.imagePosition || 'center'
                                    } scale-95 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300 ${
                                      isRevealed ? 'opacity-100 scale-105' : 'opacity-0'
                                    }`}
                                  />
                                ) : (
                                  <div
                                    className={`w-full h-full flex items-center justify-center font-display text-xl font-bold text-[#FFFDF9] group-hover:opacity-100 transition-opacity duration-300 ${
                                      isRevealed ? 'opacity-100' : 'opacity-0'
                                    }`}
                                  >
                                    {char.name.charAt(0)}
                                  </div>
                                )}

                                <TakoyakiBallCover
                                  isSpicy={Boolean(char.is_spicy)}
                                  seed={index + 7 + globalIndex * 13}
                                  isRevealed={isRevealed}
                                />
                              </div>

                              {/* Spicy 18+ Indicator */}
                              {char.is_spicy && (
                                <span className="pointer-events-none absolute -top-1 -left-1 z-30 px-1.5 py-0.5 rounded-full bg-[#991B1B] text-[#FFFDF9] text-[9px] font-bold tracking-wide shadow-sm border border-[#FCA5A5]/40">
                                  18+
                                </span>
                              )}

                              {/* Favorited in My Box Heart Badge */}
                              {isFav && (
                                <span className="pointer-events-none absolute -top-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#FFFDF9] text-[#C84B31] flex items-center justify-center shadow-sm z-30">
                                  <Heart className="w-3.5 h-3.5 fill-current" />
                                </span>
                              )}
                            </div>

                            {/* Character Name Pill right below Takoyaki Ball */}
                            <span
                              className="px-3.5 py-1 rounded-full text-xs sm:text-[13px] font-display font-bold truncate max-w-[92%] shadow-xs transition-transform group-hover:scale-105"
                              style={{
                                backgroundColor: theme.pillBg,
                                color: theme.pillText,
                                border: `1px solid ${theme.pillBorder}`,
                              }}
                            >
                              {char.name}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* =================================================================== */}
      {/* ADMIN MODAL: ADD / REMOVE TAKOYAKI BALLS FOR A SPECIFIC TRAY        */}
      {/* =================================================================== */}
      {isCreatorMode && pickerTray && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3D251E]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl bg-[#FAF5EB] border-2 border-[#D4A373] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 bg-[#F5EBD9] border-b border-[#E5D3B3] flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#432314]">
                  Bỏ bánh Takoyaki vào khay: &ldquo;{pickerTray.name}&rdquo;
                </h3>
                <p className="text-xs text-[#846C5B] mt-0.5">
                  Chạm vào viên bánh để bỏ vào hoặc lấy ra khỏi khay gỗ này (Hiện có{' '}
                  <strong className="text-[#C84B31]">
                    {pickerTray.characterIds.filter((id) => charById.has(id)).length} viên
                  </strong>
                  )
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickerTrayId(null)}
                className="p-1.5 rounded-xl text-[#846C5B] hover:text-[#432314] hover:bg-[#EADBC2] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search & Flavor Filter */}
            <div className="p-3.5 sm:px-5 bg-[#FFFDF9] border-b border-[#E5D3B3] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FAF5EB] border border-[#D4A373] flex-1">
                <Search className="w-4 h-4 text-[#E57C29] shrink-0" />
                <input
                  type="text"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="Tìm tên viên takoyaki hoặc tag..."
                  className="w-full bg-transparent text-xs sm:text-sm text-[#432314] placeholder-[#846C5B] focus:outline-none"
                />
                {pickerSearch && (
                  <button
                    type="button"
                    onClick={() => setPickerSearch('')}
                    className="text-[#846C5B] hover:text-[#432314] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1 bg-[#F5EBD9] p-1 rounded-xl border border-[#E5D3B3] shrink-0">
                <button
                  type="button"
                  onClick={() => setPickerFlavorFilter('all')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    pickerFlavorFilter === 'all'
                      ? 'bg-[#432314] text-white'
                      : 'text-[#7A5C4F] hover:text-[#432314]'
                  }`}
                >
                  Tất cả
                </button>
                <button
                  type="button"
                  onClick={() => setPickerFlavorFilter('original')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                    pickerFlavorFilter === 'original'
                      ? 'bg-[#E57C29] text-white'
                      : 'text-[#7A5C4F] hover:text-[#432314]'
                  }`}
                >
                  Truyền thống
                </button>
                <button
                  type="button"
                  onClick={() => setPickerFlavorFilter('spicy')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1 ${
                    pickerFlavorFilter === 'spicy'
                      ? 'bg-[#C84B31] text-white'
                      : 'text-[#C84B31] hover:bg-[#FDECE8]'
                  }`}
                >
                  <Flame className="w-3 h-3 fill-current" />
                  <span>Cay tê</span>
                </button>
              </div>
            </div>

            {/* Character Grid */}
            <div className="p-4 sm:p-5 overflow-y-auto flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {filteredPickerCharacters.length === 0 ? (
                <div className="col-span-full py-10 text-center text-xs sm:text-sm text-[#846C5B]">
                  Không tìm thấy viên takoyaki nào khớp với từ khóa.
                </div>
              ) : (
                filteredPickerCharacters.map((char) => {
                  const isInTray = pickerTray.characterIds.includes(char.id);
                  return (
                    <button
                      key={char.id}
                      type="button"
                      onClick={() => handleToggleCharacterInTray(pickerTray, char.id)}
                      className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                        isInTray
                          ? 'bg-[#FFF3E0] border-[#E57C29] ring-2 ring-[#E57C29]/35 shadow-xs'
                          : 'bg-[#FFFDF9] hover:bg-[#F5EBD9] border-[#E5D3B3]'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-full overflow-hidden bg-[#302119] border border-[#D4A373] shrink-0">
                        {char.artwork ? (
                          <img
                            src={char.artwork}
                            alt={char.name}
                            referrerPolicy="no-referrer"
                            style={{ objectPosition: char.imagePosition || 'center' }}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-display text-sm font-bold text-white">
                            {char.name.charAt(0)}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-[10px] font-bold ${
                              char.is_spicy ? 'text-[#C84B31]' : 'text-[#8C6239]'
                            }`}
                          >
                            {char.is_spicy ? '🌶 Vị cay tê' : 'Vị truyền thống'}
                          </span>
                          <span className="text-[10px] text-[#A68F80]">·</span>
                          <span className="text-[10px] text-[#846C5B] truncate">
                            {char.genre}
                          </span>
                        </div>
                        <p className="font-display text-sm font-bold text-[#432314] truncate">
                          {char.name}
                        </p>
                        <p className="text-xs text-[#846C5B] truncate">
                          {char.shortDescription}
                        </p>
                      </div>

                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border ${
                          isInTray
                            ? 'bg-[#E57C29] text-white border-[#C84B31]'
                            : 'bg-[#FAF5EB] text-[#846C5B] border-[#D4A373]'
                        }`}
                      >
                        {isInTray ? (
                          <Check className="w-4 h-4 stroke-[2.5]" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-[#F5EBD9] border-t border-[#E5D3B3] flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#6E503B]">
                Đã bỏ vào khay:{' '}
                <strong className="text-[#432314]">
                  {pickerTray.characterIds.filter((id) => charById.has(id)).length} viên
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setPickerTrayId(null)}
                className="px-5 py-2 rounded-xl bg-[#432314] hover:bg-[#5A321E] text-[#FFFDF9] text-xs sm:text-sm font-bold cursor-pointer shadow-xs"
              >
                Hoàn tất
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
