/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  studentId: string;
  name: string;
  department: string;
  isLoggedIn: boolean;
}

export type CongestionState = 'airy' | 'normal' | 'crowded'; // 여유 | 보통 | 혼잡

export interface Seat {
  id: string; // e.g. "Candy-A-12"
  number: number;
  status: 'available' | 'occupied' | 'reserved-by-me';
  occupyingStudentId?: string;
  occupyingStudentDept?: string;
  since?: string; // ISO String indicating when the seat was occupied
}

export interface Zone {
  id: string; // e.g. "lib-candy-a"
  buildingName: string; // e.g. "경영대학" or "중앙도서관"
  zoneName: string; // e.g. "캔디존 Zone A"
  totalSeats: number;
  usedSeats: number;
  seats: Seat[];
}

export interface DepartmentRanking {
  name: string;
  totalHours: number;
  studentCount: number;
  points: number;
}

export interface IndividualRanking {
  studentIdMasked: string;
  nameMasked: string;
  department: string;
  studyMinutes: number;
  rank: number;
}

export interface StudySession {
  seatId: string;
  zoneId: string;
  buildingName: string;
  zoneName: string;
  seatNumber: number;
  startedAt: string; // ISO string
  elapsedSeconds: number;
}

export interface LiveNotification {
  id: string;
  message: string;
  timestamp: string;
  type: 'info' | 'checkin' | 'checkout' | 'ranking';
}
