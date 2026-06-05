/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, BookOpen, Clock, Users, Flame, UserCheck, Minimize, LayoutGrid } from 'lucide-react';
import { Zone, Seat, User, StudySession } from '../types';

interface SeatMapProps {
  zone: Zone;
  currentUser: User;
  activeSession: StudySession | null;
  onCheckIn: (zoneId: string, seatNumber: number) => void;
  onCheckOut: () => void;
  onExtend: () => void;
}

export default function SeatMap({
  zone,
  currentUser,
  activeSession,
  onCheckIn,
  onCheckOut,
  onExtend
}: SeatMapProps) {
  const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);

  const handleSeatClick = (seat: Seat) => {
    setSelectedSeat(seat);
  };

  const isMeOccupying = (seat: Seat) => {
    return activeSession && activeSession.zoneId === zone.id && activeSession.seatNumber === seat.number;
  };

  const getSeatStatusClass = (seat: Seat) => {
    if (isMeOccupying(seat)) {
      return 'bg-indigo-600 text-white border-2 border-indigo-400 font-bold shadow-md shadow-indigo-600/40 ring-2 ring-indigo-500/20';
    }
    switch (seat.status) {
      case 'occupied':
        return 'bg-amber-600/20 text-amber-300 border border-amber-500/30 hover:bg-amber-600/30';
      case 'available':
      default:
        return 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-emerald-500/50 hover:bg-emerald-950/10 cursor-pointer';
    }
  };

  const getSeatStatusIcon = (seat: Seat) => {
    if (isMeOccupying(seat)) {
      return <UserCheck className="w-3.5 h-3.5 text-indigo-200" />;
    }
    if (seat.status === 'occupied') {
      return <Flame className="w-3 text-amber-500/80 animate-pulse" />;
    }
    return <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>;
  };

  const total = zone.totalSeats;
  const occupied = zone.seats.filter(s => s.status === 'occupied' || isMeOccupying(s)).length;
  const occupyRate = total > 0 ? Math.round((occupied / total) * 100) : 0;

  const renderBundanLayout = () => {
    // 9 columns (열) and 4 rows (행). AISLE spaces are placed at column index 3 and 7 (0-based).
    // This creates an 11-column grid layout where we have 3 cols, 1 aisle, 3 cols, 1 aisle, and 3 cols.
    const rowsCount = 4;
    const colsCount = 11; // 9 seat columns + 2 aisle columns

    const gridCells = [];
    for (let r = 0; r < rowsCount; r++) {
      for (let c = 0; c < colsCount; c++) {
        if (c === 3 || c === 7) {
          // Aisle (통로/복도)
          gridCells.push({ isAisle: true, key: `aisle-${r}-${c}` });
        } else {
          // Map to actual seat index
          let realCol = c;
          if (c > 7) {
            realCol = c - 2;
          } else if (c > 3) {
            realCol = c - 1;
          }
          const seatNumber = r * 9 + realCol + 1;
          const seat = zone.seats.find(s => s.number === seatNumber);
          gridCells.push({ isAisle: false, seat, key: `seat-${seatNumber}` });
        }
      }
    }

    return (
      <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-[2rem] relative overflow-hidden backdrop-blur-sm">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 rounded-full blur-2xl pointer-events-none"></div>
        
        {/* Board / Instructor platform at the front */}
        <div className="w-full max-w-md mx-auto mb-8">
          <div className="h-2 w-full bg-slate-800 rounded-full shadow-[0_1px_15px_rgba(99,102,241,0.1)] relative">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[9px] font-black text-indigo-400/80 uppercase tracking-widest bg-[#0a0f1e] px-3.5 py-0.5 rounded-full border border-[#1c243d]">
              [ 단상 / 스크린 방향 ]
            </div>
          </div>
        </div>

        {/* Scrollable grid wrapper to prevent overflow on mobile devices */}
        <div className="overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
          <div className="min-w-[680px] grid grid-cols-11 gap-x-2 gap-y-3 px-1">
            {gridCells.map((cell) => {
              if (cell.isAisle) {
                return (
                  <div 
                    key={cell.key} 
                    className="flex items-center justify-center h-14 rounded-xl border border-dashed border-slate-800/20 bg-[#0a0f1e]/10 text-[9px] text-slate-755 font-bold select-none whitespace-nowrap opacity-40 uppercase tracking-widest"
                    style={{ writingMode: 'vertical-rl' }}
                  >
                    통로
                  </div>
                );
              }

              const seat = cell.seat;
              if (!seat) {
                return <div key={cell.key} className="h-14 bg-slate-950/20 rounded-xl" />;
              }

              const mySeat = isMeOccupying(seat);
              return (
                <button
                  key={seat.id}
                  onClick={() => handleSeatClick(seat)}
                  className={`h-14 rounded-xl flex flex-col justify-between p-2.5 transition-all outline-none ${getSeatStatusClass(seat)}`}
                >
                  <div className="flex justify-between w-full items-center">
                    <span className="text-[10px] font-bold font-mono">#{String(seat.number).padStart(2, '0')}</span>
                    {getSeatStatusIcon(seat)}
                  </div>
                  <div className="w-full text-left truncate text-[10px] text-slate-400 mt-1">
                    {mySeat ? (
                      <span className="text-white font-extrabold text-[9px]">이용 중</span>
                    ) : seat.status === 'occupied' ? (
                      <span className="text-amber-400 font-mono text-[9px] truncate block">
                        {seat.occupyingStudentDept || '열공 중'}
                      </span>
                    ) : (
                      <span className="text-emerald-500 font-bold text-[9px]">빈자리</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Classroom bottom details */}
        <div className="mt-4 pt-4 border-t border-slate-800/60 flex flex-wrap justify-between items-center text-[10px] font-bold text-slate-500 px-1 gap-2">
          <span>구조: 3개 분단 (분단당 3열 × 4행 = 총 9열 4행 / 36석)</span>
          <span className="text-indigo-400">※ 통로(Aisle) 공간으로 분단이 명확하게 분리되어 있습니다.</span>
        </div>
      </div>
    );
  };

  // Group seats to mimic tables of 4
  const renderTablesLayout = () => {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
        {Array.from({ length: Math.ceil(zone.seats.length / 4) }).map((_, tableIndex) => {
          const tableSeats = zone.seats.slice(tableIndex * 4, tableIndex * 4 + 4);
          return (
            <div key={tableIndex} className="bg-slate-900/60 border border-slate-800 p-3 rounded-2xl">
              <div className="text-[10px] text-slate-500 font-mono tracking-wider mb-2 text-center uppercase border-b border-slate-800/80 pb-1 flex justify-between px-1">
                <span>TABLE {tableIndex + 1}</span>
                <span className="text-indigo-400 font-semibold">캔디존</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {tableSeats.map((seat) => {
                  const mySeat = isMeOccupying(seat);
                  return (
                    <button
                      key={seat.id}
                      onClick={() => handleSeatClick(seat)}
                      className={`h-14 rounded-xl flex flex-col justify-between p-2 transition-all outline-none ${getSeatStatusClass(seat)}`}
                    >
                      <div className="flex justify-between w-full items-center">
                        <span className="text-[10px] font-bold font-mono">#{String(seat.number).padStart(2, '0')}</span>
                        {getSeatStatusIcon(seat)}
                      </div>
                      <div className="w-full text-left truncate text-[10px] text-slate-400">
                        {mySeat ? (
                          <span className="text-white font-bold">이용 중</span>
                        ) : seat.status === 'occupied' ? (
                          <span className="text-amber-400 font-mono text-[9px] truncate">
                            {seat.occupyingStudentDept || '열공 중'}
                          </span>
                        ) : (
                          <span className="text-emerald-500 font-medium">빈자리</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const handleCheckoutClick = () => {
    onCheckOut();
    setSelectedSeat(null);
  };

  return (
    <div className="space-y-6">
      {/* Zone Header Details Card */}
      <div className="bg-gradient-to-br from-indigo-950/40 via-slate-900 to-slate-900 rounded-3xl p-5 border border-slate-800 relative overflow-hidden">
        <div className="flex justify-between items-start mb-4 relative z-10">
          <div>
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              {zone.buildingName}
            </span>
            <h3 className="text-xl font-black text-white mt-2 tracking-tight">{zone.zoneName}</h3>
          </div>
          <div className="text-right">
            <span className="text-2xl font-black text-indigo-400 font-mono">{occupyRate}%</span>
            <p className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">OCCUPANCY</p>
          </div>
        </div>

        {/* Dynamic occupancy meter */}
        <div className="space-y-1 relative z-10">
          <div className="w-full bg-slate-950 h-3.5 rounded-full overflow-hidden border border-slate-800 p-0.5">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${occupyRate}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className={`h-full rounded-full ${
                occupyRate < 40 
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-400' 
                  : occupyRate < 75 
                    ? 'bg-gradient-to-r from-amber-500 to-amber-400' 
                    : 'bg-gradient-to-r from-red-600 to-red-500'
              }`}
            ></motion.div>
          </div>
          <div className="flex justify-between text-xs text-slate-400 font-mono">
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-indigo-400" /> 
              사용 중: <strong className="text-slate-200">{occupied}석</strong>
            </span>
            <span>전체 {total}석</span>
          </div>
        </div>
      </div>

      {/* Grid view and Status Guide */}
      <div className="space-y-3">
        <div className="flex justify-between items-center px-1 border-b border-slate-900 pb-2">
          <h4 className="text-sm font-bold text-slate-300 flex items-center gap-1.5 animate-fade-in">
            <LayoutGrid className="w-4 h-4 text-indigo-400" /> {zone.id === 'eng-54-102' ? '좌석 배치도 (3분단 배치)' : '좌석 배치도 (테이블형)'}
          </h4>
          <div className="flex items-center gap-3.5 text-[10px] font-semibold text-slate-400">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> 여유
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span> 사용 중
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-indigo-600"></span> 내 좌석
            </div>
          </div>
        </div>

        {/* Render physical table placements */}
        {zone.id === 'eng-54-102' ? renderBundanLayout() : renderTablesLayout()}
      </div>

      {/* Seat detail action sheet bottom drawer */}
      <AnimatePresence>
        {selectedSeat && (
          <>
            {/* Backdrop cover overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedSeat(null)}
              className="fixed inset-0 bg-black z-40"
            />

            {/* Bottom Drawer container */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-slate-900 border-t border-slate-800 rounded-t-3xl shadow-2xl p-6 z-50 pb-8 focus:outline-none"
            >
              {/* Top notch indicator bar */}
              <div className="w-12 h-1 bg-slate-800 rounded-full mx-auto mb-5"></div>

              <div className="flex justify-between items-start mb-4">
                <div>
                  <h5 className="text-xs font-mono font-bold tracking-widest text-indigo-400 uppercase">SEAT CARD</h5>
                  <h4 className="text-2xl font-black text-white flex items-center gap-2">
                    좌석 #{String(selectedSeat.number).padStart(2, '0')}
                  </h4>
                </div>
                <button 
                  onClick={() => setSelectedSeat(null)}
                  className="p-1 px-2 text-xs bg-slate-800 border border-slate-700/80 rounded-lg text-slate-400 hover:text-white"
                >
                  <Minimize className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Informative Body Content based on dynamic seat occupancy */}
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 mb-6 space-y-4">
                {isMeOccupying(selectedSeat) ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-indigo-600 p-2.5 rounded-xl text-white">
                        <BookOpen className="w-5 h-5 animate-pulse" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 font-semibold">이용자 본인</p>
                        <h4 className="text-base font-bold text-white">{currentUser.name} 학우님</h4>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-slate-900 flex justify-between text-xs text-slate-400 font-mono">
                      <span>소속 학과</span>
                      <strong className="text-slate-200">{currentUser.department}</strong>
                    </div>
                  </div>
                ) : selectedSeat.status === 'occupied' ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-amber-500/10 p-2.5 rounded-xl text-amber-500">
                        <Flame className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">현재 이용 중인 전공</p>
                        <h4 className="text-base font-bold text-amber-400">{selectedSeat.occupyingStudentDept || '공개되지 않은 학과'}</h4>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-slate-800/60 flex flex-col gap-1.5 text-xs text-slate-400">
                      <div className="flex justify-between">
                        <span>상태</span>
                        <span className="text-red-400 font-bold">집중 공부 중</span>
                      </div>
                      <div className="flex justify-between font-mono">
                        <span>체크인 시각</span>
                        <span>
                          {selectedSeat.since 
                            ? new Date(selectedSeat.since).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
                            : '방금 전'}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="bg-emerald-500/10 p-2.5 rounded-xl text-emerald-500">
                        <BookOpen className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">현재 즉시 이용 가능</p>
                        <h4 className="text-sm font-bold text-emerald-400">이용 가능 상태 (Available)</h4>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed mt-1">
                      체크인 버튼을 누르시면 학우님의 공부시간 기록이 활성화되며, 열정 포인트 랭킹에 즉시 보너스 점수가 가산됩니다.
                    </p>
                  </div>
                )}
              </div>

              {/* Action buttons footer */}
              <div className="space-y-2">
                {isMeOccupying(selectedSeat) ? (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={onExtend}
                      className="bg-slate-800 border border-slate-700 text-slate-200 py-3.5 px-4 rounded-xl text-sm font-bold hover:bg-slate-750 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Clock className="w-4 h-4 text-indigo-400" /> 이용 연장하기
                    </button>
                    <button
                      onClick={handleCheckoutClick}
                      className="bg-red-950/30 border border-red-500/30 text-red-400 py-3.5 px-4 rounded-xl text-sm font-bold hover:bg-red-950/50 transition-all cursor-pointer"
                    >
                      퇴실 및 반납
                    </button>
                  </div>
                ) : selectedSeat.status === 'occupied' ? (
                  <button
                    disabled
                    className="w-full bg-slate-950 border border-slate-800 text-slate-500 py-3.5 rounded-xl text-sm font-bold opacity-80 cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <ShieldAlert className="w-4.5 h-4.5 text-slate-600" /> 다른 학우가 사용 중인 좌석입니다
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      if (activeSession) {
                        alert('이미 이용 중인 좌석이 존재합니다. 이용 가능한 좌석은 동시에 1석만 점유 가능합니다.');
                        return;
                      }
                      onCheckIn(zone.id, selectedSeat.number);
                      setSelectedSeat(null);
                    }}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-xl text-sm shadow-lg shadow-indigo-600/35 hover:translate-y-[-1px] transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    이 좌석에 입실하기 (Check-in)
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
