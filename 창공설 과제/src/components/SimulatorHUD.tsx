/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sliders, Zap, Bell, PlusCircle, RotateCcw, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SimulatorHUDProps {
  onSpeedUpToggle: () => void;
  isSpedUp: boolean;
  onInjectNotification: () => void;
  onToggleDensity: () => void;
  isDensityActive: boolean;
  onResetSimulation: () => void;
}

export default function SimulatorHUD({
  onSpeedUpToggle,
  isSpedUp,
  onInjectNotification,
  onToggleDensity,
  isDensityActive,
  onResetSimulation
}: SimulatorHUDProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed top-20 right-4 z-50">
      {/* Floating Control Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`shadow-2xl border px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer backdrop-blur-md transition-all ${
          isOpen
            ? 'bg-indigo-600 text-white border-indigo-400'
            : 'bg-slate-900/90 text-indigo-400 border-indigo-500/20 hover:border-indigo-500/50'
        }`}
      >
        <Sliders className="w-4.5 h-4.5" />
        {isOpen ? '콘솔 닫기' : '시뮬레이터'}
        {isDensityActive && (
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
        )}
      </motion.button>

      {/* Simulator Actions Tray Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-3 w-72 bg-slate-900/95 border border-slate-800 rounded-2xl p-4 shadow-2xl backdrop-blur-md text-white space-y-4"
          >
            <div className="border-b border-slate-800 pb-2.5">
              <h4 className="text-xs font-extrabold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                <Activity className="w-4 h-4" /> CWNU Campus Simulator
              </h4>
              <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">
                캠퍼스 실시간 상황 및 시간의 가속도를 제어할 수 있는 가상 시뮬레이터 패널입니다.
              </p>
            </div>

            <div className="space-y-2 text-xs">
              {/* Speed Up Timer Switch */}
              <button
                onClick={onSpeedUpToggle}
                className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                  isSpedUp
                    ? 'bg-amber-600/10 border-amber-500/40 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-800 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Zap className={`w-4 h-4 ${isSpedUp ? 'text-amber-400 fill-amber-400/20' : 'text-slate-500'}`} />
                  <div>
                    <p className="font-bold">공부 시간 가속화</p>
                    <p className="text-[9px] text-slate-500 font-medium">1초당 1분 경과로 카운트 가속</p>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-black ${isSpedUp ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-slate-900 text-slate-600'}`}>
                  {isSpedUp ? 'ACTIVE' : 'OFF'}
                </span>
              </button>

              {/* Dynamic density action toggle */}
              <button
                onClick={onToggleDensity}
                className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                  isDensityActive
                    ? 'bg-emerald-600/10 border-emerald-500/40 text-emerald-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-800 hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Activity className={`w-4 h-4 ${isDensityActive ? 'text-emerald-400' : 'text-slate-500'}`} />
                  <div>
                    <p className="font-bold">실시간 입퇴실 난수 변경</p>
                    <p className="text-[9px] text-slate-500 font-medium">타 학우들의 입실/퇴실 지속 발생</p>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-black ${isDensityActive ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-900 text-slate-600'}`}>
                  {isDensityActive ? 'DYN' : 'OFF'}
                </span>
              </button>

              {/* Inject random Notification alert toast manually */}
              <button
                onClick={onInjectNotification}
                className="w-full p-2.5 bg-slate-950 border border-slate-800 hover:border-indigo-500/30 hover:bg-slate-900 text-slate-300 rounded-xl text-left flex items-center gap-2 transition-all cursor-pointer"
              >
                <Bell className="w-4 h-4 text-indigo-400" />
                <div>
                  <p className="font-bold">가상 혼잡 발생 이벤트</p>
                  <p className="text-[9px] text-slate-500">인접 학우 입실 알림 즉시 생성</p>
                </div>
              </button>

              {/* Reset to fresh status */}
              <button
                onClick={onResetSimulation}
                className="w-full p-2.5 bg-slate-950 border border-slate-800 hover:border-red-500/30 hover:bg-red-950/10 text-slate-300 rounded-xl text-left flex items-center gap-2 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-red-400" />
                <div>
                  <p className="font-bold text-red-400">시뮬레이션 초기화</p>
                  <p className="text-[9px] text-slate-500">모든 임시 좌석 데이터 리셋</p>
                </div>
              </button>
            </div>

            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800/60 text-[10px] text-slate-400 space-y-1">
              <span className="font-bold text-indigo-400">💡 정보조회 팁 :</span>
              <p className="leading-relaxed">
                좌석 현황 탭에서 건물을 변경하거나 개별 좌석을 선택하여 실시간 수치 변동을 모니터링할 수 있습니다.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
