import { Wheel } from "@/lib/types";
import { PALETTES } from "@/lib/constants";
import { fitText } from "@/lib/utils";
import { useEffect, useRef } from "react";

interface WheelCanvasProps {
  wheel: Wheel;
}

export default function WheelCanvas({ wheel }: WheelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const S = 280, cx = 140, cy = 140, r = 136;
    const slices = wheel.slices.length ? wheel.slices : ['—'];
    const n = slices.length;
    const arc = (2 * Math.PI) / n;
    const pal = PALETTES[wheel.paletteIdx]?.colors || PALETTES[0].colors;

    ctx.clearRect(0, 0, S, S);
    
    slices.forEach((s, i) => {
      const start = wheel.angle + i * arc - Math.PI / 2;
      const end = start + arc;
      
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      
      ctx.fillStyle = pal[i % pal.length];
      ctx.fill();
      ctx.strokeStyle = '#080808';
      ctx.lineWidth = 2;
      ctx.stroke();
      
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + arc / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.shadowColor = 'rgba(0,0,0,0.8)';
      ctx.shadowBlur = 4;
      
      const maxW = r * 0.72;
      let fs = 11;
      ctx.font = `700 ${fs}px 'DM Sans', sans-serif`;
      while (ctx.measureText(s).width > maxW && fs > 7) {
        fs--;
        ctx.font = `700 ${fs}px 'DM Sans', sans-serif`;
      }
      ctx.fillText(fitText(ctx, s, maxW), r - 10, 4);
      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, 2 * Math.PI);
    ctx.fillStyle = '#080808';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, 2 * Math.PI);
    ctx.fillStyle = '#ff4d00';
    ctx.fill();

  }, [wheel.angle, wheel.slices, wheel.paletteIdx]);

  return <canvas ref={canvasRef} id={`cv-${wheel.id}`} width={280} height={280} />;
}
