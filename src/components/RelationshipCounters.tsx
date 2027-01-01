import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { calculateCalendarDurationIST, DurationParts } from '../utils/time';

const TimeUnit: React.FC<{ value: number; label: string; dark?: boolean }> = ({
  value,
  label,
  dark = false,
}) => (
  <div
    className={`flex flex-col items-center justify-center rounded-xl px-2.5 py-3 sm:px-4 sm:py-3.5 border ${
      dark
        ? 'bg-[#101010]/70 border-[#C6A46C]/30 text-[#FFF9F5]'
        : 'bg-white/85 border-[#D8A7A7]/35 text-[#101010]'
    } shadow-sm`}
  >
    <span className="font-serif text-2xl sm:text-3xl md:text-4xl font-semibold tabular-nums leading-none">
      {String(value).padStart(2, '0')}
    </span>
    <span
      className={`mt-1.5 text-[10px] sm:text-xs uppercase tracking-[0.18em] ${
        dark ? 'text-[#D8A7A7]' : 'text-[#681D32]/75'
      }`}
    >
      {label}
    </span>
  </div>
);

export const LiveSinceAugust12Inline: React.FC = () => {
  const [diff, setDiff] = useState<DurationParts>(() =>
    calculateCalendarDurationIST(2026, 8, 12)
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setDiff(calculateCalendarDurationIST(2026, 8, 12));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const totalDaysApprox = Math.floor(
    (Date.now() - new Date('2026-08-12T00:00:00+05:30').getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="mt-4 rounded-2xl bg-[#681D32] text-[#FFF9F5] p-4 sm:p-5 border border-[#C6A46C]/40 shadow-md">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-xs uppercase tracking-[0.22em] text-[#C6A46C]">12.08.2026</span>
        <Heart className="w-4 h-4 text-[#D8A7A7] fill-[#D8A7A7] animate-pulse" />
      </div>
      <p className="font-script text-2xl sm:text-3xl text-[#F8E6E8]">
        The day you chose me.
      </p>
      <div className="mt-3 grid grid-cols-4 gap-2 text-center">
        <div className="rounded-lg bg-black/25 py-2 px-1">
          <div className="font-serif text-xl sm:text-2xl font-semibold tabular-nums">
            {Math.max(0, totalDaysApprox)}
          </div>
          <div className="text-[10px] uppercase tracking-wider text-[#D8A7A7]">Days</div>
        </div>
        <div className="rounded-lg bg-black/25 py-2 px-1">
          <div className="font-serif text-xl sm:text-2xl font-semibold tabular-nums">
            {String(diff.hours).padStart(2, '0')}
          </div>
          <div className="text-[10px] uppercase tracking-wider text-[#D8A7A7]">Hours</div>
        </div>
        <div className="rounded-lg bg-black/25 py-2 px-1">
          <div className="font-serif text-xl sm:text-2xl font-semibold tabular-nums">
            {String(diff.minutes).padStart(2, '0')}
          </div>
          <div className="text-[10px] uppercase tracking-wider text-[#D8A7A7]">Mins</div>
        </div>
        <div className="rounded-lg bg-black/25 py-2 px-1">
          <div className="font-serif text-xl sm:text-2xl font-semibold tabular-nums">
            {String(diff.seconds).padStart(2, '0')}
          </div>
          <div className="text-[10px] uppercase tracking-wider text-[#D8A7A7]">Secs</div>
        </div>
      </div>
    </div>
  );
};

export const RelationshipCounters: React.FC = () => {
  const [sinceSaw, setSinceSaw] = useState<DurationParts>(() =>
    calculateCalendarDurationIST(2026, 4, 10)
  );
  const [sinceUs, setSinceUs] = useState<DurationParts>(() =>
    calculateCalendarDurationIST(2026, 8, 12)
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setSinceSaw(calculateCalendarDurationIST(2026, 4, 10));
      setSinceUs(calculateCalendarDurationIST(2026, 8, 12));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      id="counters"
      className="relative py-20 sm:py-28 px-4 sm:px-6 bg-gradient-to-b from-[#FFF9F5] via-[#F8E6E8]/55 to-[#FFF9F5]"
    >
      <div className="max-w-5xl mx-auto text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-xs uppercase tracking-[0.28em] text-[#C6A46C] font-medium"
        >
          Every Second In IST
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-2 font-serif text-3xl sm:text-5xl text-[#681D32] font-medium"
        >
          How Long Have I Loved You?
        </motion.h2>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* Counter 1 */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-3xl bg-white/80 backdrop-blur-sm border border-[#C6A46C]/30 p-6 sm:p-8 shadow-polaroid"
          >
            <p className="font-serif italic text-xl sm:text-2xl text-[#681D32]">
              Since the day I first saw you
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.25em] text-[#C6A46C] font-medium">
              10 April 2026
            </p>

            <div className="mt-6 grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              <TimeUnit value={sinceSaw.years} label="Years" />
              <TimeUnit value={sinceSaw.months} label="Months" />
              <TimeUnit value={sinceSaw.days} label="Days" />
              <TimeUnit value={sinceSaw.hours} label="Hours" />
              <TimeUnit value={sinceSaw.minutes} label="Minutes" />
              <TimeUnit value={sinceSaw.seconds} label="Seconds" />
            </div>
          </motion.div>

          {/* Counter 2 */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="rounded-3xl bg-[#681D32] text-[#FFF9F5] border border-[#C6A46C]/40 p-6 sm:p-8 shadow-letter"
          >
            <p className="font-serif italic text-xl sm:text-2xl text-[#F8E6E8]">
              Since the day we became us
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.25em] text-[#C6A46C] font-medium">
              12 August 2026
            </p>

            <div className="mt-6 grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              <TimeUnit value={sinceUs.years} label="Years" dark />
              <TimeUnit value={sinceUs.months} label="Months" dark />
              <TimeUnit value={sinceUs.days} label="Days" dark />
              <TimeUnit value={sinceUs.hours} label="Hours" dark />
              <TimeUnit value={sinceUs.minutes} label="Minutes" dark />
              <TimeUnit value={sinceUs.seconds} label="Seconds" dark />
            </div>
          </motion.div>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="mt-10 font-script text-3xl sm:text-4xl text-[#681D32]"
        >
          And in all that time, my favourite decision has always been you.
        </motion.p>
      </div>
    </section>
  );
};
