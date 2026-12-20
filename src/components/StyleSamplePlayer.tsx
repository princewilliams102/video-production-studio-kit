import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Sparkles, X } from 'lucide-react';
import type { CaptionPresetId } from '../types/ugc';

export interface SamplePreviewSpec {
  kind: 'visual-style' | 'video-format' | 'caption-preset' | 'editing-pattern' | 'editing-style';
  id: string;
  title: string;
  subtitle?: string;
  category?: string;
  aspect?: '9:16' | '16:9';
  visualStyleId?: string;
  captionPresetId?: CaptionPresetId;
  editingPattern?: 'LONG_TO_SHORTS' | 'FULL_YOUTUBE_EDIT';
  primaryHex?: string;
  accentHex?: string;
  fontFamily?: string;
  beats?: string[];
  beatStarts?: number[];
  videoUrl?: string;
  posterUrl?: string;
}

interface StyleSamplePlayerProps {
  spec: SamplePreviewSpec | null;
  onClose: () => void;
}

const SAMPLE_WORDS = [
  'Nobody',
  'told',
  'me',
  'this',
  'one',
  'habit',
  'changes',
  'everything',
  'in',
  'seven',
  'days.',
];

const DURATION_SEC = 8;

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawPersonSilhouette(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  t: number,
  style: 'photoreal' | 'pixar' | 'stick' | 'whiteboard'
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (style === 'stick' || style === 'whiteboard') {
    const stroke = style === 'whiteboard' ? '#18181B' : '#0F172A';
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Head
    ctx.beginPath();
    ctx.arc(0, -48 + Math.sin(t * 4) * 2, 18, 0, Math.PI * 2);
    ctx.stroke();

    // Eyes
    ctx.fillStyle = stroke;
    ctx.beginPath();
    ctx.arc(-6, -50 + Math.sin(t * 4) * 2, 2.2, 0, Math.PI * 2);
    ctx.arc(6, -50 + Math.sin(t * 4) * 2, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(0, 22);
    ctx.stroke();

    // Animated waving/explaining arm
    const armWave = Math.sin(t * 5) * 14;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(-28, 2);
    ctx.moveTo(0, -16);
    ctx.lineTo(30, -18 + armWave);
    ctx.stroke();

    // Legs
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.lineTo(-18, 62);
    ctx.moveTo(0, 22);
    ctx.lineTo(18, 62);
    ctx.stroke();

    ctx.restore();
    return;
  }

  if (style === 'pixar') {
    // Stylized 3D CG character with rim light and expressive eyes
    const bob = Math.sin(t * 3.5) * 4;
    const grad = ctx.createRadialGradient(-10, -45 + bob, 6, 0, -35 + bob, 48);
    grad.addColorStop(0, '#FDBA74');
    grad.addColorStop(0.65, '#C27848');
    grad.addColorStop(1, '#582F1B');

    // Shoulders
    ctx.fillStyle = '#3B82F6';
    drawRoundedRect(ctx, -46, -2 + bob * 0.5, 92, 68, 28);
    ctx.fill();

    // Head
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -40 + bob, 32, 0, Math.PI * 2);
    ctx.fill();

    // Rim highlight
    ctx.strokeStyle = 'rgba(223, 255, 0, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -40 + bob, 32, -Math.PI * 0.85, -Math.PI * 0.15);
    ctx.stroke();

    // Expressive eyes
    const blink = Math.sin(t * 2.1) > 0.96 ? 0.15 : 1;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(-11, -42 + bob, 6.5, 7.5 * blink, 0, 0, Math.PI * 2);
    ctx.ellipse(11, -42 + bob, 6.5, 7.5 * blink, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(-10, -42 + bob, 3.2 * blink, 0, Math.PI * 2);
    ctx.arc(12, -42 + bob, 3.2 * blink, 0, Math.PI * 2);
    ctx.fill();

    // Smile
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -29 + bob, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    ctx.restore();
    return;
  }

  // Photoreal UGC silhouette
  const nod = Math.sin(t * 2.8) * 2.5;
  ctx.fillStyle = '#1E293B';
  drawRoundedRect(ctx, -48, 0, 96, 76, 30);
  ctx.fill();

  const skin = ctx.createRadialGradient(-8, -44 + nod, 4, 0, -38 + nod, 34);
  skin.addColorStop(0, '#9A6B4C');
  skin.addColorStop(1, '#5C3A24');
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, -38 + nod, 28, 0, Math.PI * 2);
  ctx.fill();

  // Hair cap
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(0, -44 + nod, 29, Math.PI, Math.PI * 2);
  ctx.fill();

  // Subtle mouth motion
  const talk = Math.abs(Math.sin(t * 10)) * 3.5;
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.ellipse(0, -24 + nod, 6, 1.5 + talk, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function useSampleCanvas(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  spec: SamplePreviewSpec | null,
  elapsed: number
) {
  useEffect(() => {
    if (!spec) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const t = elapsed;
    const accent = spec.accentHex || '#DFFF00';
    const primary = spec.primaryHex || '#F4F3ED';
    const styleId = spec.visualStyleId || 'photoreal-ugc';

    ctx.clearRect(0, 0, W, H);

    // 1. Background by style / pattern
    if (styleId === 'stick-2d-explainer') {
      ctx.fillStyle = '#F3F2EC';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(15,23,42,0.06)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }
    } else if (styleId === 'whiteboard') {
      ctx.fillStyle = '#FAFAFA';
      ctx.fillRect(0, 0, W, H);
    } else if (styleId === 'pixar-3d') {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, '#1E1B4B');
      bg.addColorStop(0.55, '#312E81');
      bg.addColorStop(1, '#0F172A');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
    } else {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#171C19');
      bg.addColorStop(1, '#090B0A');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Style-specific visual composition
    const swayX = styleId === 'photoreal-ugc' || styleId === 'yapper-selfie' ? Math.sin(t * 2.4) * 5 : 0;
    const swayY = styleId === 'photoreal-ugc' || styleId === 'yapper-selfie' ? Math.cos(t * 3.1) * 3 : 0;

    if (spec.editingPattern === 'LONG_TO_SHORTS') {
      // Show 16:9 source with sliding 9:16 face-track box
      ctx.fillStyle = '#111614';
      drawRoundedRect(ctx, 24, 70, W - 48, 175, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.stroke();

      drawPersonSilhouette(ctx, W * 0.38, 168, 0.72, t, 'photoreal');
      drawPersonSilhouette(ctx, W * 0.72, 168, 0.68, t + 1, 'photoreal');

      const trackX = W * 0.38 + Math.sin(t * 1.2) * 35;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.5;
      drawRoundedRect(ctx, trackX - 42, 82, 84, 150, 10);
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.font = '700 10px monospace';
      ctx.fillText('9:16 FACE-TRACK', trackX - 38, 76);

      // Output zoomed clip below
      ctx.fillStyle = '#161B18';
      drawRoundedRect(ctx, 48, 270, W - 96, 175, 16);
      ctx.fill();
      drawPersonSilhouette(ctx, W / 2, 368, 1.05, t, 'photoreal');
    } else if (spec.editingPattern === 'FULL_YOUTUBE_EDIT') {
      const zoom = t > 2.5 && t < 5 ? 1.16 : 1.0;
      ctx.save();
      ctx.translate(W / 2, H * 0.44);
      ctx.scale(zoom, zoom);
      drawPersonSilhouette(ctx, 0, 0, 1.2, t, 'photoreal');
      ctx.restore();

      // B-roll picture-in-picture cutaway
      if (t > 4.2 && t < 6.8) {
        ctx.fillStyle = '#1E293B';
        drawRoundedRect(ctx, W - 180, 34, 150, 96, 12);
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.font = '700 11px monospace';
        ctx.fillText('B-ROLL CUTAWAY', W - 166, 86);
      }

      // Silence strip timeline bars
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      drawRoundedRect(ctx, 28, H - 64, W - 56, 22, 8);
      ctx.fill();
      ctx.fillStyle = accent;
      for (let i = 0; i < 6; i++) {
        if (i !== 2) {
          drawRoundedRect(ctx, 34 + i * 74, H - 60, 62, 14, 4);
          ctx.fill();
        }
      }
    } else if (styleId === 'retention-split') {
      // Top speaker, bottom product demo
      ctx.fillStyle = '#141917';
      ctx.fillRect(0, 0, W, H * 0.48);
      drawPersonSilhouette(ctx, W / 2, H * 0.27, 0.95, t, 'photoreal');

      ctx.fillStyle = '#0D1210';
      ctx.fillRect(0, H * 0.49, W, H * 0.51);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.485);
      ctx.lineTo(W, H * 0.485);
      ctx.stroke();

      // Animated B-roll product card
      const pulse = 1 + Math.sin(t * 4) * 0.04;
      ctx.save();
      ctx.translate(W / 2, H * 0.72);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#1F2937';
      drawRoundedRect(ctx, -64, -44, 128, 88, 14);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.font = '700 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('PRODUCT DEMO', 0, 4);
      ctx.restore();
    } else if (styleId === 'call-in-show') {
      ctx.fillStyle = '#18181B';
      ctx.fillRect(0, 0, W, H * 0.48);
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, H * 0.5, W, H * 0.5);
      drawPersonSilhouette(ctx, W / 2, H * 0.26, 0.9, t, 'photoreal');
      drawPersonSilhouette(ctx, W / 2, H * 0.74, 0.9, t + 2, 'photoreal');

      // Caller EQ waveform
      ctx.fillStyle = accent;
      for (let i = 0; i < 14; i++) {
        const bh = 8 + Math.abs(Math.sin(t * 9 + i)) * 22;
        drawRoundedRect(ctx, 44 + i * 16, H * 0.5 - bh / 2, 8, bh, 4);
        ctx.fill();
      }
    } else if (styleId === 'breakdown-tierlist') {
      drawPersonSilhouette(ctx, W / 2, H * 0.24, 0.85, t, 'photoreal');
      const tiers = ['S', 'A', 'B', 'C'];
      const colors = ['#DFFF00', '#34D399', '#60A5FA', '#F87171'];
      tiers.forEach((tier, idx) => {
        const appear = Math.min(1, Math.max(0, (t - idx * 0.8) * 2));
        if (appear <= 0) return;
        ctx.globalAlpha = appear;
        ctx.fillStyle = '#151917';
        drawRoundedRect(ctx, 24, H * 0.46 + idx * 48, W - 48, 38, 10);
        ctx.fill();
        ctx.fillStyle = colors[idx];
        drawRoundedRect(ctx, 30, H * 0.46 + idx * 48 + 5, 32, 28, 6);
        ctx.fill();
        ctx.fillStyle = '#090B0A';
        ctx.font = '800 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(tier, 46, H * 0.46 + idx * 48 + 24);
        ctx.fillStyle = '#E5E7EB';
        ctx.font = '600 11px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`Angle Variant #${idx + 1}`, 74, H * 0.46 + idx * 48 + 23);
        ctx.globalAlpha = 1;
      });
    } else if (styleId === 'whiteboard') {
      drawPersonSilhouette(ctx, W * 0.27, H * 0.52, 0.9, t, 'whiteboard');
      // Animated drawn boxes
      ctx.strokeStyle = '#18181B';
      ctx.lineWidth = 3;
      const step = Math.floor(t / 1.8) + 1;
      if (step >= 1) {
        drawRoundedRect(ctx, W * 0.48, 90, 128, 56, 8);
        ctx.stroke();
        ctx.fillStyle = '#18181B';
        ctx.font = '700 12px sans-serif';
        ctx.fillText('1. THE HOOK', W * 0.52, 123);
      }
      if (step >= 2) {
        drawRoundedRect(ctx, W * 0.48, 174, 128, 56, 8);
        ctx.stroke();
        ctx.fillText('2. THE PROOF', W * 0.52, 207);
      }
      if (step >= 3) {
        ctx.fillStyle = '#DFFF00';
        drawRoundedRect(ctx, W * 0.48, 258, 128, 56, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#090B0A';
        ctx.fillText('3. ACTION CTA', W * 0.52, 291);
      }
    } else if (styleId === 'stick-2d-explainer') {
      drawPersonSilhouette(ctx, W / 2, H * 0.48, 1.15, t, 'stick');
      ctx.fillStyle = '#090B0A';
      drawRoundedRect(ctx, 42, 72, W - 84, 54, 14);
      ctx.fill();
      ctx.fillStyle = '#DFFF00';
      ctx.font = '700 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('VISUAL METAPHOR BEAT', W / 2, 104);
    } else if (styleId === 'pixar-3d') {
      drawPersonSilhouette(ctx, W / 2, H * 0.46, 1.25, t, 'pixar');
    } else if (styleId === 'amethyst-posters') {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#EDE9FE');
      grad.addColorStop(1, '#7C3AED');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      [-1, 0, 1].forEach((offset, idx) => {
        ctx.save();
        ctx.translate(W / 2 + offset * 52, H * 0.56 + Math.sin(t * 3 + idx) * 6);
        ctx.rotate(offset * 0.12);
        ctx.fillStyle = idx === 1 ? '#5B21B6' : '#FFFFFF';
        drawRoundedRect(ctx, -38, -68, 76, 136, 12);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.2)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      });
    } else if (styleId === 'eclipse-posters') {
      ctx.fillStyle = '#09090B';
      ctx.fillRect(0, 0, W, H);
      drawPersonSilhouette(ctx, W / 2, H * 0.44, 1.15, t, 'photoreal');
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.arc(W - 44, 54, 10 + Math.sin(t * 4) * 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (styleId === 'cobalt-screenshare') {
      ctx.fillStyle = '#F4F4F5';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#18181B';
      drawRoundedRect(ctx, 26, 56, W - 52, 132, 12);
      ctx.fill();
      ctx.fillStyle = '#3B82F6';
      drawRoundedRect(ctx, 42, 76, 92, 16, 4);
      ctx.fill();
      drawPersonSilhouette(ctx, W / 2, H * 0.72, 0.9, t, 'photoreal');
    } else if (styleId === 'cortex-head-open') {
      ctx.fillStyle = '#E5E7EB';
      ctx.fillRect(0, 0, W, H);
      drawPersonSilhouette(ctx, W / 2, H * 0.65, 1.05, t, 'photoreal');
      [-48, 0, 48].forEach((dx, idx) => {
        const pop = Math.sin(t * 3 + idx) * 5;
        ctx.fillStyle = '#FFFFFF';
        drawRoundedRect(ctx, W / 2 + dx - 30, 82 + pop, 60, 44, 8);
        ctx.fill();
        ctx.strokeStyle = idx === 1 ? '#EF4444' : '#71717A';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    } else if (styleId === 'editor-v3-silhouette') {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#0F172A');
      grad.addColorStop(1, '#1E3A8A');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.42, 42, 0, Math.PI * 2);
      ctx.fill();
      drawRoundedRect(ctx, W / 2 - 58, H * 0.5, 116, 120, 40);
      ctx.fill();
    } else if (styleId === 'reaction-hook') {
      if (t < 2.8) {
        drawPersonSilhouette(ctx, W / 2, H * 0.45, 1.25, t, 'photoreal');
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.font = '700 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('WAIT... WHAT?!', W / 2, 92);
      } else {
        ctx.fillStyle = '#141B17';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = accent;
        drawRoundedRect(ctx, 44, H * 0.34, W - 88, 120, 16);
        ctx.fill();
        ctx.fillStyle = '#090B0A';
        ctx.font = '800 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SMASH CUT -> PRODUCT DEMO', W / 2, H * 0.34 + 65);
      }
    } else {
      // Photoreal UGC / Prompt Cards / Yapper / Ad Clone
      drawPersonSilhouette(ctx, W / 2 + swayX, H * 0.46 + swayY, 1.2, t, 'photoreal');

      if (styleId === 'retention-prompt-cards') {
        const cardY = 66 + Math.sin(t * 3) * 4;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        drawRoundedRect(ctx, 28, cardY, W - 56, 56, 12);
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.font = '700 11px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('PROMPT CARD POPUP', 44, cardY + 24);
        ctx.fillStyle = '#F4F3ED';
        ctx.font = '500 11px sans-serif';
        ctx.fillText('94% saw results in 14 days', 44, cardY + 42);
      }

      if (styleId === 'yapper-selfie') {
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        drawRoundedRect(ctx, 32, H - 150, W - 64, 42, 10);
        ctx.fill();
        ctx.fillStyle = '#090B0A';
        ctx.font = '700 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('★★★★★  Verified Buyer Review', W / 2, H - 125);
      }

      if (styleId === 'photoreal-ugc' || styleId === 'ad-clone') {
        // Handheld product hold badge
        ctx.fillStyle = 'rgba(223,255,0,0.18)';
        drawRoundedRect(ctx, W * 0.62 + swayX, H * 0.47 + swayY, 54, 84, 10);
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    // 3. Kinetic Caption Overlay (for Caption Presets or Reels preview)
    const wordIdx = Math.floor((t / DURATION_SEC) * SAMPLE_WORDS.length) % SAMPLE_WORDS.length;
    const activeWord = SAMPLE_WORDS[wordIdx] ?? SAMPLE_WORDS[0];
    const preset = spec.captionPresetId || 'hormozi-bounce';
    const captionY = spec.aspect === '16:9' ? H - 102 : H - 84;

    if (spec.kind === 'caption-preset' || spec.kind === 'editing-pattern' || spec.kind === 'visual-style') {
      ctx.save();
      ctx.textAlign = 'center';
      const fontName = spec.fontFamily || 'Plus Jakarta Sans, sans-serif';

      if (preset === 'clean-pill') {
        ctx.font = `700 16px ${fontName}`;
        const tw = ctx.measureText(activeWord).width + 28;
        ctx.fillStyle = accent;
        drawRoundedRect(ctx, W / 2 - tw / 2, captionY - 22, tw, 34, 999);
        ctx.fill();
        ctx.fillStyle = '#090B0A';
        ctx.fillText(activeWord, W / 2, captionY);
      } else if (preset === 'highlighter-sweep') {
        ctx.font = `700 16px ${fontName}`;
        const tw = ctx.measureText(activeWord).width + 18;
        ctx.fillStyle = accent;
        ctx.fillRect(W / 2 - tw / 2, captionY - 19, tw, 26);
        ctx.fillStyle = '#090B0A';
        ctx.fillText(activeWord, W / 2, captionY);
      } else if (preset === 'neon-glow') {
        ctx.font = `800 19px ${fontName}`;
        ctx.shadowColor = accent;
        ctx.shadowBlur = 14;
        ctx.fillStyle = accent;
        ctx.fillText(activeWord.toUpperCase(), W / 2, captionY);
      } else if (preset === 'typewriter-docu') {
        const sliceLen = Math.max(1, Math.floor(((t * 6) % 1) * activeWord.length) + 1);
        ctx.font = '700 16px monospace';
        ctx.fillStyle = primary;
        ctx.fillText(`${activeWord.slice(0, sliceLen)}_`, W / 2, captionY);
      } else if (preset === 'editorial-serif') {
        ctx.font = 'italic 600 19px Georgia, serif';
        ctx.fillStyle = primary;
        ctx.fillText(activeWord, W / 2, captionY);
      } else {
        // Default / hormozi-bounce
        const bounce = 1 + Math.max(0, 0.22 - ((t * 2.5) % 1) * 0.4);
        ctx.translate(W / 2, captionY);
        ctx.scale(bounce, bounce);
        ctx.font = `900 20px ${fontName}`;
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#090B0A';
        ctx.strokeText(activeWord.toUpperCase(), 0, 0);
        ctx.fillStyle = wordIdx % 2 === 0 ? accent : primary;
        ctx.fillText(activeWord.toUpperCase(), 0, 0);
      }
      ctx.restore();
    }

    // 4. Subtle top-right live badge
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    drawRoundedRect(ctx, 14, 14, 72, 22, 999);
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(26, 25, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F4F3ED';
    ctx.font = '700 10px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('SAMPLE', 35, 29);
  }, [canvasRef, spec, elapsed]);
}

function useSampleTimer(active: boolean, resetKey: string) {
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    setElapsed(0);
    setPlaying(true);
  }, [resetKey]);

  useEffect(() => {
    if (!active) return;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.max(0, now - last) / 1000;
      last = now;
      if (playing) {
        setElapsed((prev) => (prev + dt) % DURATION_SEC);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, playing]);

  return { playing, setPlaying, elapsed, setElapsed };
}

export function InlineSamplePreview({
  spec,
  onExpand,
}: {
  spec: SamplePreviewSpec;
  onExpand?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pendingSeek = useRef(0);
  const reference = useRef<HTMLVideoElement>(null);
  const [inlineVideoPlaying, setInlineVideoPlaying] = useState(false);
  const resetKey = `${spec.kind}:${spec.id}:${spec.visualStyleId || ''}`;
  const { playing, setPlaying, elapsed, setElapsed } = useSampleTimer(!spec.videoUrl, resetKey);
  useSampleCanvas(canvasRef, spec.videoUrl ? null : spec, elapsed);

  useEffect(() => {
    setInlineVideoPlaying(false);
  }, [resetKey, spec.videoUrl]);

  const beats = spec.beats?.length
    ? spec.beats
    : ['Hook (0-2s)', 'Problem (2-4s)', 'Proof / Demo (4-6s)', 'CTA (6-8s)'];
  const activeBeatIndex = Math.min(
    beats.length - 1,
    spec?.beatStarts ? Math.max(0, spec.beatStarts.filter(t => t <= elapsed / DURATION_SEC).length - 1) : Math.floor((elapsed / DURATION_SEC) * beats.length)
  );

  const isWide = spec.aspect === '16:9';
  const boxSize = isWide ? 'h-[124px] w-[220px]' : 'h-[156px] w-[96px]';

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-white/[0.08] bg-[#101311] p-3 sm:flex-row sm:items-center">
      <div className="relative shrink-0 self-center sm:self-auto">
        {spec.videoUrl ? (
          inlineVideoPlaying ? (
            <video
              ref={reference}
              onLoadedMetadata={e => {
                e.currentTarget.currentTime = pendingSeek.current * e.currentTarget.duration;
                pendingSeek.current = 0;
              }}
              onTimeUpdate={e => {
                const v = e.currentTarget;
                if (v.duration) setElapsed(v.currentTime / v.duration * DURATION_SEC);
              }}
              key={spec.videoUrl}
              src={spec.videoUrl}
              poster={spec.posterUrl}
              controls
              autoPlay
              loop
              playsInline
              className={`${boxSize} rounded-lg border border-[#DFFF00]/50 bg-black object-cover shadow-md`}
            />
          ) : (
            <button
              type="button"
              onClick={() => setInlineVideoPlaying(true)}
              className={`group relative block ${boxSize} overflow-hidden rounded-lg border border-white/[0.12] bg-[#090B0A] shadow-md`}
              title="Play reference video sample"
            >
              {spec.posterUrl ? (
                <img
                  src={spec.posterUrl}
                  alt={spec.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#151917] text-[10px] text-[#949C97]">
                  Video Sample
                </div>
              )}
              <span className="absolute inset-0 flex items-center justify-center bg-black/35 transition-colors group-hover:bg-black/20">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DFFF00] text-[#090B0A] shadow-lg">
                  <Play className="h-4 w-4 fill-current ml-0.5" />
                </span>
              </span>
            </button>
          )
        ) : (
          <canvas
            ref={canvasRef}
            width={isWide ? 480 : 280}
            height={isWide ? 270 : 440}
            className={`${boxSize} rounded-lg border border-white/[0.1] bg-[#090B0A] shadow-md`}
          />
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="rounded bg-[#DFFF00]/15 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#DFFF00]">
                {spec.videoUrl ? 'Video Sample' : 'Live Sample'}
              </span>
              <span className="truncate text-xs font-semibold text-[#F4F3ED]">
                {spec.title}
              </span>
            </div>
            {spec.subtitle && (
              <p className="mt-0.5 line-clamp-1 text-[11px] text-[#949C97]">
                {spec.subtitle}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {spec.videoUrl ? (
              <button
                type="button"
                onClick={() => setInlineVideoPlaying((p) => !p)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#DFFF00] px-2.5 py-1 text-[10px] font-semibold text-[#090B0A] hover:bg-[#d2f200]"
              >
                {inlineVideoPlaying ? (
                  <Pause className="h-3 w-3" />
                ) : (
                  <Play className="h-3 w-3 fill-current" />
                )}
                {inlineVideoPlaying ? 'Show Poster' : 'Play Video'}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#DFFF00] px-2.5 py-1 text-[10px] font-semibold text-[#090B0A] hover:bg-[#d2f200]"
                >
                  {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  {playing ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setElapsed(0);
                    setPlaying(true);
                  }}
                  className="rounded-lg border border-white/[0.1] bg-[#151917] p-1 text-[#949C97] hover:text-[#F4F3ED]"
                  title="Restart sample"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </>
            )}
            {onExpand && (
              <button
                type="button"
                onClick={onExpand}
                className="rounded-lg border border-white/[0.1] bg-[#151917] px-2 py-1 text-[10px] font-medium text-[#F4F3ED] hover:border-[#DFFF00]/50 hover:text-[#DFFF00]"
              >
                Expand
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {beats.slice(0, 4).map((beat, idx) => (
            <button
              key={beat}
              type="button"
              onClick={() => {
                const position = spec.beatStarts?.[idx] ?? idx / beats.length;
                setElapsed(position * DURATION_SEC);
                if (!spec.videoUrl) return;
                const video = reference.current;
                if (video?.duration) video.currentTime = position * video.duration;
                else {
                  pendingSeek.current = position;
                  setInlineVideoPlaying(true);
                }
              }}
              className={`rounded-md border px-2 py-1 text-left text-[10px] font-medium transition-colors ${
                idx === activeBeatIndex
                  ? 'border-[#DFFF00]/70 bg-[#DFFF00]/10 text-[#DFFF00]'
                  : 'border-white/[0.06] bg-[#0B0D0C] text-[#949C97] hover:text-[#F4F3ED]'
              }`}
            >
              <span className="block break-words">{beat}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StyleSamplePlayer({ spec, onClose }: StyleSamplePlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { playing, setPlaying, elapsed, setElapsed } = useSampleTimer(
    Boolean(spec),
    `${spec?.kind || ''}:${spec?.id || ''}`
  );
  useSampleCanvas(canvasRef, spec, elapsed);

  const beats = useMemo(() => {
    if (spec?.beats && spec.beats.length > 0) return spec.beats;
    if (spec?.editingPattern === 'LONG_TO_SHORTS') {
      return ['Scan 16:9', 'Detect Hook', 'Face-Track 9:16', 'Burn Captions'];
    }
    if (spec?.editingPattern === 'FULL_YOUTUBE_EDIT') {
      return ['Strip Silence', 'Zoom Punch', 'B-Roll Insert', 'Motion SFX'];
    }
    return ['Hook (0-2s)', 'Problem (2-4s)', 'Proof / Demo (4-6s)', 'CTA (6-8s)'];
  }, [spec]);

  if (!spec) return null;

  const isWide = spec.aspect === '16:9';
  const activeBeatIndex = Math.min(
    beats.length - 1,
    spec?.beatStarts ? Math.max(0, spec.beatStarts.filter(t => t <= elapsed / DURATION_SEC).length - 1) : Math.floor((elapsed / DURATION_SEC) * beats.length)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-white/[0.12] bg-[#101311] p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#DFFF00]/30 bg-[#DFFF00]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#DFFF00]">
              <Sparkles className="h-3 w-3" />
              {spec.category || spec.kind.replace('-', ' ')}
            </div>
            <h3 className="mt-1.5 truncate font-display text-lg font-bold text-[#F4F3ED]">
              {spec.title}
            </h3>
            {spec.subtitle && (
              <p className="mt-0.5 text-xs text-[#949C97]">{spec.subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#949C97] hover:bg-white/[0.06] hover:text-[#F4F3ED]"
            aria-label="Close sample player"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Playable Preview (Real Video if provided, else 60fps Canvas) */}
        {spec.videoUrl ? (
          <div className="flex justify-center rounded-xl border border-white/[0.08] bg-[#090B0A] p-3">
            <video
              key={spec.videoUrl}
              src={spec.videoUrl}
              poster={spec.posterUrl}
              controls
              autoPlay
              loop
              playsInline
              className="w-full max-h-[380px] rounded-xl border border-white/[0.1] bg-black object-contain"
            />
          </div>
        ) : (
          <>
            <div className="flex justify-center rounded-xl border border-white/[0.08] bg-[#090B0A] p-4">
              <canvas
                ref={canvasRef}
                width={isWide ? 480 : 280}
                height={isWide ? 270 : 440}
                className={`rounded-xl border border-white/[0.1] shadow-lg ${
                  isWide ? 'w-full max-w-[460px] aspect-video' : 'h-[360px] w-[228px]'
                }`}
              />
            </div>

            {/* Beat Timeline Strip */}
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {beats.slice(0, 4).map((beat, idx) => (
                <button
                  key={beat}
                  type="button"
                  onClick={() => setElapsed((spec?.beatStarts?.[idx] ?? idx / beats.length) * DURATION_SEC)}
                  className={`rounded-lg border px-2 py-1.5 text-left text-[10px] font-medium transition-colors ${
                    idx === activeBeatIndex
                      ? 'border-[#DFFF00] bg-[#DFFF00]/15 text-[#DFFF00]'
                      : 'border-white/[0.08] bg-[#0B0D0C] text-[#949C97] hover:text-[#F4F3ED]'
                  }`}
                >
                  <span className="block truncate">{beat}</span>
                </button>
              ))}
            </div>

            {/* Transport Controls */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#DFFF00] px-3.5 py-2 text-xs font-semibold text-[#090B0A] hover:bg-[#d2f200]"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? 'Pause' : 'Play'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setElapsed(0);
                  setPlaying(true);
                }}
                className="rounded-xl border border-white/[0.1] bg-[#151917] p-2 text-[#949C97] hover:text-[#F4F3ED]"
                title="Restart sample"
                aria-label="Restart sample"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              <input
                type="range"
                min={0}
                max={DURATION_SEC}
                step={0.05}
                value={elapsed}
                onChange={(e) => {
                  setPlaying(false);
                  setElapsed(Number(e.target.value));
                }}
                aria-label="Scrub sample timeline"
                className="flex-1 accent-[#DFFF00]"
              />

              <span className="font-mono text-[11px] tabular-nums text-[#949C97]">
                {elapsed.toFixed(1)}s / {DURATION_SEC}.0s
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
