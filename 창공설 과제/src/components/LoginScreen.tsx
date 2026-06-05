/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ScanEye, GraduationCap, ArrowRight, ShieldCheck, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { CWNU_DEPARTMENTS } from '../data/mockData';

interface LoginScreenProps {
  onLogin: (studentId: string, name: string, department: string) => void;
}

function getDepartmentFromStudentId(studentId: string): string {
  const trimmed = studentId.trim();
  if (!trimmed) return CWNU_DEPARTMENTS[0];
  
  // Specific mock student ID overloads for compatibility/demonstration
  if (trimmed === '20210214' || trimmed === '20233246') return '스마트그린공학부 (건설시스템공학전공)';
  if (trimmed === '20230554') return '컴퓨터공학과';

  // Fallback: Deterministic assignment from student ID string
  let hash = 0;
  for (let i = 0; i < trimmed.length; i++) {
    hash = trimmed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % CWNU_DEPARTMENTS.length;
  return CWNU_DEPARTMENTS[index];
}

function getNameFromStudentId(studentId: string): string {
  const trimmed = studentId.trim();
  if (!trimmed) return '창학이';
  if (trimmed === '20210214') return '이창원';
  if (trimmed === '20233246') return '이찬근';
  if (trimmed === '20230554') return '박지은';

  // Deterministically generate a neat Korean name based on studentId hash
  let hash = 0;
  for (let i = 0; i < trimmed.length; i++) {
    hash = trimmed.charCodeAt(i) + ((hash << 5) - hash);
  }
  hash = Math.abs(hash);

  const firstNames = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임'];
  const middleNames = ['서', '민', '예', '지', '도', '수', '하', '준', '동', '주', '승'];
  const lastNames = ['우', '준', '아', '연', '혁', '호', '윤', '진', '현', '원', '혜'];

  const f = firstNames[hash % firstNames.length];
  const m = middleNames[(hash >> 1) % middleNames.length];
  const l = lastNames[(hash >> 3) % lastNames.length];

  return `${f}${m}${l}`;
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [saveId, setSaveId] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Load pre-saved credentials if any
    const savedStudentId = localStorage.getItem('savedId');
    if (savedStudentId) {
      setStudentId(savedStudentId);
      setSaveId(true);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || studentId.trim().length < 4) {
      setError('올바른 학번(최소 4자리)을 입력해 주세요.');
      return;
    }
    
    if (studentId.trim() === '20233246' && password !== 'ckddnjseo0918!') {
      setError('통합 인증 비밀번호가 일치하지 않습니다.');
      return;
    }
    setError('');

    const assignedDept = getDepartmentFromStudentId(studentId);
    const assignedName = getNameFromStudentId(studentId);

    // Save state if requested
    if (saveId) {
      localStorage.setItem('savedId', studentId.trim());
    } else {
      localStorage.removeItem('savedId');
    }

    onLogin(studentId.trim(), assignedName, assignedDept);
  };

  const handleQuickLogin = (id: string) => {
    setStudentId(id);
    if (id === '20233246') {
      setPassword('ckddnjseo0918!');
    } else {
      setPassword('••••••••');
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-12 bg-[#0a0f1e]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-[#161d31] border border-[#1c243d] rounded-[2rem] p-7 md:p-9 shadow-2xl relative overflow-hidden"
      >
        {/* Glow Effects */}
        <div className="absolute -top-16 -right-16 w-32 h-32 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none"></div>
 
        {/* Logo Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center bg-gradient-to-tr from-indigo-700 to-indigo-500 p-4 rounded-2xl text-white mb-3 shadow-xl shadow-indigo-600/25">
            <ScanEye className="w-8 h-8 animate-pulse" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center justify-center gap-2">
            CWNU-Zari <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">Bento V2</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1.5">국립창원대학교 스마트 캠퍼스 종합 인증</p>
          <div className="h-[2px] w-12 bg-gradient-to-r from-indigo-505 to-indigo-500/30 mx-auto mt-4 rounded-full"></div>
        </div>
 
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5 p-3.5 bg-red-950/40 border border-red-500/30 text-red-300 text-xs rounded-2xl flex items-center gap-2"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0"></span>
            {error}
          </motion.div>
        )}
 
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Student ID */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 ml-1">와글 아이디 (학번)</label>
            <div className="relative">
              <input 
                type="text" 
                value={studentId} 
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="20210452" 
                className="w-full bg-[#0a0f1e]/80 border border-[#1c243d] focus:border-indigo-500 rounded-2xl p-4 pl-11 text-sm text-slate-100 outline-none transition-all placeholder:text-slate-600"
                required
              />
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                <GraduationCap className="w-4.5 h-4.5" />
              </div>
            </div>
          </div>
 
          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5 ml-1">비밀번호</label>
            <div className="relative">
              <input 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                placeholder="와글 통합인증 비밀번호" 
                className="w-full bg-[#0a0f1e]/80 border border-[#1c243d] focus:border-indigo-500 rounded-2xl p-4 pl-11 text-sm text-slate-100 outline-none transition-all placeholder:text-slate-600"
              />
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                <ShieldCheck className="w-4.5 h-4.5" />
              </div>
            </div>
          </div>
 
          {/* Save ID Toggle */}
          <div className="flex items-center justify-between pt-1 pb-2">
            <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none">
              <input 
                type="checkbox" 
                checked={saveId} 
                onChange={(e) => setSaveId(e.target.checked)}
                className="rounded border-[#1c243d] bg-[#0a0f1e] text-indigo-600 focus:ring-0 focus:ring-offset-0 w-4 h-4 accent-indigo-600"
              />
              아이디 및 개인 정보 저장
            </label>
            <span className="text-xs text-slate-500 flex items-center gap-1 cursor-help hover:text-slate-400">
              <HelpCircle className="w-3.5 h-3.5" /> 비밀번호 보안인증됨
            </span>
          </div>
 
          {/* Submit Button */}
          <button 
            type="submit" 
            className="w-full bg-indigo-650 hover:bg-indigo-600 bg-indigo-600 text-white font-bold py-4 px-4 rounded-2xl shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 hover:translate-y-[-1px] transition-all cursor-pointer"
          >
            포탈 통합 로그인하기
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
 
        {/* Prefilled Test Account Guidelines */}
        <div className="mt-8 pt-6 border-t border-[#1c243d]/60">
          <p className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider mb-2.5">체험용 빠른 선택 로그인</p>
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={() => handleQuickLogin('20233246')}
              className="px-3.5 py-3 bg-[#0a0f1e] border border-[#1c243d] hover:border-indigo-500/50 hover:bg-indigo-950/20 text-left rounded-xl text-[11px] transition-all cursor-pointer group"
            >
              <div className="font-semibold text-slate-300 group-hover:text-indigo-400">이찬근 (건설시스템)</div>
              <div className="text-slate-500">학번: 20233246</div>
            </button>
            <button 
              onClick={() => handleQuickLogin('20230554')}
              className="px-3.5 py-3 bg-[#0a0f1e] border border-[#1c243d] hover:border-indigo-500/50 hover:bg-indigo-950/20 text-left rounded-xl text-[11px] transition-all cursor-pointer group"
            >
              <div className="font-semibold text-slate-300 group-hover:text-indigo-400">박지은 (컴공)</div>
              <div className="text-slate-500">학번: 20230554</div>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
