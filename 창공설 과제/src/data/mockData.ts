/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Zone, DepartmentRanking, IndividualRanking, Seat } from '../types';

export const CWNU_DEPARTMENTS = [
  "간호학과", "건축학부 (건축학전공)", "건축학부 (건축공학전공)", "경영학과", "국어국문학과", 
  "국제무역학과", "글로벌비즈니스학부", "글로벌다윈자율전공학부", "기계공학부", "독어독문학과", 
  "로봇제어계측공학전공", "무용학과", "문화테크노학과", "물리·반도체과학부", "미술학과", 
  "미생물생명공학전공", "법학과", "불어불문학과", "사학과", "사회복지학과", 
  "사회학과", "산업디자인학과", "산업시스템공학과", "생명보건전공", "세무학과", 
  "수리과학전공", "스마트그린공학부 (건설시스템공학전공)", "스마트그린공학부 (신소재공학전공)", "스마트그린공학부 (환경에너지공학전공)", "스마트그린공학부 (화학공학전공)", 
  "스포츠과학과", "식품영양학과", "신산업융합경영학과", "아동가족학과", "미디어커뮤니케이션학과", 
  "우주항공방산학부", "음악과", "의류학과", "유아교육과", "일어일문학과", 
  "자율전공학부 (경영계열)", "자율전공학부 (공학계열)", "자율전공학부 (인문계열)", "자율전공학부 (사회계열)", "전기전자제어공학부 (전기공학전공)", 
  "전기전자제어공학부 (전자공학전공)", "전기전자제어공학부 (정보통신공학전공)", "정보복합학과", "중국지역학과", "철학과", 
  "체육학과", "컴퓨터공학과", "특수교육과", "통계학과", "행정학과", 
  "회계학과"
];

// Helper to generate initial seat occupancy list
function generateSeats(count: number, occupiedIndices: number[]): Seat[] {
  const seats: Seat[] = [];
  for (let i = 1; i <= count; i++) {
    const isOccupied = occupiedIndices.includes(i);
    seats.push({
      id: `seat-${i}`,
      number: i,
      status: isOccupied ? 'occupied' : 'available',
      occupyingStudentId: isOccupied ? `2024${Math.floor(1000 + Math.random() * 8999)}` : undefined,
      occupyingStudentDept: isOccupied ? CWNU_DEPARTMENTS[Math.floor(Math.random() * CWNU_DEPARTMENTS.length)] : undefined,
      since: isOccupied ? new Date(Date.now() - Math.floor(Math.random() * 3 * 3600 * 1000)).toISOString() : undefined,
    });
  }
  return seats;
}

export const INITIAL_ZONES: Zone[] = [
  {
    id: 'lib-candy-a',
    buildingName: '도서관',
    zoneName: '3열람실',
    totalSeats: 303,
    usedSeats: 124,
    seats: generateSeats(303, Array.from({ length: 124 }, (_, i) => (i * 2) + 3))
  },
  {
    id: 'lib-candy-b',
    buildingName: '도서관',
    zoneName: '4열람실',
    totalSeats: 327,
    usedSeats: 145,
    seats: generateSeats(327, Array.from({ length: 145 }, (_, i) => (i * 2) + 2))
  },
  {
    id: 'eng-54',
    buildingName: '공대 54호관',
    zoneName: '54101',
    totalSeats: 16,
    usedSeats: 6,
    seats: generateSeats(16, [2, 5, 8, 11, 14, 15])
  },
  {
    id: 'eng-54-102',
    buildingName: '공대 54호관',
    zoneName: '54102',
    totalSeats: 36,
    usedSeats: 8,
    seats: generateSeats(36, [2, 5, 11, 14, 21, 26, 29, 34])
  }
];

export const INITIAL_DEPT_RANKINGS: DepartmentRanking[] = [
  { name: '건설시스템공학과', totalHours: 412, studentCount: 45, points: 2850 },
  { name: '컴퓨터공학과', totalHours: 385, studentCount: 52, points: 2610 },
  { name: '기계공학과', totalHours: 320, studentCount: 38, points: 2180 },
  { name: '경영학과', totalHours: 298, studentCount: 41, points: 2010 },
  { name: '전기공학과', totalHours: 275, studentCount: 33, points: 1890 },
  { name: '화학과', totalHours: 198, studentCount: 22, points: 1340 },
  { name: '국어국문학과', totalHours: 162, studentCount: 19, points: 1120 },
  { name: '정보통신공학과', totalHours: 154, studentCount: 24, points: 1045 },
  { name: '산업디자인학과', totalHours: 142, studentCount: 18, points: 980 }
];

export const INITIAL_IND_RANKINGS: IndividualRanking[] = [
  { studentIdMasked: '202021**', nameMasked: '김*현', department: '건설시스템공학과', studyMinutes: 1480, rank: 1 },
  { studentIdMasked: '202115**', nameMasked: '이*민', department: '컴퓨터공학과', studyMinutes: 1350, rank: 2 },
  { studentIdMasked: '202209**', nameMasked: '박*우', department: '기계공학과', studyMinutes: 1290, rank: 3 },
  { studentIdMasked: '202021**', nameMasked: '정*훈', department: '건설시스템공학과', studyMinutes: 1180, rank: 4 },
  { studentIdMasked: '202312**', nameMasked: '최*서', department: '경영학과', studyMinutes: 1120, rank: 5 },
  { studentIdMasked: '202214**', nameMasked: '강*지', department: '정보통신공학과', studyMinutes: 980, rank: 6 },
  { studentIdMasked: '202118**', nameMasked: '윤*준', department: '전기공학과', studyMinutes: 940, rank: 7 },
  { studentIdMasked: '202411**', nameMasked: '한*연', department: '경영학과', studyMinutes: 890, rank: 8 }
];

export const CAMPUS_TIPS = [
  "도서관 열람실 자리는 다른 이용자를 위해 퇴실 시 반납 처리를 꼭 확인 바랍니다.",
  "공부 중 장시간 자리를 비우면 스마트 자동 퇴실 시스템이 작동될 수 있습니다.",
  "CWNU-Zari는 창원대 학우님들의 편리한 공부 공간 이용을 위해 실시간 연동됩니다.",
  "자신의 학과 소속 학우들과 함께 공부하면 학과 총 열정 포인트가 더욱 빠르게 오릅니다!",
  "건설시스템공학과가 부동의 열정 랭킹 1위를 유지 중입니다. 다른 학과도 도전해보세요!"
];
