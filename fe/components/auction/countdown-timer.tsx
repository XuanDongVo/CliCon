/**
 * CountdownTimer Component
 * Shows real-time countdown to auction end time
 */
'use client';
import { useEffect, useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface CountdownTimerProps { endTime?: string; isEnded: boolean; onEnded?: () => void; }

export function CountdownTimer({ endTime, isEnded, onEnded }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number; } | null>(null);

  useEffect(() => {
    if (!endTime || isEnded) return;
    const updateCountdown = () => {
      const now = new Date().getTime(); const end = new Date(endTime).getTime(); const diff = end - now;
      if (diff <= 0) { setTimeLeft(null); onEnded?.(); return; }
      setTimeLeft({ days: Math.floor(diff / (1000 * 60 * 60 * 24)), hours: Math.floor((diff / (1000 * 60 * 60)) % 24), minutes: Math.floor((diff / 1000 / 60) % 60), seconds: Math.floor((diff / 1000) % 60) });
    };
    updateCountdown(); const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [endTime, isEnded, onEnded]);

  if (isEnded) return (<Alert className="bg-red-50 border-red-200 rounded-xl"><AlertDescription className="text-red-600 font-semibold">Buổi đấu giá đã kết thúc</AlertDescription></Alert>);
  if (!timeLeft) return null;

  const isLowTime = timeLeft.days === 0 && timeLeft.hours === 0 && timeLeft.minutes < 10;
  const isVeryLowTime = timeLeft.days === 0 && timeLeft.hours === 0 && timeLeft.minutes < 2;

  return (
    <div className={`p-4 rounded-2xl border transition-all ${isVeryLowTime ? 'bg-red-50 border-red-300 shadow-lg shadow-red-100 animate-pulse' : isLowTime ? 'bg-red-50 border-red-200' : 'bg-primary/5 border-primary/20'}`}>
      <div className="flex items-center gap-2 mb-3">
        <span className={`text-sm font-bold ${isVeryLowTime ? 'text-red-600' : isLowTime ? 'text-red-600' : 'text-primary'}`}>{isVeryLowTime ? 'Sắp kết thúc!' : 'Thời gian còn lại'}</span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        <TimeUnit label="Ngày" value={timeLeft.days} isLow={isLowTime} isVeryLow={isVeryLowTime} />
        <TimeUnit label="Giờ" value={timeLeft.hours} isLow={isLowTime} isVeryLow={isVeryLowTime} />
        <TimeUnit label="Phút" value={timeLeft.minutes} isLow={isLowTime} isVeryLow={isVeryLowTime} />
        <TimeUnit label="Giây" value={timeLeft.seconds} isLow={isLowTime} isVeryLow={isVeryLowTime} />
      </div>
    </div>
  );
}

function TimeUnit({ label, value, isLow, isVeryLow }: { label: string; value: number; isLow?: boolean; isVeryLow?: boolean; }) {
  return (
    <div className="text-center">
      <div className={`text-2xl font-bold ${isVeryLow ? 'text-red-600 animate-pulse' : isLow ? 'text-red-600' : 'text-primary'}`}>{String(value).padStart(2, '0')}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
