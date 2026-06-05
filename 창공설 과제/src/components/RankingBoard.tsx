/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Trophy, Award, BookOpen, Search, Sparkles, School } from 'lucide-react';
import { DepartmentRanking, IndividualRanking, User } from '../types';

interface RankingBoardProps {
  deptRankings: DepartmentRanking[];
  indRankings: IndividualRanking[];
  currentUser: User;
}

export default function RankingBoard({ deptRankings, indRankings, currentUser }: RankingBoardProps) {
  const [activeTab, setActiveTab] = useState<'dept' | 'ind'>('dept');
  const [searchTerm, setSearchTerm] = useState('');

  // Sort departments by points descending
  const sortedDepts = [...deptRankings].sort((a, b) => b.points - a.points);
  // Sort individuals by studyMinutes descending
  const sortedInds = [...indRankings].sort((a, b) => b.studyMinutes - a.studyMinutes);

  const getRankBadgeColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black shadow-lg shadow-amber-400/20';
      case 2:
        return 'bg-gradient-to-r from-slate-300 to-slate-400 text-slate-950 font-black';
      case 3:
        return 'bg-gradient-to-r from-amber-600 to-amber-700 text-white font-black';
      default:
        return 'bg-slate-800 text-slate-400';
    }
  };

  const getRankMedal = (rank: number) => {
    if (rank === 1) return <Trophy className="w-5 h-5 text-amber-400 fill-amber-400" />;
    if (rank === 2) return <Award className="w-5 h-5 text-slate-300 fill-slate-300" />;
    if (rank === 3) return <Award className="w-5 h-5 text-amber-600 fill-amber-600" />;
    return <span className="text-xs font-mono font-black">{rank}</span>;
  };

  const filteredDepts = sortedDepts.filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredInds = sortedInds.filter(i => 
    i.nameMasked.toLowerCase().includes(searchTerm.toLowerCase()) || 
    i.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Maximum points for bar relative width calculations
  const maxDeptPoints = Math.max(...sortedDepts.map(d => d.points), 1);
  const maxIndDuration = Math.max(...sortedInds.map(i => i.studyMinutes), 1);

  return (
    <div className="space-y-6">
      {/* CWNU Trophy Header Card */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/70 to-slate-900 p-5 rounded-3xl border border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex items-center gap-4 relative z-10">
          <div className="bg-amber-400/10 p-3 rounded-2xl border border-amber-400/20 text-amber-400 shrink-0">
            <Trophy className="w-8 h-8 fill-amber-400/20" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white tracking-tight">이번 주 전공별 열정 리더보드</h3>
            <p className="text-xs text-slate-400 mt-1">
              현재 <span className="text-amber-400 font-bold">건설시스템공학과</span>가 가장 뜨겁게 불빛을 밝히고 있습니다! 🔥
            </p>
          </div>
        </div>
      </div>

      {/* Sub tabs switcher */}
      <div className="flex bg-slate-950 p-1.5 rounded-2xl border border-slate-900 shadow-inner">
        <button
          onClick={() => { setActiveTab('dept'); setSearchTerm(''); }}
          className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'dept'
              ? 'bg-slate-900 font-bold text-indigo-400 border border-slate-800 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <School className="w-4 h-4" /> 학과 부문 랭킹
        </button>
        <button
          onClick={() => { setActiveTab('ind'); setSearchTerm(''); }}
          className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'ind'
              ? 'bg-slate-900 font-bold text-indigo-400 border border-slate-800 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-4 h-4" /> 개인 학우 랭킹
        </button>
      </div>

      {/* Search filtration filter inline */}
      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={activeTab === 'dept' ? "학과 이름으로 학과 검색..." : "학우 이름 또는 학과로 검색..."}
          className="w-full bg-slate-900 border border-slate-800/80 focus:border-indigo-500 rounded-xl py-2.5 pl-9 pr-4 text-xs text-slate-100 outline-none transition-all placeholder:text-slate-500 font-medium"
        />
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
          <Search className="w-4 h-4" />
        </div>
      </div>

      {/* Actual Standings List */}
      <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
        {activeTab === 'dept' ? (
          filteredDepts.length > 0 ? (
            filteredDepts.map((dept, index) => {
              const overallRank = sortedDepts.findIndex(d => d.name === dept.name) + 1;
              const isMyDept = currentUser && currentUser.department === dept.name;
              const percentWidth = Math.max((dept.points / maxDeptPoints) * 100, 6);

              return (
                <motion.div
                  key={dept.name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3.5 transition-all ${
                    isMyDept 
                      ? 'bg-indigo-950/20 border-indigo-500/30' 
                      : 'bg-slate-900/40 border-slate-900 hover:border-slate-800 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Rank Badge */}
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${getRankBadgeColor(overallRank)}`}>
                      {getRankMedal(overallRank)}
                    </div>

                    {/* Department name details */}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-slate-100">{dept.name}</span>
                        {isMyDept && (
                          <span className="px-1.5 py-0.5 text-[9px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded font-bold uppercase">
                            MY
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-slate-400 font-medium">활동 학우: {dept.studentCount}명</span>
                        <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                        <span className="text-[10px] text-slate-400 font-mono">누적 {dept.totalHours}시간</span>
                      </div>
                    </div>
                  </div>

                  {/* Visual power metrics with precise layout */}
                  <div className="text-right shrink-0">
                    <span className="text-sm font-black text-indigo-400 font-mono">{dept.points.toLocaleString()} <span className="text-[10px] text-slate-500 font-bold">PTS</span></span>
                    {/* Tiny visual progress representation bar */}
                    <div className="w-24 bg-slate-950 h-1.5 rounded-full mt-1.5 overflow-hidden border border-slate-800">
                      <div 
                        className={`h-full rounded-full ${overallRank === 1 ? 'bg-amber-400' : isMyDept ? 'bg-indigo-500' : 'bg-slate-500'}`}
                        style={{ width: `${percentWidth}%` }}
                      ></div>
                    </div>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="text-center py-10 bg-slate-950 rounded-2xl border border-slate-900">
              <p className="text-xs text-slate-500">검색 조건에 맞는 학과가 존재하지 않습니다.</p>
            </div>
          )
        ) : (
          filteredInds.length > 0 ? (
            filteredInds.map((ind, index) => {
              const overallRank = sortedInds.findIndex(i => i.nameMasked === ind.nameMasked && i.department === ind.department) + 1;
              const isMe = currentUser && currentUser.name === ind.nameMasked.replace('*', '') && currentUser.department === ind.department;
              const minutesSpent = ind.studyMinutes;
              const hoursFormatted = (minutesSpent / 60).toFixed(1);

              return (
                <motion.div
                  key={`${ind.nameMasked}-${index}`}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3.5 transition-all ${
                    isMe
                      ? 'bg-indigo-950/20 border-indigo-500/30' 
                      : 'bg-slate-900/40 border-slate-900 hover:border-slate-800 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {/* Rank Badge */}
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${getRankBadgeColor(overallRank)}`}>
                      {getRankMedal(overallRank)}
                    </div>

                    {/* Studier name details */}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-slate-100">{ind.nameMasked}</span>
                        <span className="text-[10px] text-slate-400">({ind.studentIdMasked})</span>
                        {isMe && (
                          <span className="px-1.5 py-0.5 text-[9px] bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded font-extrabold uppercase">
                            나
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">{ind.department}</p>
                    </div>
                  </div>

                  {/* Visual hours metric */}
                  <div className="text-right shrink-0">
                    <span className="text-sm font-mono font-bold text-slate-100">{hoursFormatted} <span className="text-[10px] text-slate-500 font-bold">HOUR</span></span>
                    <p className="text-[9px] text-indigo-400/80 font-bold mt-0.5">{minutesSpent}분 집중</p>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="text-center py-10 bg-slate-950 rounded-2xl border border-slate-900">
              <p className="text-xs text-slate-500">검색 조건에 맞는 학우가 존재하지 않습니다.</p>
            </div>
          )
        )}
      </div>

      {/* Gamification footer banner */}
      <div className="p-4 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl flex items-center gap-3.5">
        <Sparkles className="w-5 h-5 text-indigo-400 shrink-0" />
        <p className="text-[11px] text-slate-400 leading-relaxed font-semibold">
          <strong className="text-indigo-300">열정 포인트 가이드:</strong> 좌석 체크인 1회당 <strong className="text-white">+10 PTS</strong> 및 입실 유지 상태 10분당 <strong className="text-white">+5 PTS</strong>가 소속 학과의 점수로 자동 보탬됩니다!
        </p>
      </div>
    </div>
  );
}
