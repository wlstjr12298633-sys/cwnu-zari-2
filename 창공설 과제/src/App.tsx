/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  ScanEye, 
  LayoutDashboard, 
  Trophy, 
  User as UserIcon, 
  LogOut, 
  Clock, 
  Sparkles, 
  Bell, 
  CheckCircle2, 
  BookOpen, 
  Flame, 
  GraduationCap, 
  MessageSquare,
  Volume2,
  Lock,
  ChevronRight,
  MonitorPlay,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Zone, DepartmentRanking, IndividualRanking, StudySession, LiveNotification } from './types';
import { INITIAL_ZONES, INITIAL_DEPT_RANKINGS, INITIAL_IND_RANKINGS, CWNU_DEPARTMENTS, CAMPUS_TIPS } from './data/mockData';
import LoginScreen from './components/LoginScreen';
import SeatMap from './components/SeatMap';
import RankingBoard from './components/RankingBoard';
import SimulatorHUD from './components/SimulatorHUD';

export default function App() {
  // State 1: Current Logged In User
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // State 2: App navigation tabs ('seat' | 'rank' | 'info')
  const [activeTab, setActiveTab] = useState<'seat' | 'rank' | 'info'>('seat');

  // State 3: Selected Building & Active Zone ID for the seat layout view
  const [selectedBuilding, setSelectedBuilding] = useState<string>('전체');
  const [activeZoneId, setActiveZoneId] = useState<string>('lib-candy-a');
  const [hasEnteredZone, setHasEnteredZone] = useState<boolean>(false);

  // State 4: Master interactive variables
  const [zones, setZones] = useState<Zone[]>(INITIAL_ZONES);
  const [deptRankings, setDeptRankings] = useState<DepartmentRanking[]>(INITIAL_DEPT_RANKINGS);
  const [indRankings, setIndRankings] = useState<IndividualRanking[]>(INITIAL_IND_RANKINGS);
  
  // State 5: Active Study Session of the user
  const [activeSession, setActiveSession] = useState<StudySession | null>(null);

  // State 6: Live Dynamic Alerts & Toast Notifications
  const [notifications, setNotifications] = useState<LiveNotification[]>([]);
  const [currentToast, setCurrentToast] = useState<LiveNotification | null>(null);

  // State 7: Simulator Controls
  const [isSpedUp, setIsSpedUp] = useState<boolean>(false);
  const [isDensityActive, setIsDensityActive] = useState<boolean>(true);

  // State 8: Live Campus Tip index rotating every 15s
  const [currentTipIndex, setCurrentTipIndex] = useState<number>(0);

  // State 9: Custom profile features
  const [focusMode, setFocusMode] = useState<boolean>(false);
  const [preventAutoCheckout, setPreventAutoCheckout] = useState<boolean>(true);
  const [soundGuided, setSoundGuided] = useState<boolean>(false);

  // Cumulative student session stats tracker stored in localStorage
  const [totalStudySeconds, setTotalStudySeconds] = useState<number>(() => {
    return Number(localStorage.getItem('cwnu_accumulated_seconds') || '0');
  });
  const [completedSessionsCount, setCompletedSessionsCount] = useState<number>(() => {
    return Number(localStorage.getItem('cwnu_sessions_count') || '0');
  });

  // Load User from localStorage on Mount
  useEffect(() => {
    const cachedUser = localStorage.getItem('cwnu_user');
    const cachedSession = localStorage.getItem('cwnu_active_session');
    
    if (cachedUser) {
      try {
        const parsed = JSON.parse(cachedUser);
        setCurrentUser(parsed);
      } catch (e) {
        console.error("Failed to parse cached user", e);
      }
    }
    
    if (cachedSession) {
      try {
        const parsed = JSON.parse(cachedSession);
        setActiveSession(parsed);
      } catch (e) {
        console.error("Failed to parse active session", e);
      }
    }

    // Insert welcome notification
    pushNotification('CWNU-Zari 시스템이 구동되었습니다. 스마트 좌석 현황을 확인해 보세요.', 'info');
  }, []);

  // Sync total cumulative study seconds to localStorage
  useEffect(() => {
    localStorage.setItem('cwnu_accumulated_seconds', String(totalStudySeconds));
  }, [totalStudySeconds]);

  useEffect(() => {
    localStorage.setItem('cwnu_sessions_count', String(completedSessionsCount));
  }, [completedSessionsCount]);

  // Rotates campus tips
  useEffect(() => {
    const tipInterval = setInterval(() => {
      setCurrentTipIndex((prev) => (prev + 1) % CAMPUS_TIPS.length);
    }, 12000);
    return () => clearInterval(tipInterval);
  }, []);

  // Dynamic live updates timer for Active User Sessions
  useEffect(() => {
    const timer = setInterval(() => {
      if (activeSession) {
        // Increment session elapsed time
        const multiplier = isSpedUp ? 60 : 1; // 1s = 1 minute if accelerated
        const newSeconds = activeSession.elapsedSeconds + multiplier;
        
        setActiveSession((prev) => {
          if (!prev) return null;
          const updated = {
            ...prev,
            elapsedSeconds: newSeconds
          };
          localStorage.setItem('cwnu_active_session', JSON.stringify(updated));
          return updated;
        });

        // Add to total cumulative study seconds
        setTotalStudySeconds((prev) => prev + multiplier);

        // Periodically boost user department rankings and individual points in real time!
        // Every 1 min (60 seconds counted) adds 1 point
        if (currentUser) {
          const pointsEarned = Number((multiplier / 10).toFixed(0)) || 1;
          
          setDeptRankings((prevRankings) => 
            prevRankings.map((dept) => {
              if (dept.name === currentUser.department) {
                return {
                  ...dept,
                  points: dept.points + pointsEarned,
                  totalHours: Number((dept.totalHours + (multiplier / 3600)).toFixed(1))
                };
              }
              return dept;
            })
          );

          // Update user's listing inside the individual leaderboards
          setIndRankings((prevInd) => {
            const maskedName = currentUser.name.length > 2 
              ? `${currentUser.name[0]}*${currentUser.name[currentUser.name.length - 1]}` 
              : `${currentUser.name[0]}*`;
            const maskedId = `${currentUser.studentId.substring(0, 4)}****`;
            
            const exists = prevInd.some((item) => item.nameMasked === maskedName && item.department === currentUser.department);
            
            if (exists) {
              return prevInd.map((item) => {
                if (item.nameMasked === maskedName && item.department === currentUser.department) {
                  return {
                    ...item,
                    studyMinutes: item.studyMinutes + Math.round(multiplier / 60) || 1
                  };
                }
                return item;
              });
            } else {
              // Add student to ranking list
              return [
                ...prevInd,
                {
                  studentIdMasked: maskedId,
                  nameMasked: maskedName,
                  department: currentUser.department,
                  studyMinutes: Math.round(multiplier / 60) || 1,
                  rank: prevInd.length + 1
                }
              ];
            }
          });
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [activeSession, isSpedUp, currentUser]);

  // Dynamic Campus Traffic Simulation (Random Check-ins and Check-outs)
  useEffect(() => {
    if (!isDensityActive) return;

    const simulationTick = setInterval(() => {
      // Pick random zone
      const randomZoneIndex = Math.floor(Math.random() * zones.length);
      const zoneToModify = zones[randomZoneIndex];

      // Clone zones
      setZones((prevZones) => {
        return prevZones.map((z, idx) => {
          if (idx !== randomZoneIndex) return z;

          // Clone seats
          const updatedSeats = z.seats.map((seat) => {
            // Do not kick out or modify active user seat!
            const isUserSeat = activeSession && activeSession.zoneId === z.id && activeSession.seatNumber === seat.number;
            if (isUserSeat) return seat;

            const roll = Math.random();
            // 8% chance to fill an empty seat
            if (seat.status === 'available' && roll < 0.08) {
              const randomDept = CWNU_DEPARTMENTS[Math.floor(Math.random() * CWNU_DEPARTMENTS.length)];
              const randomId = `2024${Math.floor(1000 + Math.random() * 8999)}`;
              
              // Generate live announcement notification
              if (Math.random() < 0.3) {
                pushNotification(`${randomDept} 학우가 ${z.buildingName} ${z.zoneName.split(' ')[0]} #${seat.number}번에 체크인했습니다.`, 'checkin');
              }

              return {
                ...seat,
                status: 'occupied',
                occupyingStudentId: randomId,
                occupyingStudentDept: randomDept,
                since: new Date().toISOString()
              };
            }
            // 8% chance to free an occupied seat
            if (seat.status === 'occupied' && roll < 0.08) {
              if (Math.random() < 0.3 && seat.occupyingStudentDept) {
                pushNotification(`${seat.occupyingStudentDept} 학우가 자리 #${seat.number} 이용 종료 후 퇴실했습니다.`, 'checkout');
              }
              return {
                ...seat,
                status: 'available',
                occupyingStudentId: undefined,
                occupyingStudentDept: undefined,
                since: undefined
              };
            }

            return seat;
          });

          const usedCount = updatedSeats.filter(s => s.status === 'occupied' || (activeSession && activeSession.zoneId === z.id && activeSession.seatNumber === s.number)).length;

          return {
            ...z,
            seats: updatedSeats,
            usedSeats: usedCount
          };
        });
      });

    }, 7000);

    return () => clearInterval(simulationTick);
  }, [isDensityActive, zones, activeSession]);

  // Utility to push notifications & display visual alert toast overlays
  const pushNotification = (message: string, type: 'info' | 'checkin' | 'checkout' | 'ranking') => {
    const newAlert: LiveNotification = {
      id: `alert-${Date.now()}-${Math.random()}`,
      message,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type
    };

    setNotifications((prev) => [newAlert, ...prev].slice(0, 40));
    
    // Set as the active sliding overlay toast
    setCurrentToast(newAlert);
  };

  // UI Toast autohide
  useEffect(() => {
    if (currentToast) {
      const dismiss = setTimeout(() => {
        setCurrentToast(null);
      }, 5000);
      return () => clearTimeout(dismiss);
    }
  }, [currentToast]);

  // Handlers
  const handleLogin = (studentId: string, name: string, department: string) => {
    const newUser: User = {
      studentId,
      name,
      department,
      isLoggedIn: true
    };
    setCurrentUser(newUser);
    localStorage.setItem('cwnu_user', JSON.stringify(newUser));
    pushNotification(`${name} 학우님, 반갑습니다! CWNU-Zari 스마트 인증이 확인되었습니다.`, 'info');
  };

  const handleLogout = () => {
    // If has active booking, check out first
    if (activeSession) {
      handleCheckOut();
    }
    setCurrentUser(null);
    localStorage.removeItem('cwnu_user');
    localStorage.removeItem('cwnu_active_session');
    pushNotification('통합로그인 세션이 종료되었습니다.', 'info');
  };

  const handleCheckIn = (zoneId: string, seatNumber: number) => {
    if (!currentUser) return;
    
    const zone = zones.find(z => z.id === zoneId);
    if (!zone) return;

    const newSession: StudySession = {
      seatId: `${zoneId}-${seatNumber}`,
      zoneId,
      buildingName: zone.buildingName,
      zoneName: zone.zoneName,
      seatNumber,
      startedAt: new Date().toISOString(),
      elapsedSeconds: 0
    };

    // Update seating structures immediately
    setZones((prevZones) => 
      prevZones.map((z) => {
        if (z.id !== zoneId) return z;
        return {
          ...z,
          seats: z.seats.map((s) => {
            if (s.number === seatNumber) {
              return {
                ...s,
                status: 'reserved-by-me',
                occupyingStudentId: currentUser.studentId,
                occupyingStudentDept: currentUser.department,
                since: new Date().toISOString()
              };
            }
            return s;
          }),
          usedSeats: z.usedSeats + 1
        };
      })
    );

    setActiveSession(newSession);
    localStorage.setItem('cwnu_active_session', JSON.stringify(newSession));

    // Boost department ranking score on checkin immediately
    setDeptRankings(prev => 
      prev.map(dept => {
        if (dept.name === currentUser.department) {
          return {
            ...dept,
            points: dept.points + 20 // Instant action bonus points
          };
        }
        return dept;
      })
    );

    pushNotification(`${currentUser.name} 학우님이 ${zone.buildingName} ${zone.zoneName.split(' ')[0]} #${seatNumber} 좌석에 체크인했습니다.`, 'checkin');
  };

  const handleCheckOut = () => {
    if (!activeSession) return;

    const { zoneId, seatNumber } = activeSession;

    // Reset seat status
    setZones((prevZones) => 
      prevZones.map((z) => {
        if (z.id !== zoneId) return z;
        return {
          ...z,
          seats: z.seats.map((s) => {
            if (s.number === seatNumber) {
              return {
                ...s,
                status: 'available',
                occupyingStudentId: undefined,
                occupyingStudentDept: undefined,
                since: undefined
              };
            }
            return s;
          }),
          usedSeats: Math.max(0, z.usedSeats - 1)
        };
      })
    );

    // Track statistics increment
    setCompletedSessionsCount((prev) => prev + 1);

    pushNotification(`이용하시던 [${activeSession.buildingName} #${seatNumber}] 좌석이 정상 반납되었습니다.`, 'checkout');
    
    setActiveSession(null);
    localStorage.removeItem('cwnu_active_session');
  };

  const handleExtend = () => {
    pushNotification('점유 이용 시간이 성공적으로 +120분 추가 연장되었습니다.', 'info');
  };

  // Simulator Triggers
  const injectRandomNotification = () => {
    const randomDept = CWNU_DEPARTMENTS[Math.floor(Math.random() * CWNU_DEPARTMENTS.length)];
    const randomZone = INITIAL_ZONES[Math.floor(Math.random() * INITIAL_ZONES.length)];
    const randomSeat = Math.floor(1 + Math.random() * (randomZone.totalSeats - 1));
    pushNotification(`[가상] ${randomDept} 우수 학우가 캠퍼스 스페이스에 합류했습니다! (#${randomSeat} 착석)`, 'ranking');
  };

  const resetAllSimulation = () => {
    // End active session first
    if (activeSession) {
      handleCheckOut();
    }
    setZones(INITIAL_ZONES);
    setDeptRankings(INITIAL_DEPT_RANKINGS);
    setIndRankings(INITIAL_IND_RANKINGS);
    setNotifications([]);
    pushNotification('가상 캠퍼스 시뮬레이터 좌석 기록이 완벽하게 초기화되었습니다.', 'info');
  };

  // Filter zones by building selection tab
  const filteredZones = selectedBuilding === '전체' 
    ? zones 
    : selectedBuilding === '도서관'
      ? zones.filter(z => z.buildingName === '도서관')
      : selectedBuilding === '공대 54호관'
        ? zones.filter(z => z.buildingName === '공대 54호관')
        : zones.filter(z => z.buildingName.includes(selectedBuilding));

  // Find Currently Active Zone entity
  const currentActiveZone = zones.find(z => z.id === activeZoneId) || zones[0];

  // List of building search filter tags for scroll headers
  const buildingFilterTags = ['전체', '도서관', '공대 54호관'];

  // Global total campus occupancy calculations
  const totalCampusSeats = zones.reduce((acc, z) => acc + z.totalSeats, 0);
  const totalCampusUsed = zones.reduce((acc, z) => acc + z.usedSeats, 0);
  const totalCampusRate = Math.round((totalCampusUsed / totalCampusSeats) * 100);

  const getCampusDensityLabel = (rate: number) => {
    if (rate < 35) return { text: '여유', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' };
    if (rate < 70) return { text: '보통', color: 'text-amber-400 bg-amber-400/10 border-amber-500/20' };
    return { text: '혼잡', color: 'text-red-400 bg-red-400/10 border-red-500/20' };
  };

  const densityLabel = getCampusDensityLabel(totalCampusRate);

  // Time formatter helpers
  const formatTime = (totalSecs: number) => {
    const hours = Math.floor(totalSecs / 3600);
    const minutes = Math.floor((totalSecs % 3600) / 60);
    const seconds = totalSecs % 60;
    return `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
  };

  // If user is not authenticated yet, render login screen view
  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="bg-[#0a0f1e] text-slate-100 min-h-screen pb-24 md:pb-8 flex flex-col font-sans">
      
      {/* Floating Interactive Dev Simulator Dashboard */}
      <SimulatorHUD 
        onSpeedUpToggle={() => setIsSpedUp(!isSpedUp)}
        isSpedUp={isSpedUp}
        onInjectNotification={injectRandomNotification}
        onToggleDensity={() => setIsDensityActive(!isDensityActive)}
        isDensityActive={isDensityActive}
        onResetSimulation={resetAllSimulation}
      />

      {/* Primary Sticky Top Bar Grid Header */}
      <header className="bg-[#161d31]/85 backdrop-blur-xl sticky top-0 z-40 border-b border-[#1c243d]/80 px-4 py-4 shadow-md shadow-black/10">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-tr from-indigo-700 to-indigo-500 p-2.5 rounded-2xl text-white shadow-lg shadow-indigo-600/25">
              <ScanEye className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h1 className="text-base font-black tracking-tight text-white flex items-center gap-1.5">
                CWNU-Zari
                {isSpedUp && (
                  <span className="text-[10px] bg-amber-500/25 text-amber-300 border border-amber-500/30 px-1.5 rounded-lg font-black font-mono animate-pulse">
                    SPEED +60X
                  </span>
                )}
              </h1>
              <p className="text-[9px] text-indigo-400 font-extrabold tracking-wider">실시간 캠퍼스 점유 분석기</p>
            </div>
          </div>

          {/* Quick Active session widget indicator */}
          {activeSession ? (
            <div className="flex items-center gap-2 px-3 py-2 bg-indigo-505/10 border border-indigo-500/20 rounded-2xl">
              <span className="w-2 h-2 bg-indigo-500 rounded-full animate-ping"></span>
              <span className="text-[10px] font-bold font-mono text-indigo-300">
                #{activeSession.seatNumber} 이용 중
              </span>
            </div>
          ) : (
            <div className="text-[10px] text-slate-400 font-semibold bg-[#1c243d] px-2.5 py-1.5 rounded-xl border border-slate-800">
              미선택 상태
            </div>
          )}
        </div>
      </header>

      {/* Main Container Wrapper Layout */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 lg:p-8 space-y-6">
        
        {/* Persistent Micro Status Tips Marquee */}
        <div className="bg-[#161d31] border border-[#1c243d]/80 px-5 py-3 rounded-[1.5rem] flex items-center gap-2 text-[11px] text-slate-400 overflow-hidden min-h-[44px] shadow-lg shadow-[#040814]/30">
          <span className="font-extrabold text-indigo-400 shrink-0 flex items-center gap-1.5 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded-lg">
            <Volume2 className="w-3.5 h-3.5" /> 알림
          </span>
          <AnimatePresence mode="wait">
            <motion.p
              key={currentTipIndex}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="text-slate-300 truncate font-semibold"
            >
              {CAMPUS_TIPS[currentTipIndex]}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Global Dashboard Navigation Bar Switcher (Modern Header pill layout) */}
        <div className="flex bg-[#161d31] p-1.5 rounded-3xl border border-[#1c243d] shadow-2xl shadow-[#040814]/35">
          <button 
            onClick={() => setActiveTab('seat')} 
            className={`flex-1 py-3.5 text-xs font-bold rounded-2xl transition-all cursor-pointer flex gap-1.5 justify-center items-center ${
              activeTab === 'seat' 
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/35' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" /> 실시간 좌석현황
          </button>
          
          <button 
            onClick={() => setActiveTab('rank')} 
            className={`flex-1 py-3.5 text-xs font-bold rounded-2xl transition-all cursor-pointer flex gap-1.5 justify-center items-center ${
              activeTab === 'rank' 
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/35' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Trophy className="w-4 h-4" /> 열정 리더보드
          </button>
          
          <button 
            onClick={() => setActiveTab('info')} 
            className={`flex-1 py-3.5 text-xs font-bold rounded-2xl transition-all cursor-pointer flex gap-1.5 justify-center items-center ${
              activeTab === 'info' 
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/35' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <UserIcon className="w-4 h-4" /> 마이 캠퍼스
          </button>
        </div>

        {/* Outer Bento Grid Arrangement */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT COLUMN: Main Active Panel Content (col-span-8) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="min-h-[50vh]">
              {activeTab === 'seat' && (
                <div className="space-y-6">
                  
                  {!hasEnteredZone ? (
                    <>
                      {/* Modern Welcoming Greeting Banner */}
                      <div className="bg-gradient-to-r from-[#161d31] via-[#1c243d] to-[#161d31] p-6 rounded-[2rem] border border-[#1c243d]/85 shadow-lg shadow-black/10 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-550/10 rounded-full blur-2xl pointer-events-none"></div>
                        <h2 className="text-lg font-black text-white flex items-center gap-2">
                           반갑습니다, {currentUser.name} 학우님! 👋
                        </h2>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                           원하시는 학습 구역과 좌석을 클릭하여 체크인을 완료해 주세요. 열정 시간 기록이 즉시 카운트됩니다.
                        </p>
                      </div>

                      {/* Building selector category filters */}
                      <div className="space-y-3 bg-[#161d31]/95 p-6 rounded-[2rem] border border-[#1c243d] shadow-xl">
                        <h3 className="text-xs font-black text-indigo-400 uppercase tracking-widest pl-1">건물 그룹 선택</h3>
                        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                          {buildingFilterTags.map((bName) => (
                            <button
                              key={bName}
                              onClick={() => {
                                setSelectedBuilding(bName);
                                const matched = bName === '전체' 
                                  ? zones 
                                  : bName === '도서관'
                                    ? zones.filter(z => z.buildingName === '도서관')
                                    : bName === '공대 54호관'
                                      ? zones.filter(z => z.buildingName === '공대 54호관')
                                      : zones.filter(z => z.buildingName.includes(bName));
                                if (matched.length > 0) {
                                  setActiveZoneId(matched[0].id);
                                }
                              }}
                              className={`px-4.5 py-2.5 rounded-2xl text-xs font-black shrink-0 transition-all cursor-pointer ${
                                selectedBuilding === bName
                                  ? 'bg-indigo-600 text-white border border-indigo-500 shadow-md shadow-indigo-600/30'
                                  : 'bg-[#0a0f1e]/80 text-slate-400 border border-[#1c243d] hover:border-slate-750 hover:text-slate-200'
                              }`}
                            >
                              {bName}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Matched Zones selection tabs */}
                      <div className="space-y-4 bg-[#161d31]/95 p-6 rounded-[2rem] border border-[#1c243d] shadow-xl">
                        <h4 className="text-xs font-black text-indigo-400 uppercase tracking-widest pl-1">세부 구역 요약 및 현황</h4>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          {filteredZones.map((zObj) => {
                            const matchedActive = activeZoneId === zObj.id;
                            const percentUsed = Math.round((zObj.usedSeats / zObj.totalSeats) * 100);
                            return (
                              <button
                                key={zObj.id}
                                onClick={() => {
                                  setActiveZoneId(zObj.id);
                                  setHasEnteredZone(true);
                                }}
                                className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${
                                  matchedActive
                                    ? 'bg-[#1c243d] border-indigo-500 shadow-xl shadow-indigo-505/10'
                                    : 'bg-[#0a0f1e]/40 border-[#1c243d]/80 hover:border-slate-700/80 hover:bg-[#0a0f1e]/70'
                                }`}
                              >
                                <div className="flex justify-between items-start mb-2.5">
                                  <div>
                                    <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">{zObj.buildingName}</span>
                                    <h5 className="text-sm font-extrabold text-white mt-0.5">{zObj.zoneName.split(' ')[0]}</h5>
                                  </div>
                                  <span className={`text-xs font-mono font-black ${percentUsed > 75 ? 'text-red-400' : percentUsed > 40 ? 'text-amber-400' : 'text-emerald-400'}`}>
                                    {percentUsed}%
                                  </span>
                                </div>

                                {/* Progress Meter bar */}
                                <div className="w-full bg-[#0a0f1e]/80 h-2.5 rounded-full overflow-hidden border border-[#1c243d]/60 p-[1px] mb-1.5">
                                  <div 
                                    className={`h-full rounded-full transition-all duration-500 ${percentUsed > 75 ? 'bg-gradient-to-r from-red-600 to-red-500' : percentUsed > 40 ? 'bg-gradient-to-r from-amber-500 to-amber-400' : 'bg-gradient-to-r from-emerald-500 to-emerald-400'}`}
                                    style={{ width: `${percentUsed}%` }}
                                  ></div>
                                </div>

                                <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold mt-1">
                                  <span>점유: {zObj.usedSeats} / {zObj.totalSeats}석</span>
                                  <span className="text-indigo-400 font-extrabold">조회하기 →</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-4">
                      {/* Back button header layout */}
                      <div className="flex items-center justify-between bg-[#161d31] p-4 rounded-2xl border border-[#1c243d] shadow-md">
                        <button
                          onClick={() => setHasEnteredZone(false)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0a0f1e]/80 border border-[#1c243d] text-xs font-bold text-slate-300 hover:text-white hover:border-indigo-500/50 transition-all cursor-pointer"
                        >
                          <ArrowLeft className="w-4 h-4 text-indigo-400" /> 목록으로 돌아가기
                        </button>
                        <span className="text-xs font-semibold text-slate-400">
                          선택 구역: <strong className="text-indigo-300">{currentActiveZone.buildingName} / {currentActiveZone.zoneName}</strong>
                        </span>
                      </div>

                      {/* Seating physical matrix layouts */}
                      <div className="pt-1">
                        <SeatMap
                          zone={currentActiveZone}
                          currentUser={currentUser}
                          activeSession={activeSession}
                          onCheckIn={handleCheckIn}
                          onCheckOut={handleCheckOut}
                          onExtend={handleExtend}
                        />
                      </div>
                    </div>
                  )}

                </div>
              )}

          {activeTab === 'rank' && (
            <RankingBoard
              deptRankings={deptRankings}
              indRankings={indRankings}
              currentUser={currentUser}
            />
          )}

          {activeTab === 'info' && (
            <div className="space-y-6">
              {/* Profile Card Header detailed */}
              <div className="bg-gradient-to-r from-slate-900 to-indigo-950/40 border border-slate-800 p-5 rounded-3xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
                
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-xl font-black shadow-lg shadow-indigo-600/35 border border-indigo-400/20 shrink-0">
                    {currentUser.name[0]}
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                      {currentUser.name}
                      <span className="text-[9px] font-black bg-indigo-500/20 text-indigo-400 border border-indigo-400/20 px-1.5 py-0.5 rounded-full">
                        학우님 인증됨
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">{currentUser.department}</p>
                    <p className="text-[10px] text-slate-500 font-mono">학번: {currentUser.studentId}</p>
                  </div>
                </div>
              </div>

              {/* Active session reservation details in My Info */}
              {activeSession ? (
                <div className="p-5 bg-indigo-600/10 border border-indigo-500/30 rounded-3xl space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-black">
                        이용 중인 좌석
                      </span>
                      <h4 
                        onClick={() => {
                          setActiveZoneId(activeSession.zoneId);
                          setHasEnteredZone(true);
                          setActiveTab('seat');
                        }}
                        className="text-lg font-black text-white mt-1.5 hover:text-indigo-400 cursor-pointer transition-all flex items-center gap-1 group"
                      >
                        {activeSession.buildingName} #{activeSession.seatNumber}
                        <ChevronRight className="w-4 h-4 text-indigo-400 group-hover:translate-x-1 transition-transform" />
                      </h4>
                      <p className="text-xs text-slate-400 mt-0.5">{activeSession.zoneName}</p>
                    </div>
                    
                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-indigo-400 block">입실 시각</span>
                      <span className="text-sm font-mono font-bold text-slate-200">
                        {new Date(activeSession.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  {/* Ticking Study Session Countdown Timer Visual Box */}
                  <div className="p-4 bg-slate-950/80 rounded-2xl border border-indigo-500/10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="bg-indigo-600 p-2.5 rounded-xl text-white">
                        <Clock className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 font-semibold block uppercase">CURRENT STOPWATCH</span>
                        <span className="text-lg font-black font-mono text-white tracking-tight">
                          {formatTime(activeSession.elapsedSeconds)}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={handleCheckOut}
                      className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all cursor-pointer shadow-md shadow-red-500/10"
                    >
                      즉시 퇴실
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-5 bg-slate-900 border border-slate-800 rounded-3xl text-center space-y-3">
                  <p className="text-xs text-slate-400">현재 이용 중인 좌석이 존재하지 않습니다.</p>
                  <button
                    onClick={() => setActiveTab('seat')}
                    className="inline-flex items-center gap-1.5 text-xs text-indigo-400 font-bold hover:text-indigo-300"
                  >
                    이용 가능한 캠퍼스 좌석 예약하기 <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Accumulated academic study records and logs metrics */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">내 통계 및 뱃지</h4>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 bg-slate-900 border border-slate-800/80 rounded-2xl">
                    <span className="text-[10px] text-slate-500 font-bold block uppercase">이번 주 전체 집중 시간</span>
                    <strong className="text-lg font-mono font-bold text-slate-100 block mt-1">
                      {((totalStudySeconds) / 60).toFixed(0)}분
                    </strong>
                    <p className="text-[10px] text-slate-400 mt-1 font-semibold">
                      {(totalStudySeconds / 3600).toFixed(2)} 시간 누적량
                    </p>
                  </div>

                  <div className="p-4 bg-slate-900 border border-slate-800/80 rounded-2xl">
                    <span className="text-[10px] text-slate-500 font-bold block uppercase font-mono">가장 자주 찾는 곳</span>
                    <strong className="text-sm font-bold text-slate-100 block mt-2">
                      중앙도서관 캔디존
                    </strong>
                    <p className="text-[10px] text-emerald-400 font-bold mt-1.5 flex items-center gap-1 justify-start">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span> 8회 출입 완료
                    </p>
                  </div>
                </div>
              </div>

              {/* Study environment configurations setting panel */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">집중 공부 환경 설정</h4>
                
                <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4.5 space-y-4">
                  <label className="flex items-center justify-between cursor-pointer select-none">
                    <div>
                      <p className="text-xs font-bold text-slate-200">공부 몰입 및 다크 테두리 (Focus Mode)</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">입실 시 다른 탭 상호작용 경감 비쥬얼 구현</p>
                    </div>
                    <input 
                      type="checkbox" 
                      className="rounded border-slate-800 bg-slate-950 text-indigo-600 focus:ring-0 w-4.5 h-4.5 accent-indigo-600"
                      checked={focusMode}
                      onChange={(e) => setFocusMode(e.target.checked)}
                    />
                  </label>

                  <label className="flex items-center justify-between cursor-pointer select-none">
                    <div>
                      <p className="text-xs font-bold text-slate-200">자동 퇴실 방지 타이머 가동 (Auto checkout avoid)</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">점유 시간 마감 10분 전 푸시 경고 벨소리 활성</p>
                    </div>
                    <input 
                      type="checkbox" 
                      className="rounded border-slate-800 bg-slate-950 text-indigo-600 focus:ring-0 w-4.5 h-4.5 accent-indigo-600"
                      checked={preventAutoCheckout}
                      onChange={(e) => setPreventAutoCheckout(e.target.checked)}
                    />
                  </label>

                  <label className="flex items-center justify-between cursor-pointer select-none">
                    <div>
                      <p className="text-xs font-bold text-slate-200">공부 자극 백색 소음 플레이어 연결</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">도서관 자연풍 소리 사운드 가이드</p>
                    </div>
                    <input 
                      type="checkbox" 
                      className="rounded border-slate-800 bg-slate-950 text-indigo-600 focus:ring-0 w-4.5 h-4.5 accent-indigo-600"
                      checked={soundGuided}
                      onChange={(e) => setSoundGuided(e.target.checked)}
                    />
                  </label>
                </div>
              </div>

              {/* Log out option */}
              <div className="pt-4">
                <button
                  onClick={handleLogout}
                  className="w-full bg-red-950/20 border border-red-500/20 text-red-400 py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-red-950/40 transition-all cursor-pointer"
                >
                  <LogOut className="w-4.5 h-4.5" /> 통합인증 로그아웃 (Wagle Logout)
                </button>
              </div>

            </div>
          )}
            </div> {/* Close min-h-[50vh] */}
          </div> {/* Close LEFT COLUMN lg:col-span-8 */}

          {/* RIGHT COLUMN: Persistent Statistical Analysis & Live Feed */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Bento Block 1: Dynamic Congestion Statistics Hub */}
            <div className="bg-[#161d31] p-6 rounded-[2rem] border border-[#1c243d] shadow-xl space-y-5">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-black text-[#93c5fd] uppercase tracking-widest">실시간 캠퍼스 점유율</h4>
                <span className={`px-2.5 py-1 rounded-full text-[9px] font-black border uppercase tracking-wider ${densityLabel.color}`}>
                  {densityLabel.text}
                </span>
              </div>

              {/* Huge circular radial indicator */}
              <div className="flex flex-col items-center justify-center py-5 bg-[#0a0f1e]/40 rounded-2xl border border-[#1c243d]/50">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="56"
                      cy="56"
                      r="48"
                      className="stroke-[#1c243d]"
                      strokeWidth="8"
                      fill="transparent"
                    />
                    <circle
                      cx="56"
                      cy="56"
                      r="48"
                      className="stroke-indigo-500 transition-all duration-1000"
                      strokeWidth="8"
                      fill="transparent"
                      strokeDasharray={2 * Math.PI * 48}
                      strokeDashoffset={2 * Math.PI * 48 * (1 - totalCampusRate / 100)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <span className="text-3xl font-black text-white">{totalCampusRate}%</span>
                    <span className="block text-[8px] text-slate-500 font-extrabold uppercase mt-0.5">Campus Used</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-350 mt-4 font-semibold text-center px-4 leading-relaxed">
                  국립창원대 전체 {zones.reduce((acc,z)=>acc+z.totalSeats, 0)}석 중 <strong className="text-white font-mono">{zones.reduce((acc,z)=>acc+z.usedSeats, 0)}석</strong> 점유 중
                </p>
              </div>

              {/* Small building progress listings */}
              <div className="space-y-3.5">
                <div className="bg-[#0a0f1e]/40 p-3.5 rounded-2xl border border-[#1c243d]/40">
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold mb-1.5">
                    <span>도서관 정원</span>
                    <span className="text-emerald-400 font-bold font-mono">
                      {zones.filter(z => z.buildingName === '도서관').reduce((acc,z)=>acc+z.usedSeats, 0)} / {zones.filter(z => z.buildingName === '도서관').reduce((acc,z)=>acc+z.totalSeats, 0)}석
                    </span>
                  </div>
                  <div className="w-full bg-[#0a0f1e]/80 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.round((zones.filter(z => z.buildingName === '도서관').reduce((acc,z)=>acc+z.usedSeats, 0) / Math.max(1, zones.filter(z => z.buildingName === '도서관').reduce((acc,z)=>acc+z.totalSeats, 0))) * 100)}%` }}
                    ></div>
                  </div>
                </div>

                <div className="bg-[#0a0f1e]/40 p-3.5 rounded-2xl border border-[#1c243d]/40">
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold mb-1.5">
                    <span>COSS / MOSS 특화학습관</span>
                    <span className="text-indigo-400 font-bold font-mono">
                      {zones.filter(z => z.buildingName.includes('COSS') || z.buildingName.includes('MOSS')).reduce((acc,z)=>acc+z.usedSeats, 0)} / {zones.filter(z => z.buildingName.includes('COSS') || z.buildingName.includes('MOSS')).reduce((acc,z)=>acc+z.totalSeats, 0)}석
                    </span>
                  </div>
                  <div className="w-full bg-[#0a0f1e]/80 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.round((zones.filter(z => z.buildingName.includes('COSS') || z.buildingName.includes('MOSS')).reduce((acc,z)=>acc+z.usedSeats, 0) / Math.max(1, zones.filter(z => z.buildingName.includes('COSS') || z.buildingName.includes('MOSS')).reduce((acc,z)=>acc+z.totalSeats, 0))) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bento Block 2: Interactive Real-time Activity Stream Feed */}
            {notifications.length > 0 && (
              <div className="bg-[#161d31] p-6 rounded-[2rem] border border-[#1c243d] shadow-xl space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-black text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-indigo-400" /> 캠퍼스 실시간 흐름
                  </h4>
                  <button 
                    onClick={() => setNotifications([])}
                    className="text-[10px] text-slate-500 font-black hover:text-indigo-400"
                  >
                    로그 비우기
                  </button>
                </div>
                
                <div className="max-h-[225px] overflow-y-auto pr-1 space-y-2.5 divide-y divide-[#1c243d]/40 scrollbar-thin">
                  {notifications.map((notif, index) => (
                    <div key={notif.id} className={`flex justify-between text-[11px] text-slate-300 pt-2.5 ${index === 0 ? 'pt-0' : ''}`}>
                      <div className="flex items-start gap-2 max-w-[82%]">
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 mt-1.5 ${
                          notif.type === 'checkin' 
                            ? 'bg-emerald-400' 
                            : notif.type === 'checkout' 
                              ? 'bg-amber-400' 
                              : 'bg-indigo-400'
                        }`}></span>
                        <p className="leading-tight font-medium text-slate-300">{notif.message}</p>
                      </div>
                      <span className="text-[9px] font-mono text-slate-500 font-bold shrink-0">{notif.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div> {/* Close Outer Bento Grid Arrangement */}

      </main>

      {/* Global sliding overlay notification toast alert popups */}
      <AnimatePresence>
        {currentToast && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed bottom-18 left-4 right-4 max-w-sm mx-auto bg-indigo-950 border border-indigo-400/30 p-3.5 rounded-2xl shadow-xl shadow-black/80 z-50 flex items-start gap-3"
          >
            <div className="bg-indigo-600/20 p-2 rounded-xl text-indigo-400 shrink-0 mt-0.5">
              <BookOpen className="w-4.5 h-4.5 animate-pulse" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-bold text-indigo-300 uppercase tracking-widest">자리 알리미</p>
              <p className="text-[11px] text-slate-100 font-bold leading-relaxed mt-1 break-word">{currentToast.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Universal Footer Branded Credit bar strictly for human labeling */}
      <footer className="py-8 bg-slate-950 text-center border-t border-slate-900 mt-20">
        <p className="text-xs text-slate-500">© 2026 국립창원대학교 CWNU-Zari 스마트 정보관실</p>
        <p className="text-[9px] text-indigo-500/50 uppercase tracking-widest mt-1">LOBBY CONGESTION DEEP ANALYSIS</p>
      </footer>
    </div>
  );
}
