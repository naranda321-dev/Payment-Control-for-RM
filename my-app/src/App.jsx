import React, {
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import { createPortal } from 'react-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line,
} from 'recharts';
import {
  LayoutDashboard, ShieldAlert, FileSearch, Lock,
  Calendar, Eye, Download, Upload, Edit3,
  CheckCircle2, AlertCircle, TrendingUp, AlertOctagon, ShieldCheck,
  FileStack, ClipboardCheck, Building2, HardHat, X, Search, Bell,
  Briefcase, Activity, AlertTriangle, CheckCircle, FileText, Check, Plus, UserPlus,
  MoreVertical, Filter, RefreshCw, ChevronDown, ChevronUp, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown,
} from 'lucide-react';

// ─── 색상 및 라벨 상수 ────────────────────────────────────────
// ─── SPI 리스크 등급(5단계) ─────────────────────────────────────
// 사용자 요구 기준:
// - SPI ≥ 1.1: 우수
// - 1.0 ≤ SPI < 1.1: 정상
// - 0.9 ≤ SPI < 1.0: 주의
// - 0.8 ≤ SPI < 0.9: 경고
// - SPI < 0.8: 위기
const STATUS_CONFIG = {
  excellent: { label: '우수', bg: '#0ea5e9', class: 'status-excellent' }, // sky
  normal:    { label: '정상', bg: '#2dce89', class: 'status-normal' },    // green
  caution:   { label: '주의', bg: '#fb6340', class: 'status-caution' },   // orange
  warning:   { label: '경고', bg: '#f5365c', class: 'status-warning' },   // red
  crisis:    { label: '위기', bg: '#800000', class: 'status-crisis' },    // maroon
};

// ─── 해외 PAMJ 데이터 ──────────────────────────────────────────
const PAMJ_DATA = [
  { id: 1, siteCode: 'PAMJ', siteName: 'Panama Metro Line 3', vendor: 'SENER', prNo: '0090009307', projectName: 'Detail Design_Sener_Panama', workType: 'DESIGN & ENGINEERING', startDateOrig: '2022-07-01', endDateOrig: '2022-07-31', startDateRev: '', endDateRev: '', apprAmtOrig: 1879000, apprAmtRev: 0, contractAmt: 1879000, totalCumulative: 1879000, remainingAmt: 0, isSettled: 'true', currency: 'USD', spi: 1.05, team: '기술지원팀' },
  { id: 2, siteCode: 'PAMJ', siteName: 'Panama Metro Line 3', vendor: 'PERFORACIONES Y SERVICIOS, S.A', prNo: '0090011622', projectName: 'Development of Deep Wells', workType: 'CONCRETE STRUCTURE WORK (CIVIL)', startDateOrig: '2025-12-15', endDateOrig: '2026-03-14', startDateRev: '2026-01-01', endDateRev: '2026-04-30', apprAmtOrig: 255221.95, apprAmtRev: 0, contractAmt: 255221.95, totalCumulative: 255221.95, remainingAmt: 0, isSettled: 'false', currency: 'USD', spi: 0.98, team: '토목사업팀' },
  { id: 3, siteCode: 'PAMJ', siteName: 'Panama Metro Line 3', vendor: 'PERFORACIONES Y SERVICIOS, S.A', prNo: '0090012701', projectName: 'Water Supply System Expansion', workType: 'CIVIL INFRASTRUCTURE', startDateOrig: '2025-11-30', endDateOrig: '2026-04-30', startDateRev: '', endDateRev: '', apprAmtOrig: 1275000, apprAmtRev: 0, contractAmt: 1898346.97, totalCumulative: 1275000, remainingAmt: 623346.97, isSettled: 'false', currency: 'USD', spi: 0.88, team: '토목사업팀' },
  { id: 4, siteCode: 'PAMJ', siteName: 'Panama Metro Line 3', vendor: 'MEP SPECIALISTS', prNo: '0090011701', projectName: 'Fire Alarm (Tunnel MEP)', workType: 'ELECTRICAL ETC', startDateOrig: '2026-03-15', endDateOrig: '2026-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 450000, apprAmtRev: 0, contractAmt: 450000, totalCumulative: 45000, remainingAmt: 405000, isSettled: 'false', currency: 'USD', spi: 0.72, team: '전기기계팀' },
  { id: 5, siteCode: 'PAMJ', siteName: 'Panama Metro Line 3', vendor: 'PANAMA LOGISTICS', prNo: '0090011850', projectName: 'Material Transport & Storage', workType: 'LOGISTICS', startDateOrig: '2025-10-01', endDateOrig: '2026-09-30', startDateRev: '', endDateRev: '', apprAmtOrig: 620000, apprAmtRev: 650000, contractAmt: 650000, totalCumulative: 320000, remainingAmt: 330000, isSettled: 'false', currency: 'USD', spi: 0.81, team: '지원팀' },
  { id: 6, siteCode: 'PAMJ', siteName: 'Panama Metro Line 3', vendor: 'ALSTOM PANAMA', prNo: '0090013401', projectName: 'Rolling Stock Maintenance', workType: 'MECHANICAL', startDateOrig: '2024-01-01', endDateOrig: '2027-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 3500000, apprAmtRev: 0, contractAmt: 3500000, totalCumulative: 875000, remainingAmt: 2625000, isSettled: 'false', currency: 'USD', spi: 0.85, team: '기술팀' },
  { id: 7, siteCode: 'PAMJ', siteName: 'Panama Metro Line 3', vendor: 'TSO (Track Solutions)', prNo: '0090015603', projectName: 'Trackwork Segment A', workType: 'CIVIL INFRASTRUCTURE', startDateOrig: '2025-05-01', endDateOrig: '2026-10-31', startDateRev: '', endDateRev: '', apprAmtOrig: 2800000, apprAmtRev: 0, contractAmt: 2800000, totalCumulative: 420000, remainingAmt: 2380000, isSettled: 'false', currency: 'USD', spi: 0.78, team: '토목사업팀' },
  { id: 8, siteCode: 'PAMJ', siteName: 'Panama Metro Line 3', vendor: 'THALES GROUP', prNo: '0090016704', projectName: 'Signaling & Telecom', workType: 'ELECTRICAL', startDateOrig: '2024-08-01', endDateOrig: '2027-02-28', startDateRev: '', endDateRev: '', apprAmtOrig: 5200000, apprAmtRev: 0, contractAmt: 5200000, totalCumulative: 260000, remainingAmt: 4940000, isSettled: 'false', currency: 'USD', spi: 0.65, team: '전기기계팀' },
  { id: 9, siteCode: 'PAMJ', siteName: 'Panama Metro Line 3', vendor: 'LOCAL VENDOR A', prNo: '0090017805', projectName: 'Temporary Office Setup', workType: 'CIVIL', startDateOrig: '2022-01-01', endDateOrig: '2022-06-30', startDateRev: '', endDateRev: '', apprAmtOrig: 45000, apprAmtRev: 0, contractAmt: 45000, totalCumulative: 45000, remainingAmt: 0, isSettled: 'true', currency: 'USD', spi: 1.0, team: '지원팀' },
];

// ─── 국내 I34A 데이터 (김포-파주 고속도로 2공구, 107건) ─────────────
const I34A_DATA = [
  { id: 100, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '중부토건 주식회사', prNo: '70047111', projectName: '점성토 사토운반(7차)', workType: '기타', startDateOrig: '2026-02-09', endDateOrig: '2026-05-31', startDateRev: '', endDateRev: '', apprAmtOrig: 280228200, apprAmtRev: 0, contractAmt: 280228200, totalCumulative: 136142206, remainingAmt: 144085994, isSettled: 'false', currency: 'KRW', spi: 1.1, team: '지원팀' },
  { id: 101, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70047343', projectName: '차량임대차 계약', workType: '기타', startDateOrig: '2026-01-14', endDateOrig: '2027-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 28560000, apprAmtRev: 0, contractAmt: 28560000, totalCumulative: 595000, remainingAmt: 27965000, isSettled: 'false', currency: 'KRW', spi: 0.3, team: '지원팀' },
  { id: 102, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)거원', prNo: '70047175', projectName: '복합말뚝 동재하시험', workType: '(위탁용역)품질/안전/재하시험', startDateOrig: '2025-12-28', endDateOrig: '2026-11-30', startDateRev: '', endDateRev: '', apprAmtOrig: 18000000, apprAmtRev: 18500000, contractAmt: 18000000, totalCumulative: 7400000, remainingAmt: 10600000, isSettled: 'false', currency: 'KRW', spi: 1.51, team: '기술지원팀' },
  { id: 103, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '한별토건(주)', prNo: '70047082', projectName: '골재운반 (마곡 더 그리드 현장)', workType: '기타', startDateOrig: '2025-12-17', endDateOrig: '2026-06-30', startDateRev: '', endDateRev: '', apprAmtOrig: 225920000, apprAmtRev: 0, contractAmt: 225920000, totalCumulative: 93312000, remainingAmt: 132608000, isSettled: 'false', currency: 'KRW', spi: 0.78, team: '지원팀' },
  { id: 104, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)옥당산업', prNo: '30115503', projectName: 'TBM 갱문 가시설 해체(2개소)', workType: '구조물해체공사', startDateOrig: '2026-02-01', endDateOrig: '2026-06-30', startDateRev: '', endDateRev: '', apprAmtOrig: 192000000, apprAmtRev: 0, contractAmt: 192000000, totalCumulative: 0, remainingAmt: 192000000, isSettled: 'false', currency: 'KRW', spi: 0.3, team: '건축사업팀' },
  { id: 105, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(사)한국터널지하공간학회', prNo: '70046930', projectName: '한강터널 피난연결통로 리스크 평가 및 방재 방안 연구', workType: '(위탁용역)학술용역/기술자문', startDateOrig: '2025-11-06', endDateOrig: '2026-05-31', startDateRev: '', endDateRev: '', apprAmtOrig: 300000000, apprAmtRev: 0, contractAmt: 300000000, totalCumulative: 120000000, remainingAmt: 180000000, isSettled: 'false', currency: 'KRW', spi: 0.57, team: '기술지원팀' },
  { id: 106, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70046558', projectName: '기타/차량 임대차 계약', workType: '기타', startDateOrig: '2025-08-29', endDateOrig: '2027-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 43200000, apprAmtRev: 0, contractAmt: 43200000, totalCumulative: 4320000, remainingAmt: 38880000, isSettled: 'false', currency: 'KRW', spi: 0.4, team: '지원팀' },
  { id: 107, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '주식회사 엠에스개발', prNo: '70046375', projectName: '외부반입토 운반(김포구간 2차)', workType: '기타', startDateOrig: '2025-08-01', endDateOrig: '2026-04-30', startDateRev: '', endDateRev: '', apprAmtOrig: 151815510, apprAmtRev: 228039510, contractAmt: 228039510, totalCumulative: 201322855, remainingAmt: 26716655, isSettled: 'false', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 108, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70045913', projectName: '차량임대차 계약', workType: '기타', startDateOrig: '2025-10-28', endDateOrig: '2027-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 15000000, apprAmtRev: 0, contractAmt: 15000000, totalCumulative: 1250000, remainingAmt: 13750000, isSettled: 'false', currency: 'KRW', spi: 0.43, team: '지원팀' },
  { id: 109, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70045915', projectName: '차량임대차 계약', workType: '기타', startDateOrig: '2025-10-28', endDateOrig: '2027-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 15000000, apprAmtRev: 0, contractAmt: 15000000, totalCumulative: 1250000, remainingAmt: 13750000, isSettled: 'false', currency: 'KRW', spi: 0.43, team: '지원팀' },
  { id: 110, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)청안건설', prNo: '30114286', projectName: '시점부 U-TYPE 구조물공사', workType: '토공구조물공사', startDateOrig: '2025-06-16', endDateOrig: '2027-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 7697000000, apprAmtRev: 0, contractAmt: 7697000000, totalCumulative: 1347400000, remainingAmt: 6349600000, isSettled: 'false', currency: 'KRW', spi: 0.57, team: '토목사업팀' },
  { id: 111, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70045440', projectName: '차량임대차계약', workType: '기타', startDateOrig: '2025-06-18', endDateOrig: '2027-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 36420000, apprAmtRev: 0, contractAmt: 36420000, totalCumulative: 5463000, remainingAmt: 30957000, isSettled: 'false', currency: 'KRW', spi: 0.49, team: '지원팀' },
  { id: 112, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '에이치에스이엔지(주)', prNo: '30114228', projectName: '지하차도 기초(종점부) 균열 보수', workType: '보수보강공사', startDateOrig: '2025-04-15', endDateOrig: '2026-06-30', startDateRev: '', endDateRev: '', apprAmtOrig: 7700000, apprAmtRev: 25317000, contractAmt: 25317000, totalCumulative: 24234000, remainingAmt: 1083000, isSettled: 'false', currency: 'KRW', spi: 1.21, team: '건축사업팀' },
  { id: 113, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '주식회사 다빈건설', prNo: '70045151', projectName: '점성토 사토운반(6차)', workType: '기타', startDateOrig: '2025-03-13', endDateOrig: '2025-08-31', startDateRev: '', endDateRev: '', apprAmtOrig: 604023012, apprAmtRev: 608591028, contractAmt: 608591028, totalCumulative: 608591028, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 114, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70045138', projectName: '차량임대차계약', workType: '기타', startDateOrig: '2025-03-12', endDateOrig: '2027-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 36420000, apprAmtRev: 0, contractAmt: 36420000, totalCumulative: 6677000, remainingAmt: 29743000, isSettled: 'false', currency: 'KRW', spi: 0.49, team: '지원팀' },
  { id: 115, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70044990', projectName: '차량임대차계약', workType: '기타', startDateOrig: '2025-02-01', endDateOrig: '2027-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 15000000, apprAmtRev: 0, contractAmt: 15000000, totalCumulative: 3000000, remainingAmt: 12000000, isSettled: 'false', currency: 'KRW', spi: 0.5, team: '지원팀' },
  { id: 116, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70044992', projectName: '차량임대차계약', workType: '기타', startDateOrig: '2025-02-01', endDateOrig: '2027-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 15000000, apprAmtRev: 0, contractAmt: 15000000, totalCumulative: 3000000, remainingAmt: 12000000, isSettled: 'false', currency: 'KRW', spi: 0.5, team: '지원팀' },
  { id: 117, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)두성토건', prNo: '30113428', projectName: '시점부 가시설 보강공사(배면그라우팅)', workType: '보링그라우팅공사', startDateOrig: '2024-12-05', endDateOrig: '2025-08-31', startDateRev: '', endDateRev: '', apprAmtOrig: 245000000, apprAmtRev: 235858000, contractAmt: 235858000, totalCumulative: 235858000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '토목사업팀' },
  { id: 118, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(사)한국터널지하공간학회', prNo: '70044559', projectName: '라이닝 세그먼트(S512) 파손에 따른 구조적 영향 및 보수방안 자문 용역', workType: '(위탁용역)토목설계/터널/지반', startDateOrig: '2024-11-28', endDateOrig: '2025-08-31', startDateRev: '', endDateRev: '', apprAmtOrig: 65000000, apprAmtRev: 0, contractAmt: 65000000, totalCumulative: 65000000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '기술지원팀' },
  { id: 119, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70044499', projectName: '차량임대차계약', workType: '기타', startDateOrig: '2024-11-19', endDateOrig: '2027-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 34860000, apprAmtRev: 0, contractAmt: 34860000, totalCumulative: 8715000, remainingAmt: 26145000, isSettled: 'false', currency: 'KRW', spi: 0.57, team: '지원팀' },
  { id: 120, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: 'HCD건설(주)', prNo: '30113317', projectName: '토공 및 구조물(2구간) 후속공사', workType: '토공구조물공사', startDateOrig: '2024-11-11', endDateOrig: '2027-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 17150000000, apprAmtRev: 17086000000, contractAmt: 17150000000, totalCumulative: 5901870860, remainingAmt: 11248129140, isSettled: 'false', currency: 'KRW', spi: 0.78, team: '토목사업팀' },
  { id: 121, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)두성토건', prNo: '30112852', projectName: '수로암거 날개벽 연약지반처리공사', workType: '보링그라우팅공사', startDateOrig: '2024-09-09', endDateOrig: '2025-06-30', startDateRev: '', endDateRev: '', apprAmtOrig: 125000000, apprAmtRev: 126800000, contractAmt: 126800000, totalCumulative: 126800000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '토목사업팀' },
  { id: 122, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)제이피엔터프라이즈', prNo: '70043462', projectName: '외부반입토 운반 (김포구간 1차)', workType: '기타', startDateOrig: '2024-10-21', endDateOrig: '2025-08-31', startDateRev: '', endDateRev: '', apprAmtOrig: 63044000, apprAmtRev: 100942300, contractAmt: 100942300, totalCumulative: 100942300, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 123, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '주식회사 진성종합건설', prNo: '30112859', projectName: '부력방지앵커 후속공사', workType: '보링그라우팅공사', startDateOrig: '2024-09-05', endDateOrig: '2026-04-26', startDateRev: '', endDateRev: '', apprAmtOrig: 1189000000, apprAmtRev: 2754000000, contractAmt: 2754000000, totalCumulative: 955899998, remainingAmt: 1798100002, isSettled: 'false', currency: 'KRW', spi: 0.36, team: '토목사업팀' },
  { id: 124, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)하이콘엔지니어링', prNo: '70043931', projectName: '군 작전시설 설계', workType: '기타', startDateOrig: '2024-08-29', endDateOrig: '2026-05-31', startDateRev: '', endDateRev: '', apprAmtOrig: 165000000, apprAmtRev: 0, contractAmt: 165000000, totalCumulative: 65700000, remainingAmt: 99300000, isSettled: 'false', currency: 'KRW', spi: 0.44, team: '지원팀' },
  { id: 125, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '주식회사 삼현비앤이', prNo: '30112413', projectName: '청룡두천교 거더 제작 및 설치공사', workType: '특수교량공사', startDateOrig: '2024-09-27', endDateOrig: '2026-04-26', startDateRev: '', endDateRev: '', apprAmtOrig: 1572041000, apprAmtRev: 1060000000, contractAmt: 1060000000, totalCumulative: 864000000, remainingAmt: 196000000, isSettled: 'false', currency: 'KRW', spi: 0.86, team: '토목사업팀' },
  { id: 126, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)센추리', prNo: '10378929', projectName: 'TBM장비 냉방설비 납품 및 설치', workType: '기계설치공사', startDateOrig: '2024-07-08', endDateOrig: '2025-06-30', startDateRev: '', endDateRev: '', apprAmtOrig: 67588000, apprAmtRev: 64999196, contractAmt: 64999196, totalCumulative: 64999196, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '전기기계팀' },
  { id: 127, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '주식회사 다빈건설', prNo: '70043091', projectName: '점성토 사토운반(5차)', workType: '기타', startDateOrig: '2024-07-30', endDateOrig: '2025-08-31', startDateRev: '', endDateRev: '', apprAmtOrig: 412402000, apprAmtRev: 858822981, contractAmt: 858822981, totalCumulative: 858822981, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 128, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70043178', projectName: '차량임대차계약', workType: '기타', startDateOrig: '2024-08-28', endDateOrig: '2026-04-24', startDateRev: '', endDateRev: '', apprAmtOrig: 15000000, apprAmtRev: 0, contractAmt: 15000000, totalCumulative: 4500000, remainingAmt: 10500000, isSettled: 'false', currency: 'KRW', spi: 0.31, team: '지원팀' },
  { id: 129, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70043183', projectName: '차량임대차계약', workType: '기타', startDateOrig: '2024-08-28', endDateOrig: '2026-04-26', startDateRev: '', endDateRev: '', apprAmtOrig: 15000000, apprAmtRev: 0, contractAmt: 15000000, totalCumulative: 4500000, remainingAmt: 10500000, isSettled: 'false', currency: 'KRW', spi: 0.31, team: '지원팀' },
  { id: 130, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '주식회사 다빈건설', prNo: '70042279', projectName: '점성토 사토운반(3차)', workType: '기타', startDateOrig: '2023-11-22', endDateOrig: '2025-08-31', startDateRev: '', endDateRev: '', apprAmtOrig: 305000000, apprAmtRev: 761756500, contractAmt: 761756500, totalCumulative: 761756500, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 131, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '주식회사 길토건', prNo: '70042247', projectName: '점성토 사토운반(4차)', workType: '기타', startDateOrig: '2023-12-08', endDateOrig: '2024-03-31', startDateRev: '', endDateRev: '', apprAmtOrig: 143400000, apprAmtRev: 158096055, contractAmt: 158096055, totalCumulative: 158096055, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 132, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)두성토건', prNo: '30109435', projectName: '심층혼합처리공법(DCM)', workType: '보링그라우팅공사', startDateOrig: '2023-11-20', endDateOrig: '2025-11-30', startDateRev: '', endDateRev: '', apprAmtOrig: 500000000, apprAmtRev: 752000000, contractAmt: 752000000, totalCumulative: 716780000, remainingAmt: 35220000, isSettled: 'false', currency: 'KRW', spi: 0.95, team: '토목사업팀' },
  { id: 133, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)삼우에이엔씨', prNo: '70041585', projectName: 'TBM굴진 중 진동계측 및 커터 비정상마모에 대한 진동영향 평가', workType: '(위탁용역)플랜트설계/장치기계', startDateOrig: '2023-08-07', endDateOrig: '2024-04-30', startDateRev: '', endDateRev: '', apprAmtOrig: 45000000, apprAmtRev: 43600000, contractAmt: 43600000, totalCumulative: 43600000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '기술지원팀' },
  { id: 134, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)준건설', prNo: '30106980', projectName: '종점부 연약지반처리공사', workType: '토공구조물공사', startDateOrig: '2023-07-26', endDateOrig: '2026-08-31', startDateRev: '', endDateRev: '', apprAmtOrig: 226000000, apprAmtRev: 286600000, contractAmt: 286600000, totalCumulative: 238400000, remainingAmt: 48200000, isSettled: 'false', currency: 'KRW', spi: 0.96, team: '토목사업팀' },
  { id: 135, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(사)한국터널지하공간학회', prNo: '70041327', projectName: '이수식 쉴드TBM 필터케이크 성토재 활용 연구 및 중장기적 관리방안 수립', workType: '(위탁용역)토목설계/터널/지반', startDateOrig: '2023-06-12', endDateOrig: '2025-04-30', startDateRev: '', endDateRev: '', apprAmtOrig: 130000000, apprAmtRev: 0, contractAmt: 130000000, totalCumulative: 130000000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '기술지원팀' },
  { id: 136, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '지산특수토건(주)', prNo: '30107276', projectName: '차수그라우팅(시점부)', workType: '보링그라우팅공사', startDateOrig: '2023-04-13', endDateOrig: '2024-06-30', startDateRev: '', endDateRev: '', apprAmtOrig: 823000000, apprAmtRev: 963500000, contractAmt: 963500000, totalCumulative: 963500000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '토목사업팀' },
  { id: 137, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '아임파워(주)', prNo: '70040645', projectName: '안전지킴이', workType: '(위탁용역)품질/안전/안전지킴이', startDateOrig: '2023-03-13', endDateOrig: '2027-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 95900000, apprAmtRev: 0, contractAmt: 95900000, totalCumulative: 54394380, remainingAmt: 41505620, isSettled: 'false', currency: 'KRW', spi: 0.89, team: '기술지원팀' },
  { id: 138, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)루시드프로모커뮤니케이션즈', prNo: '70040170', projectName: '한강터널 TBM 발진식 행사', workType: '(위탁용역)전시/홍보/기획전시', startDateOrig: '2023-01-17', endDateOrig: '2023-01-31', startDateRev: '', endDateRev: '', apprAmtOrig: 70000000, apprAmtRev: 68885000, contractAmt: 68885000, totalCumulative: 68885000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '기술지원팀' },
  { id: 139, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '셀파이엔씨 주식회사', prNo: '70039759', projectName: 'GPR 탐사', workType: '(위탁용역)품질/안전/물리탐사(GPR)', startDateOrig: '2022-11-18', endDateOrig: '2026-04-26', startDateRev: '', endDateRev: '', apprAmtOrig: 18000000, apprAmtRev: 23000000, contractAmt: 23000000, totalCumulative: 11000000, remainingAmt: 12000000, isSettled: 'false', currency: 'KRW', spi: 0.49, team: '기술지원팀' },
  { id: 140, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '주식회사 아태양서파충류연구소', prNo: '70039354', projectName: '법정보호종(맹꽁이) 포획 이주 및 모니터링 용역', workType: '(위탁용역)학술용역/환경영향평가', startDateOrig: '2022-09-27', endDateOrig: '2025-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 90900000, apprAmtRev: 0, contractAmt: 90900000, totalCumulative: 90900000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '기술지원팀' },
  { id: 141, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70039339', projectName: '차량임대차 계약', workType: '기타', startDateOrig: '2022-09-27', endDateOrig: '2026-09-26', startDateRev: '', endDateRev: '', apprAmtOrig: 8352000, apprAmtRev: 10716000, contractAmt: 10716000, totalCumulative: 9337000, remainingAmt: 1379000, isSettled: 'false', currency: 'KRW', spi: 0.99, team: '지원팀' },
  { id: 142, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70039342', projectName: '차량임대차 계약', workType: '기타', startDateOrig: '2022-10-15', endDateOrig: '2026-10-31', startDateRev: '', endDateRev: '', apprAmtOrig: 22015000, apprAmtRev: 28560000, contractAmt: 28560000, totalCumulative: 24035000, remainingAmt: 4525000, isSettled: 'false', currency: 'KRW', spi: 0.98, team: '지원팀' },
  { id: 143, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '정국이앤씨(주)', prNo: '30103284', projectName: '시점부 가시설 CIP 공사', workType: '토공구조물공사', startDateOrig: '2022-06-20', endDateOrig: '2025-10-31', startDateRev: '', endDateRev: '', apprAmtOrig: 2850000000, apprAmtRev: 3687000000, contractAmt: 3687000000, totalCumulative: 3687000000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '토목사업팀' },
  { id: 144, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)이제이텍', prNo: '70038251', projectName: '연약지반 계측관리 용역 (1구간)', workType: '(위탁용역)계측/계측관리', startDateOrig: '2022-06-17', endDateOrig: '2026-04-26', startDateRev: '', endDateRev: '', apprAmtOrig: 140420000, apprAmtRev: 0, contractAmt: 140420000, totalCumulative: 120107248, remainingAmt: 20312752, isSettled: 'false', currency: 'KRW', spi: 0.87, team: '기술지원팀' },
  { id: 145, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70038459', projectName: '차량임대차계약', workType: '기타', startDateOrig: '2022-06-10', endDateOrig: '2024-08-27', startDateRev: '', endDateRev: '', apprAmtOrig: 32040000, apprAmtRev: 13884000, contractAmt: 13884000, totalCumulative: 13884000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 146, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70038461', projectName: '차량임대차 계약', workType: '기타', startDateOrig: '2022-06-10', endDateOrig: '2026-04-26', startDateRev: '', endDateRev: '', apprAmtOrig: 32040000, apprAmtRev: 0, contractAmt: 32040000, totalCumulative: 24030000, remainingAmt: 8010000, isSettled: 'false', currency: 'KRW', spi: 0.76, team: '지원팀' },
  { id: 147, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)청안건설', prNo: '30102675', projectName: '토공구조물공사/토공구조물 및 가시설공사(1구간)', workType: '토공구조물공사', startDateOrig: '2022-05-31', endDateOrig: '2026-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 13189000000, apprAmtRev: 24039000000, contractAmt: 24039000000, totalCumulative: 20963600000, remainingAmt: 3075400000, isSettled: 'false', currency: 'KRW', spi: 1.04, team: '토목사업팀' },
  { id: 148, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)옥당산업', prNo: '30102956', projectName: 'TBM 발진부 가시설 철거(포천방향)', workType: '구조물해체공사', startDateOrig: '2022-06-03', endDateOrig: '2022-09-30', startDateRev: '', endDateRev: '', apprAmtOrig: 246000000, apprAmtRev: 122800000, contractAmt: 122800000, totalCumulative: 122800000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '건축사업팀' },
  { id: 149, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70038286', projectName: '차량 임대차 계약', workType: '기타', startDateOrig: '2022-06-02', endDateOrig: '2026-06-30', startDateRev: '', endDateRev: '', apprAmtOrig: 21420000, apprAmtRev: 0, contractAmt: 21420000, totalCumulative: 16065000, remainingAmt: 5355000, isSettled: 'false', currency: 'KRW', spi: 0.8, team: '지원팀' },
  { id: 150, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '알파건설(주)', prNo: '30102569', projectName: '토공구조물공사/시점부 가시설 초기굴착 및 반출', workType: '토공구조물공사', startDateOrig: '2022-05-16', endDateOrig: '2023-04-30', startDateRev: '', endDateRev: '', apprAmtOrig: 1901000000, apprAmtRev: 1208000000, contractAmt: 1208000000, totalCumulative: 1208000000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '토목사업팀' },
  { id: 151, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '중부토건 주식회사', prNo: '70037593', projectName: '기타/점성토 사토운반(2-2)', workType: '기타', startDateOrig: '2022-05-02', endDateOrig: '2022-09-30', startDateRev: '', endDateRev: '', apprAmtOrig: 407180000, apprAmtRev: 429528150, contractAmt: 429528150, totalCumulative: 429528150, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 152, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)현이앤씨', prNo: '30102155', projectName: '보링그라우팅공사/터널 지상 고압분사그라우팅(시점부)', workType: '보링그라우팅공사', startDateOrig: '2022-04-13', endDateOrig: '2024-04-30', startDateRev: '', endDateRev: '', apprAmtOrig: 1250000000, apprAmtRev: 1267970000, contractAmt: 1267970000, totalCumulative: 1267970000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '토목사업팀' },
  { id: 153, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '광천지하수개발', prNo: '30101383', projectName: '기타/지하수(관정) 개발', workType: '기타', startDateOrig: '2022-03-10', endDateOrig: '2025-04-30', startDateRev: '', endDateRev: '', apprAmtOrig: 77816769, apprAmtRev: 123000000, contractAmt: 123000000, totalCumulative: 69500000, remainingAmt: 53500000, isSettled: 'false', currency: 'KRW', spi: 0.57, team: '지원팀' },
  { id: 154, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '중부토건 주식회사', prNo: '70037592', projectName: '기타/점성토 사토운반(2-1)', workType: '기타', startDateOrig: '2022-02-22', endDateOrig: '2022-09-30', startDateRev: '', endDateRev: '', apprAmtOrig: 977286000, apprAmtRev: 1006827697, contractAmt: 1006827697, totalCumulative: 1006827697, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 155, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '주식회사 명화건설지앤씨', prNo: '70036989', projectName: '기타/점성토 사토운반(1차)', workType: '기타', startDateOrig: '2021-12-28', endDateOrig: '2022-02-28', startDateRev: '', endDateRev: '', apprAmtOrig: 287844000, apprAmtRev: 285900000, contractAmt: 285900000, totalCumulative: 285900000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 156, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)한도엔지니어링종합건축사사무소', prNo: '70036721', projectName: '(위탁용역)토목설계/도로/공항/부체도로#5 등 변경설계', workType: '(위탁용역)토목설계/도로/공항', startDateOrig: '2021-11-25', endDateOrig: '2026-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 99000000, apprAmtRev: 132150000, contractAmt: 132150000, totalCumulative: 64281000, remainingAmt: 67869000, isSettled: 'false', currency: 'KRW', spi: 0.57, team: '기술지원팀' },
  { id: 157, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70036798', projectName: '기타/차량 임대차 계약', workType: '기타', startDateOrig: '2021-11-15', endDateOrig: '2026-04-26', startDateRev: '', endDateRev: '', apprAmtOrig: 33600000, apprAmtRev: 0, contractAmt: 33600000, totalCumulative: 29120000, remainingAmt: 4480000, isSettled: 'false', currency: 'KRW', spi: 0.88, team: '지원팀' },
  { id: 158, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)삼우이앤아이', prNo: '10339229', projectName: '가설건물 조립 설치/가설사무실 숙소동 신축공사', workType: '가설건물 조립 설치', startDateOrig: '2021-06-30', endDateOrig: '2021-10-31', startDateRev: '', endDateRev: '', apprAmtOrig: 333100000, apprAmtRev: 317500000, contractAmt: 317500000, totalCumulative: 317500000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 159, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70035748', projectName: '기타/차량 임대차 계약', workType: '기타', startDateOrig: '2021-07-01', endDateOrig: '2026-06-30', startDateRev: '', endDateRev: '', apprAmtOrig: 20040000, apprAmtRev: 0, contractAmt: 20040000, totalCumulative: 18704000, remainingAmt: 1336000, isSettled: 'false', currency: 'KRW', spi: 0.98, team: '지원팀' },
  { id: 160, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)지오텍코리아', prNo: '30098007', projectName: '보링그라우팅공사/부력방지앵커(종점부)', workType: '보링그라우팅공사', startDateOrig: '2021-06-29', endDateOrig: '2024-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 1627000000, apprAmtRev: 609900000, contractAmt: 609900000, totalCumulative: 609900000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '토목사업팀' },
  { id: 161, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)골든엔지니어링', prNo: '70034967', projectName: '(용역)가시설 및 갱문 변경설계(시종점)', workType: '(위탁용역)토목설계/터널/지반', startDateOrig: '2021-04-23', endDateOrig: '2024-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 129000000, apprAmtRev: 208500000, contractAmt: 208500000, totalCumulative: 208500000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '기술지원팀' },
  { id: 162, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70034895', projectName: '기타/차량 임대차 계약', workType: '기타', startDateOrig: '2021-04-01', endDateOrig: '2026-03-31', startDateRev: '', endDateRev: '', apprAmtOrig: 34200000, apprAmtRev: 0, contractAmt: 34200000, totalCumulative: 33630000, remainingAmt: 570000, isSettled: 'false', currency: 'KRW', spi: 0.98, team: '지원팀' },
  { id: 163, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)에스코컨설턴트', prNo: '70034822', projectName: '(위탁용역)토목설계/터널/지반/갱문변경설계 및 3차원수', workType: '(위탁용역)토목설계/터널/지반', startDateOrig: '2021-03-15', endDateOrig: '2021-10-31', startDateRev: '', endDateRev: '', apprAmtOrig: 50000000, apprAmtRev: 0, contractAmt: 50000000, totalCumulative: 50000000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '기술지원팀' },
  { id: 164, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '주식회사 선광티앤에스', prNo: '70034728', projectName: '기타/방사성동위원소 사용인허가 및 안전관리대행', workType: '기타', startDateOrig: '2021-02-26', endDateOrig: '2027-01-31', startDateRev: '', endDateRev: '', apprAmtOrig: 26482000, apprAmtRev: 35032000, contractAmt: 35032000, totalCumulative: 29382000, remainingAmt: 5650000, isSettled: 'false', currency: 'KRW', spi: 0.98, team: '지원팀' },
  { id: 165, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '제일씨오엠', prNo: '70034576', projectName: '(위탁용역)전시/홍보/상황실 현황판/가설홍보실', workType: '(위탁용역)전시/홍보/상황실 현황판', startDateOrig: '2021-02-22', endDateOrig: '2022-02-28', startDateRev: '', endDateRev: '', apprAmtOrig: 1150000000, apprAmtRev: 1358750000, contractAmt: 1358750000, totalCumulative: 1358750000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '기술지원팀' },
  { id: 166, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70034257', projectName: '기타/차량 임대차 계약', workType: '기타', startDateOrig: '2021-01-13', endDateOrig: '2027-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 20040000, apprAmtRev: 23448000, contractAmt: 23448000, totalCumulative: 20608000, remainingAmt: 2840000, isSettled: 'false', currency: 'KRW', spi: 1.18, team: '지원팀' },
  { id: 167, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '국도안전관리(주)', prNo: '70034154', projectName: '(위탁용역)입주관리/현장경비/현장사무실 경비용역', workType: '(위탁용역)입주관리/현장경비', startDateOrig: '2021-01-29', endDateOrig: '2027-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 33101945, apprAmtRev: 239752330, contractAmt: 239752330, totalCumulative: 200752330, remainingAmt: 39000000, isSettled: 'false', currency: 'KRW', spi: 1.12, team: '기술지원팀' },
  { id: 168, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)이피에스엔지니어링', prNo: '70034337', projectName: '토목지반 설계변경 용역(가시설 굴착선 변경)', workType: '(위탁용역)토목설계/터널/지반', startDateOrig: '2021-01-04', endDateOrig: '2021-06-30', startDateRev: '', endDateRev: '', apprAmtOrig: 20000000, apprAmtRev: 43000000, contractAmt: 43000000, totalCumulative: 43000000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '기술지원팀' },
  { id: 169, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '청한지오텍(주)', prNo: '70033826', projectName: '(위탁용역)계측/계측관리/연약지반 계측관리 용역 (2구', workType: '(위탁용역)계측/계측관리', startDateOrig: '2021-01-05', endDateOrig: '2026-04-12', startDateRev: '', endDateRev: '', apprAmtOrig: 115884000, apprAmtRev: 146923452, contractAmt: 146923452, totalCumulative: 125597000, remainingAmt: 21326452, isSettled: 'false', currency: 'KRW', spi: 0.86, team: '기술지원팀' },
  { id: 170, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '성하지질공업(주)', prNo: '30095143', projectName: '보링그라우팅공사/터널 저압분사그라우팅(종점부)', workType: '보링그라우팅공사', startDateOrig: '2021-01-04', endDateOrig: '2021-10-31', startDateRev: '', endDateRev: '', apprAmtOrig: 635800000, apprAmtRev: 609000000, contractAmt: 609000000, totalCumulative: 609000000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '토목사업팀' },
  { id: 171, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)다원', prNo: '30094423', projectName: '조경식재/가설홍보관 조경공사', workType: '조경식재', startDateOrig: '2020-10-20', endDateOrig: '2021-07-31', startDateRev: '', endDateRev: '', apprAmtOrig: 29800000, apprAmtRev: 44300000, contractAmt: 44300000, totalCumulative: 44300000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '건축사업팀' },
  { id: 172, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70033531', projectName: '기타/차량 임대차 계약', workType: '기타', startDateOrig: '2020-10-12', endDateOrig: '2026-10-11', startDateRev: '', endDateRev: '', apprAmtOrig: 37920000, apprAmtRev: 44364000, contractAmt: 44364000, totalCumulative: 39531000, remainingAmt: 4833000, isSettled: 'false', currency: 'KRW', spi: 0.98, team: '지원팀' },
  { id: 173, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)이제이텍', prNo: '70033613', projectName: '계측관리/터널 및 가시설 외 계측관리 용역', workType: '(위탁용역)계측/계측관리', startDateOrig: '2020-10-06', endDateOrig: '2026-04-26', startDateRev: '', endDateRev: '', apprAmtOrig: 1297000000, apprAmtRev: 1542689500, contractAmt: 1542689500, totalCumulative: 1146743124, remainingAmt: 395946376, isSettled: 'false', currency: 'KRW', spi: 0.75, team: '기술지원팀' },
  { id: 174, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '군산대학교산학협력단', prNo: '70033576', projectName: '환경측정/어업 피해 조사 용역(군산대학교)', workType: '(위탁용역)학술용역/환경측정', startDateOrig: '2020-09-17', endDateOrig: '2021-06-30', startDateRev: '', endDateRev: '', apprAmtOrig: 90134600, apprAmtRev: 0, contractAmt: 90134600, totalCumulative: 90134600, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '기술지원팀' },
  { id: 175, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '전남대학교 산학협력단 여수산학협력본부', prNo: '70033577', projectName: '환경측정/어업 피해 및 어업량 조사용역(전남대학교)', workType: '(위탁용역)학술용역/환경측정', startDateOrig: '2020-09-17', endDateOrig: '2021-06-30', startDateRev: '', endDateRev: '', apprAmtOrig: 145454545, apprAmtRev: 0, contractAmt: 145454545, totalCumulative: 145454545, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '기술지원팀' },
  { id: 176, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '주식회사 리얼티뱅크감정평가법인', prNo: '70033579', projectName: '환경측정/어업손실액 감정평가', workType: '(위탁용역)학술용역/환경측정', startDateOrig: '2020-09-17', endDateOrig: '2021-06-30', startDateRev: '', endDateRev: '', apprAmtOrig: 17580000, apprAmtRev: 0, contractAmt: 17580000, totalCumulative: 17580000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '기술지원팀' },
  { id: 177, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '주식회사 감정평가법인 대일감정원', prNo: '70033593', projectName: '환경측정/어획량조사 및 어업 손실액 감정용역', workType: '(위탁용역)학술용역/환경측정', startDateOrig: '2020-09-17', endDateOrig: '2021-06-30', startDateRev: '', endDateRev: '', apprAmtOrig: 59000000, apprAmtRev: 0, contractAmt: 59000000, totalCumulative: 59000000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '기술지원팀' },
  { id: 178, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '동흥개발(주)', prNo: '30093549', projectName: '토공구조물공사/토공 및 구조물공사(2구간)', workType: '토공구조물공사', startDateOrig: '2020-09-07', endDateOrig: '2026-04-26', startDateRev: '', endDateRev: '', apprAmtOrig: 25980000000, apprAmtRev: 36051000000, contractAmt: 35300000000, totalCumulative: 22099560000, remainingAmt: 13200440000, isSettled: 'false', currency: 'KRW', spi: 0.63, team: '토목사업팀' },
  { id: 179, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)지티이건설', prNo: '30093799', projectName: '보링그라우팅공사/심층혼합처리공(DCM)', workType: '보링그라우팅공사', startDateOrig: '2020-09-07', endDateOrig: '2023-10-31', startDateRev: '', endDateRev: '', apprAmtOrig: 1198050537, apprAmtRev: 1260600000, contractAmt: 1260600000, totalCumulative: 1260600000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '토목사업팀' },
  { id: 180, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '세왕전력(주)', prNo: '30093911', projectName: '가설전기공사/가설전기 내선공사', workType: '가설전기공사', startDateOrig: '2020-09-04', endDateOrig: '2021-06-30', startDateRev: '', endDateRev: '', apprAmtOrig: 72800000, apprAmtRev: 84900000, contractAmt: 84900000, totalCumulative: 84900000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '전기기계팀' },
  { id: 181, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)대농구조안전연구소', prNo: '70033225', projectName: '기타/연도변조사', workType: '기타', startDateOrig: '2020-08-12', endDateOrig: '2021-03-31', startDateRev: '', endDateRev: '', apprAmtOrig: 29135000, apprAmtRev: 26383000, contractAmt: 26383000, totalCumulative: 26383000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 182, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)상아매니지먼트컨설팅', prNo: '70033224', projectName: '기타/스마트대시보드 용역', workType: '기타', startDateOrig: '2020-09-16', endDateOrig: '2020-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 148000000, apprAmtRev: 194000000, contractAmt: 194000000, totalCumulative: 194000000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 183, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)동아지질', prNo: '30092834', projectName: '보링그라우팅/TBM 터널시공', workType: '보링그라우팅공사', startDateOrig: '2020-07-30', endDateOrig: '2027-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 79300000000, apprAmtRev: 104166000000, contractAmt: 104166000000, totalCumulative: 76762000000, remainingAmt: 27404000000, isSettled: 'false', currency: 'KRW', spi: 0.97, team: '토목사업팀' },
  { id: 184, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)대진건업 Daejin Corporation', prNo: '10330777', projectName: '가설건물 조립 설치/가설사무실 건물 축조', workType: '가설건물 조립 설치', startDateOrig: '2020-08-13', endDateOrig: '2021-06-30', startDateRev: '', endDateRev: '', apprAmtOrig: 729680000, apprAmtRev: 631000000, contractAmt: 631000000, totalCumulative: 631000000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 185, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70033111', projectName: '기타/차량임대차 계약', workType: '기타', startDateOrig: '2020-07-27', endDateOrig: '2025-09-30', startDateRev: '', endDateRev: '', apprAmtOrig: 25374000, apprAmtRev: 26092000, contractAmt: 26092000, totalCumulative: 26092000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 186, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70033112', projectName: '기타/차량임대차 계약', workType: '기타', startDateOrig: '2020-08-28', endDateOrig: '2026-08-27', startDateRev: '', endDateRev: '', apprAmtOrig: 25374000, apprAmtRev: 29682000, contractAmt: 29682000, totalCumulative: 27528000, remainingAmt: 2154000, isSettled: 'false', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 187, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '주식회사 그룹엠제이', prNo: '70032985', projectName: 'CG/동영상/홍보동영상 제작 납품', workType: '(위탁용역)전시/홍보/CG/동영상', startDateOrig: '2020-07-09', endDateOrig: '2021-04-30', startDateRev: '', endDateRev: '', apprAmtOrig: 200000000, apprAmtRev: 0, contractAmt: 200000000, totalCumulative: 200000000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '기술지원팀' },
  { id: 188, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '신성공영(주)', prNo: '30093211', projectName: '폐수정화조공사/가설정화조', workType: '폐수정화조공사', startDateOrig: '2020-07-09', endDateOrig: '2026-04-26', startDateRev: '', endDateRev: '', apprAmtOrig: 137000000, apprAmtRev: 0, contractAmt: 137000000, totalCumulative: 116626000, remainingAmt: 20374000, isSettled: 'false', currency: 'KRW', spi: 0.86, team: '지원팀' },
  { id: 189, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)대농구조안전연구소', prNo: '70032972', projectName: '안전점검(시설물)/정기안전점검', workType: '(위탁용역)품질/안전/시설물안전점검', startDateOrig: '2020-11-17', endDateOrig: '2026-04-26', startDateRev: '', endDateRev: '', apprAmtOrig: 37800000, apprAmtRev: 57600000, contractAmt: 57600000, totalCumulative: 15000000, remainingAmt: 42600000, isSettled: 'false', currency: 'KRW', spi: 0.3, team: '기술지원팀' },
  { id: 190, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '토성개발 주식회사', prNo: '30092733', projectName: '토공구조물공사/가설사무실 부지정지', workType: '토공구조물공사', startDateOrig: '2020-06-10', endDateOrig: '2020-11-30', startDateRev: '', endDateRev: '', apprAmtOrig: 208600000, apprAmtRev: 249000000, contractAmt: 249000000, totalCumulative: 249000000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '토목사업팀' },
  { id: 191, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '세왕전력(주)', prNo: '30092673', projectName: '가설전기공사/가설전기 외선공사', workType: '가설전기공사', startDateOrig: '2020-06-01', endDateOrig: '2021-01-31', startDateRev: '', endDateRev: '', apprAmtOrig: 15270000, apprAmtRev: 25400000, contractAmt: 25400000, totalCumulative: 25400000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '전기기계팀' },
  { id: 192, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70032028', projectName: '기타/차량 임대차 계약', workType: '기타', startDateOrig: '2020-05-15', endDateOrig: '2025-02-28', startDateRev: '', endDateRev: '', apprAmtOrig: 34260000, apprAmtRev: 32547000, contractAmt: 32547000, totalCumulative: 32547000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 193, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)태성에스엔아이', prNo: '70032561', projectName: '설계-BIM(토목)/BIM 및 VR 구축 유지관리', workType: '(위탁용역)토목설계/BIM(토목)', startDateOrig: '2020-05-11', endDateOrig: '2026-04-26', startDateRev: '', endDateRev: '', apprAmtOrig: 299000000, apprAmtRev: 0, contractAmt: 299000000, totalCumulative: 146800000, remainingAmt: 152200000, isSettled: 'false', currency: 'KRW', spi: 0.5, team: '기술지원팀' },
  { id: 194, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주) 장수티엔시', prNo: '30092025', projectName: '보링그라우팅공사/부력방지앵커', workType: '보링그라우팅공사', startDateOrig: '2020-06-03', endDateOrig: '2021-06-30', startDateRev: '', endDateRev: '', apprAmtOrig: 2126800000, apprAmtRev: 0, contractAmt: 0, totalCumulative: 0, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '토목사업팀' },
  { id: 195, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)쏘일테크엔지니어링', prNo: '70032510', projectName: '지반조사/시공중 지반조사', workType: '(위탁용역)지반조사/지반조사', startDateOrig: '2020-05-08', endDateOrig: '2026-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 558082600, apprAmtRev: 487488100, contractAmt: 487488100, totalCumulative: 402735100, remainingAmt: 84753000, isSettled: 'false', currency: 'KRW', spi: 0.93, team: '기술지원팀' },
  { id: 196, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '한강건설안전㈜', prNo: '70032470', projectName: '안전관리계획서/안전관리계획서 작성 외', workType: '(위탁용역)품질/안전/안전관리계획서', startDateOrig: '2020-04-27', endDateOrig: '2022-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 17600000, apprAmtRev: 0, contractAmt: 17600000, totalCumulative: 17600000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '기술지원팀' },
  { id: 197, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)예담엔지니어링', prNo: '70032412', projectName: '설계-설계도서검토(토목)/설계도서 검토', workType: '(위탁용역)설계검토/도서검토(토목)', startDateOrig: '2020-04-14', endDateOrig: '2020-05-31', startDateRev: '', endDateRev: '', apprAmtOrig: 25000000, apprAmtRev: 7050000, contractAmt: 7050000, totalCumulative: 7050000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '기술지원팀' },
  { id: 198, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)삼송마그마', prNo: '30092120', projectName: '방수공사/개착구조물 방수', workType: '방수공사', startDateOrig: '2020-10-05', endDateOrig: '2027-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 1369000000, apprAmtRev: 3415500000, contractAmt: 3415500000, totalCumulative: 232100000, remainingAmt: 3183400000, isSettled: 'false', currency: 'KRW', spi: 0.3, team: '건축사업팀' },
  { id: 199, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)케이지에스테크', prNo: '70032281', projectName: '측량(GIS)/착공전 측량', workType: '(위탁용역)측량/GIS', startDateOrig: '2020-03-30', endDateOrig: '2020-07-31', startDateRev: '', endDateRev: '', apprAmtOrig: 38000000, apprAmtRev: 0, contractAmt: 38000000, totalCumulative: 38000000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '기술지원팀' },
  { id: 200, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '예도컨스텍 주식회사', prNo: '30091904', projectName: '포장공사/다이아몬드 그라인딩', workType: '포장공사', startDateOrig: '2020-04-13', endDateOrig: '2026-04-01', startDateRev: '', endDateRev: '', apprAmtOrig: 394000000, apprAmtRev: 702000000, contractAmt: 626900000, totalCumulative: 0, remainingAmt: 626900000, isSettled: 'false', currency: 'KRW', spi: 0.3, team: '토목사업팀' },
  { id: 201, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '경영정보연구원', prNo: '70032260', projectName: 'ESC/공기연장클레임/ESC 금액산정 용역', workType: '(위탁용역)보고서/ESC', startDateOrig: '2020-04-01', endDateOrig: '2026-04-01', startDateRev: '', endDateRev: '', apprAmtOrig: 12300000, apprAmtRev: 20300000, contractAmt: 20300000, totalCumulative: 14300000, remainingAmt: 6000000, isSettled: 'false', currency: 'KRW', spi: 0.71, team: '기술지원팀' },
  { id: 202, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70032041', projectName: '기타/차량 임대차 계약', workType: '기타', startDateOrig: '2020-03-26', endDateOrig: '2026-04-30', startDateRev: '', endDateRev: '', apprAmtOrig: 22860000, apprAmtRev: 26748000, contractAmt: 26748000, totalCumulative: 26424000, remainingAmt: 324000, isSettled: 'false', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 203, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70031893', projectName: '기타/차량 임대차 계약', workType: '기타', startDateOrig: '2020-03-11', endDateOrig: '2025-03-11', startDateRev: '', endDateRev: '', apprAmtOrig: 34260000, apprAmtRev: 33994891, contractAmt: 33994891, totalCumulative: 33994891, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 204, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)케이지에스테크', prNo: '70031714', projectName: '시공측량/시공측량', workType: '(위탁용역)측량/시공측량', startDateOrig: '2020-01-02', endDateOrig: '2027-01-31', startDateRev: '', endDateRev: '', apprAmtOrig: 135840000, apprAmtRev: 1877095322, contractAmt: 1877095322, totalCumulative: 1877095322, remainingAmt: 0, isSettled: 'false', currency: 'KRW', spi: 1.13, team: '기술지원팀' },
  { id: 205, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '현대캐피탈', prNo: '70031177', projectName: '기타/차량 임대차 계약', workType: '기타', startDateOrig: '2019-11-11', endDateOrig: '2024-11-30', startDateRev: '', endDateRev: '', apprAmtOrig: 29160000, apprAmtRev: 31644000, contractAmt: 31644000, totalCumulative: 31644000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '지원팀' },
  { id: 206, siteCode: 'I34A', siteName: '김포-파주 고속도로 2공구', vendor: '(주)삼보기술단', prNo: '70031060', projectName: '설계-토목(도로/공항)/자유로IC 설계용역', workType: '(위탁용역)토목설계/도로/공항', startDateOrig: '2019-10-18', endDateOrig: '2019-12-31', startDateRev: '', endDateRev: '', apprAmtOrig: 1392000000, apprAmtRev: 0, contractAmt: 1392000000, totalCumulative: 1392000000, remainingAmt: 0, isSettled: 'true', currency: 'KRW', spi: 1.0, team: '기술지원팀' },
];

// ─── 전체 통합 데이터 ──────────────────────────────────────────
const INITIAL_DATA = [...PAMJ_DATA, ...I34A_DATA];

// ─── 공종 트리 (마일스톤 관리 탭) ─────────────────────────────────────
const MILESTONE_TREE = [
  { id: '토목', label: '토목', children: [
    { id: '토목-국내', label: '국내', children: [
      { id: '토목-국내-토공구조물', label: '토공구조물', isLeaf: true },
      { id: '토목-국내-파일', label: '파일', isLeaf: true },
      { id: '토목-국내-특수교량', label: '특수교량', isLeaf: true },
      { id: '토목-국내-포장', label: '포장', isLeaf: true },
      { id: '토목-국내-수중준설', label: '수중/준설', isLeaf: true },
    ]},
    { id: '토목-해외', label: '해외', children: [
      { id: '토목-해외-Pile', label: 'Pile Work', isLeaf: true },
      { id: '토목-해외-Conc', label: "Con'c Structure Work", isLeaf: true },
      { id: '토목-해외-Tunnel', label: 'Tunnel Work', isLeaf: true },
      { id: '토목-해외-Bridge', label: 'Bridge Work', isLeaf: true },
      { id: '토목-해외-Road', label: 'Road Work', isLeaf: true },
      { id: '토목-해외-Marine', label: 'Marine Work', isLeaf: true },
      { id: '토목-해외-Dredging', label: 'Dredging Work', isLeaf: true },
    ]},
  ]},
  { id: '회전장치', label: '회전장치', children: [
    { id: '회전장치-국내', label: '국내', children: [{ id: '회전장치-국내-1', label: '표준 공종 1', isLeaf: true }] },
    { id: '회전장치-해외', label: '해외', children: [{ id: '회전장치-해외-1', label: '표준 공종 1', isLeaf: true }] },
  ]},
  { id: '전기계장', label: '전기계장', children: [
    { id: '전기계장-국내', label: '국내', children: [{ id: '전기계장-국내-1', label: '표준 공종 1', isLeaf: true }] },
    { id: '전기계장-해외', label: '해외', children: [{ id: '전기계장-해외-1', label: '표준 공종 1', isLeaf: true }] },
  ]},
];

const DEFAULT_LEAF_MILESTONES = [
  { id: 1, name: '착공/착수 승인', order: 1, requiredDocs: '착공·착수 승인서' },
  { id: 2, name: '시공 계획·자재 발주', order: 2, requiredDocs: '시공 계획서, 발주 내역' },
  { id: 3, name: '현장 착수', order: 3, requiredDocs: '착수 일지·사진' },
  { id: 4, name: '1차 자재 반입 완료', order: 4, requiredDocs: '반입 검수서' },
  { id: 5, name: '중간 기성·검측', order: 5, requiredDocs: '기성 증빙·검측 기록' },
  { id: 6, name: '준공 검사', order: 6, requiredDocs: '준공 검사서' },
  { id: 7, name: '이행 완료(청산)', order: 7, requiredDocs: '청산 확정서' },
];

// ─── 헬퍼 함수 ──────────────────────────────────────────────
const calculateProgress = (cumulative, contract) => {
  if (!contract || contract === 0) return 0;
  return ((cumulative / contract) * 100).toFixed(1);
};

const formatValue = (val, currency) => {
  if (typeof val !== 'number') return val;
  return val.toLocaleString(undefined, { minimumFractionDigits: 0 });
};

const formatContractAmountByUnit = (val, currency) => {
  if (typeof val !== 'number') return val;
  if (currency === 'USD') {
    return (val / 1000).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 1 });
  }
  // KRW: 백만원 단위
  return (val / 1000000).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 1 });
};

const getContractAmountUnitLabel = (currency) => (currency === 'USD' ? '천USD' : '백만원');

const formatPrNoForDisplay = (prNo) => {
  if (typeof prNo !== 'string') return prNo;
  if (!/^\d+$/.test(prNo)) return prNo;
  const trimmed = prNo.replace(/^0+/, '');
  return trimmed === '' ? '0' : trimmed;
};

// ─── 현장 표시 헬퍼(국내: 코드+현장명) ───────────────────────────
const buildSiteMetaByCode = (data) => {
  // siteCode별로 대표 siteName을 뽑아두는 맵(옵션/라벨 표시용)
  // - 우선순위: 국내(KRW) 데이터에 있는 siteName → 그 외 siteName
  const map = new Map();
  data.forEach((row) => {
    if (!row?.siteCode) return;
    const existing = map.get(row.siteCode);
    const isDomestic = row.currency === 'KRW';
    const siteName = row.siteName || '';

    if (!existing) {
      map.set(row.siteCode, { siteName, isDomestic });
      return;
    }

    // 이미 값이 있더라도, 국내의 siteName이 더 신뢰도가 높다고 가정하고 덮어씀
    if (isDomestic && siteName) {
      map.set(row.siteCode, { siteName, isDomestic: true });
      return;
    }

    // 기존에 이름이 없고, 새로 들어온 이름이 있으면 보완
    if (!existing.siteName && siteName) {
      map.set(row.siteCode, { siteName, isDomestic: existing.isDomestic || isDomestic });
    }
  });
  return map;
};

const formatSiteLabel = (siteCode, siteMetaByCode) => {
  const meta = siteMetaByCode?.get?.(siteCode);
  if (!meta) return siteCode;
  if (meta.isDomestic && meta.siteName) return `${siteCode} (${meta.siteName})`;
  return siteCode;
};

const getSPIStatus = (spi) => {
  if (spi >= 1.1) return STATUS_CONFIG.excellent;
  if (spi >= 1.0) return STATUS_CONFIG.normal;
  if (spi >= 0.9) return STATUS_CONFIG.caution;
  if (spi >= 0.8) return STATUS_CONFIG.warning;
  return STATUS_CONFIG.crisis;
};

// ─── EV/PV 기반 SPI (계약별 일할계산) ─────────────────────────────
// EV = 기성누계(totalCumulative)
// PV = (현재 경과일수 / 총 공사일수) × 계약금액(contractAmt)
// SPI = EV / PV  ※ 일정은 변경 시작·종료가 모두 있으면 변경, 아니면 당초
const parseDateForEVPV = (s) => {
  if (s == null || String(s).trim() === '') return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
};

const getPlanScheduleForSPI = (row) => {
  const rs = parseDateForEVPV(row.startDateRev);
  const re = parseDateForEVPV(row.endDateRev);
  if (rs && re) return { start: rs, end: re, label: '변경' };
  const os = parseDateForEVPV(row.startDateOrig);
  const oe = parseDateForEVPV(row.endDateOrig);
  if (os && oe) return { start: os, end: oe, label: '당초' };
  return null;
};

const computeSPIFromEVPV = (row) => {
  const ev = Number(row.totalCumulative) || 0;
  const bac = Number(row.contractAmt) || 0;
  const sched = getPlanScheduleForSPI(row);

  if (!sched || bac <= 0) {
    const fb = Number(row.spi);
    return {
      ev,
      pv: null,
      spi: Number.isFinite(fb) ? fb : 1,
      elapsedDays: null,
      totalDays: null,
      fallback: true,
      scheduleLabel: null,
    };
  }

  const start = new Date(sched.start);
  const end = new Date(sched.end);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const msDay = 86400000;
  const totalDays = Math.max(1, Math.round((end - start) / msDay));

  let elapsedDays;
  if (today < start) elapsedDays = 0;
  else if (today > end) elapsedDays = totalDays;
  else elapsedDays = Math.max(0, Math.min(totalDays, Math.round((today - start) / msDay)));

  const pv = (elapsedDays / totalDays) * bac;

  let spi;
  if (pv <= 0) {
    if (ev <= 0) spi = 1;
    else {
      const fb = Number(row.spi);
      spi = Number.isFinite(fb) ? fb : 1;
    }
  } else {
    spi = ev / pv;
  }

  if (!Number.isFinite(spi) || spi < 0) {
    const fb = Number(row.spi);
    spi = Number.isFinite(fb) ? fb : 1;
  }

  return {
    ev,
    pv,
    spi,
    elapsedDays,
    totalDays,
    fallback: false,
    scheduleLabel: sched.label,
  };
};

/** 화면·집계용 SPI (EV/PV 산출, 불가 시 데이터의 spi) */
const getComputedSPI = (row) => computeSPIFromEVPV(row).spi;

// ─── SPI 추이(최근 3개월) 표시용 ──────────────────────────────────
// row.spiHistory 예시: [1.02, 0.98, 0.95] (3개월 전 → 최근)
// - 최근 값이 3개월 전보다 충분히 내려가면: 악화
// - 충분히 올라가면: 개선
// - 그 외: 유지
const getSPITrend3m = (row) => {
  const history = row?.spiHistory;
  if (!Array.isArray(history) || history.length < 2) {
    return { label: '유지', key: 'flat', isEstimated: true };
  }
  const first = Number(history[0]);
  const last = Number(history[history.length - 1]);
  if (!Number.isFinite(first) || !Number.isFinite(last)) {
    return { label: '유지', key: 'flat', isEstimated: true };
  }
  const diff = last - first;
  const threshold = 0.03; // 작은 변동은 '유지'로 묶기 위한 임계값(±0.03)
  if (diff >= threshold) return { label: '개선', key: 'up', isEstimated: false };
  if (diff <= -threshold) return { label: '악화', key: 'down', isEstimated: false };
  return { label: '유지', key: 'flat', isEstimated: false };
};

// 월별 SPI 차트 데이터 생성
// 우선순위:
// 1) row.spiMonthlyHistory = [{ month: '2026-01', spi: 0.98 }, ...] (권장)
// 2) row.spiHistory = [1.02, 0.98, 0.95] (과거 → 최근) 를 현재월 기준으로 월 라벨 자동 생성
const buildSPIMonthlySeries = (row) => {
  const monthly = row?.spiMonthlyHistory;
  if (Array.isArray(monthly) && monthly.length > 0) {
    const cleaned = monthly
      .map((d) => ({ month: String(d.month || ''), spi: Number(d.spi) }))
      .filter((d) => d.month && Number.isFinite(d.spi));
    return { series: cleaned, isEstimated: cleaned.length === 0, isSample: false };
  }

  const history = row?.spiHistory;
  if (Array.isArray(history) && history.length > 0) {
    const now = new Date();
    const values = history.map((v) => Number(v)).filter((v) => Number.isFinite(v));
    const n = values.length;
    const months = Array.from({ length: n }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      return `${yyyy}-${mm}`;
    });
    return {
      series: months.map((m, i) => ({ month: m, spi: values[i] })),
      isEstimated: false,
      isSample: false,
    };
  }

  // 이력이 없으면: 사용자가 구현 확인을 할 수 있도록 샘플 데이터를 생성해 표시
  // (화면에 [SAMPLE]로 명기)
  const seed = Number.isFinite(Number(row?.id)) ? Number(row.id) : 1;
  const rng = (() => {
    // 간단한 결정적 난수(LCG) - 같은 id면 같은 샘플이 나오도록
    let s = (seed * 9301 + 49297) % 233280;
    return () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  })();

  const base = Number.isFinite(getComputedSPI(row)) ? getComputedSPI(row) : 1.0;
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return `${yyyy}-${mm}`;
  });

  // base를 중심으로 완만한 추이를 만들되, 변동 폭은 과하지 않게 제한
  let prev = Math.max(0.6, Math.min(1.4, base));
  const series = months.map((m, idx) => {
    const drift = (rng() - 0.5) * 0.06; // -0.03 ~ +0.03
    const step = idx === 0 ? 0 : drift;
    prev = Math.max(0.6, Math.min(1.4, prev + step));
    return { month: m, spi: Number(prev.toFixed(2)) };
  });

  return { series, isEstimated: true, isSample: true };
};

// ─── 커스텀 훅: 필터 ──────────────────────────────────────────
function useFilter(data) {
  const [filters, setFilters] = useState({ site: 'all', vendor: 'all', team: 'all', region: 'all' });
  const regionScopedData = useMemo(() => {
    // [구분] 선택에 맞춰 드롭다운 옵션도 같이 스코프를 맞춤
    if (filters.region === 'domestic') return data.filter((d) => d.currency === 'KRW');
    if (filters.region === 'overseas') return data.filter((d) => d.currency !== 'KRW');
    return data;
  }, [data, filters.region]);

  const siteMetaByCode = useMemo(() => buildSiteMetaByCode(regionScopedData), [regionScopedData]);
  const siteOptions = useMemo(() => [...new Set(regionScopedData.map(d => d.siteCode))].sort(), [regionScopedData]);

  const vendorOptions = useMemo(() => {
    const base = filters.site !== 'all'
      ? regionScopedData.filter((d) => d.siteCode === filters.site)
      : regionScopedData;
    return [...new Set(base.map(d => d.vendor))].sort();
  }, [regionScopedData, filters.site]);

  const filtered = useMemo(() => data.filter(row => {
    if (filters.region !== 'all') {
      const isDomestic = row.currency === 'KRW';
      if (filters.region === 'domestic' && !isDomestic) return false;
      if (filters.region === 'overseas' && isDomestic) return false;
    }
    if (filters.site !== 'all' && row.siteCode !== filters.site) return false;
    if (filters.vendor !== 'all' && row.vendor !== filters.vendor) return false;
    if (filters.team !== 'all' && row.team !== filters.team) return false;
    return true;
  }), [data, filters]);

  const reset = useCallback(() => setFilters({ site: 'all', vendor: 'all', team: 'all', region: 'all' }), []);
  return { filters, setFilters, filtered, reset, siteOptions, vendorOptions, siteMetaByCode };
}

// ─── 날짜 파싱(수행기간 간트용) ───────────────────────────────────
const parseContractDate = (s) => {
  if (s == null || String(s).trim() === '') return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
};

// ─── 상세 계약 정보: 당초·변경 수행기간 간트 + 현재 시점 표시 ───────────
function DetailContractPeriodGantt({ row }) {
  const origStart = parseContractDate(row.startDateOrig);
  const origEnd = parseContractDate(row.endDateOrig);
  const revStart = parseContractDate(row.startDateRev);
  const revEnd = parseContractDate(row.endDateRev);
  const hasRevision = !!(revStart && revEnd);

  const now = new Date();
  const nowLabel = now.toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' });

  const allDates = [origStart, origEnd, now, revStart, revEnd].filter(Boolean);
  if (allDates.length < 1 || !origStart || !origEnd) {
    return <p className="text-sm text-slate-500">표시할 수행기간(당초 시작·종료일) 데이터가 없습니다.</p>;
  }

  let minT = Math.min(...allDates.map((d) => d.getTime()));
  let maxT = Math.max(...allDates.map((d) => d.getTime()));
  if (minT === maxT) {
    minT -= 86400000 * 14;
    maxT += 86400000 * 14;
  }
  const pad = (maxT - minT) * 0.04;
  minT -= pad;
  maxT += pad;
  const range = maxT - minT || 1;

  const pct = (d) => ((d.getTime() - minT) / range) * 100;
  const barWidth = (s, e) => Math.max(0.3, ((e.getTime() - s.getTime()) / range) * 100);
  const nowPct = ((now.getTime() - minT) / range) * 100;
  const showNowLine = now.getTime() >= minT && now.getTime() <= maxT;

  const fmtEdge = (d) => (d ? d.toLocaleDateString('ko-KR') : '-');

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-500 leading-relaxed">
        당초·변경 공사의 시작일·종료일을 같은 타임라인에 표시합니다.
        <span className="text-red-600 font-semibold"> 빨간 세로선</span>은 현재 시점({nowLabel})입니다.
      </p>
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="flex justify-between items-center px-3 py-2 bg-slate-50 border-b border-slate-100 text-[11px] text-slate-500">
          <span>{new Date(minT).toLocaleDateString('ko-KR')}</span>
          <span>{new Date(maxT).toLocaleDateString('ko-KR')}</span>
        </div>
        <div className="p-3 pb-10">
          <div className="flex gap-3">
            <div className="w-24 shrink-0 space-y-10 pt-2">
              <div>
                <p className="text-xs font-bold text-slate-800">당초</p>
                <p className="text-[10px] text-slate-400 mt-0.5">당초 시작·종료</p>
              </div>
              <div>
                <p className={`text-xs font-bold ${hasRevision ? 'text-slate-800' : 'text-slate-400'}`}>변경</p>
                <p className="text-[10px] text-slate-400 mt-0.5">변경 시작·종료</p>
              </div>
            </div>
            <div className="flex-1 min-w-0 relative">
              {/* 두 행의 막대 영역 위에 세로로 관통하는 &quot;현재 시점&quot; 선 */}
              {showNowLine && (
                <div
                  className="absolute top-0 bottom-0 z-20 w-px bg-red-500 pointer-events-none"
                  style={{ left: `${nowPct}%` }}
                  title={`현재 시점 ${nowLabel}`}
                >
                  <span className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-bold text-red-600 bg-white px-1 rounded border border-red-200 shadow-sm">
                    현재
                  </span>
                </div>
              )}
              <div className="space-y-8">
                <div className="relative h-10 rounded-md bg-slate-100">
                  <div
                    className="absolute top-1/2 -translate-y-1/2 h-6 rounded-md bg-blue-500 shadow-sm"
                    style={{ left: `${pct(origStart)}%`, width: `${barWidth(origStart, origEnd)}%` }}
                    title={`당초 ${row.startDateOrig} ~ ${row.endDateOrig}`}
                  />
                  <div className="absolute -bottom-5 left-0 right-0 flex justify-between text-[10px] text-slate-500 pointer-events-none">
                    <span>{fmtEdge(origStart)}</span>
                    <span>{fmtEdge(origEnd)}</span>
                  </div>
                </div>
                {hasRevision ? (
                  <div className="relative h-10 rounded-md bg-slate-100">
                    <div
                      className="absolute top-1/2 -translate-y-1/2 h-6 rounded-md bg-amber-500 shadow-sm"
                      style={{ left: `${pct(revStart)}%`, width: `${barWidth(revStart, revEnd)}%` }}
                      title={`변경 ${row.startDateRev} ~ ${row.endDateRev}`}
                    />
                    <div className="absolute -bottom-5 left-0 right-0 flex justify-between text-[10px] text-slate-500 pointer-events-none">
                      <span>{fmtEdge(revStart)}</span>
                      <span>{fmtEdge(revEnd)}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 pt-1">변경된 공사 시작·종료일이 없습니다.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── 컴포넌트: ContractRow ───────────────────────────────────
function ContractRow({
  row,
  onDetail,
  onOpenMilestone,
  isRiskTarget,
  isManagedRaw,
  onToggleRiskTarget,
  isCPChecked,
  onToggleCP,
  isSettled,
}) {
  const progressRate = calculateProgress(row.totalCumulative, row.contractAmt);
  const spiVal = getComputedSPI(row);
  const spiInfo = getSPIStatus(spiVal);
  const spiTrend = getSPITrend3m(row);
  const isDomestic = row.currency === 'KRW';

  return (
    <tr
      className={`hover:bg-blue-50/30 transition-colors group cursor-default ${
        isSettled
          ? 'bg-slate-100 text-slate-400'
          : isRiskTarget
            ? 'bg-amber-200/60 border-l-4 border-amber-500'
            : ''
      }`}
    >
      <td>
        {/* 국내·해외 모두 배지 + 현장코드(+국내 시 현장명) 한 줄(가로) 정렬 */}
        <div className="flex items-center gap-1.5 min-w-0">
          <span className={`shrink-0 text-[10px] px-1.5 py-0.5 rounded font-bold ${isDomestic ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
            {isDomestic ? '국내' : '해외'}
          </span>
          <div className="min-w-0 flex items-center gap-1 flex-nowrap">
            <span className="font-bold text-gray-700 shrink-0">{row.siteCode}</span>
            {isDomestic && row.siteName && (
              <>
                <span className="text-gray-300 shrink-0" aria-hidden>·</span>
                <span className="text-[11px] text-gray-500 truncate max-w-[200px]" title={row.siteName}>
                  {row.siteName}
                </span>
              </>
            )}
          </div>
        </div>
      </td>
      <td className="max-w-[140px] truncate" title={row.vendor}>{row.vendor}</td>
      <td><span className="bg-gray-100 px-2 py-1 rounded text-[11px] font-mono text-gray-600">{formatPrNoForDisplay(row.prNo)}</span></td>
      <td className="max-w-[200px] truncate font-medium" title={row.projectName}>{row.projectName}</td>
      <td className="text-right"><span className="font-mono">{formatContractAmountByUnit(row.contractAmt, row.currency)}</span><span className="text-[10px] ml-1 text-gray-400">{getContractAmountUnitLabel(row.currency)}</span></td>
      <td className="w-40">
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full transition-all duration-500" style={{ width: `${Math.min(progressRate, 100)}%`, backgroundColor: progressRate > 90 ? '#2dce89' : progressRate > 50 ? '#fb6340' : '#f5365c' }}/>
          </div>
          <span className="text-xs font-bold w-10 text-right">{progressRate}%</span>
        </div>
      </td>
      {/* SPI 지수 (별도 컬럼) — 정산 완료 건은 회색 표기, 추이 배지 없음 */}
      <td className="text-center">
        <div className="inline-flex items-center gap-2">
          {isSettled ? (
            <div className="status-badge text-[10px] inline-flex items-center gap-1 bg-slate-200 text-slate-600 border border-slate-300">
              <CheckCircle size={10} className="text-slate-500" />
              정산 완료
            </div>
          ) : (
            <>
              <div className={`status-badge text-[10px] inline-flex items-center gap-1 ${spiInfo.class}`}>
                {spiVal >= 1.0 ? <CheckCircle size={10}/> : <AlertTriangle size={10}/>}
                {`${spiVal.toFixed(2)} (${spiInfo.label})`}
              </div>
              <span
                className={`spi-trend-badge spi-trend-${spiTrend.key}`}
                title={spiTrend.isEstimated ? '최근 3개월 SPI 이력이 없어 기본값(유지)으로 표시됩니다.' : '최근 3개월 SPI 변화 추이'}
              >
                {spiTrend.label}
              </span>
            </>
          )}
        </div>
      </td>

      {/* 마일스톤: 관리대상(또는 CP)인 계약만 활성 — 클릭 시 사이드바「표준 마일스톤」탭으로 연계 */}
      <td className="text-center">
        <button
          type="button"
          disabled={!isRiskTarget}
          onClick={() => onOpenMilestone?.(row)}
          className={`inline-flex items-center justify-center bg-transparent border-0 p-0 ${
            isRiskTarget
              ? 'cursor-pointer text-slate-500 hover:text-blue-600'
              : 'cursor-not-allowed text-slate-300 opacity-60'
          }`}
          title={
            isRiskTarget
              ? '표준 마일스톤 화면으로 이동하여 이 계약에 맞게 편집·반영합니다.'
              : '「관리대상」이 체크된 계약(또는 CP 공종)만 마일스톤 편집을 사용할 수 있습니다.'
          }
          aria-label="표준 마일스톤 연계"
        >
          <ClipboardCheck size={17} strokeWidth={2} />
        </button>
      </td>

      {/* CP 공종 (체크박스 별도 컬럼) */}
      <td className="text-center">
        <input
          type="checkbox"
          checked={!!isCPChecked}
          onChange={() => onToggleCP(row.id)}
          onClick={(e) => e.stopPropagation()}
          className="h-4 w-4 accent-indigo-500 cursor-pointer"
          aria-label="CP 공종 여부"
          title="CP 공종"
        />
      </td>

      {/* 관리대상 (체크박스 별도 컬럼) */}
      <td className="text-center">
        <input
          type="checkbox"
          checked={!!isManagedRaw}
          onChange={() => onToggleRiskTarget(row.id)}
          onClick={(e) => e.stopPropagation()}
          className="h-4 w-4 accent-amber-500 cursor-pointer"
          aria-label="리스크 모니터링 관리대상 여부"
          title={isCPChecked ? 'CP 공종 체크로 관리대상 자동 포함' : '관리대상'}
          disabled={!!isCPChecked} // CP는 자동으로 관리대상에 포함되므로 해제 불가
        />
      </td>
      <td className="text-center">
        {/* 버튼 UI는 없애고, 아이콘만 클릭되도록 처리 */}
        <button
          type="button"
          onClick={() => onDetail('milestone', row)}
          className="inline-flex items-center justify-center bg-transparent border-0 p-0 cursor-pointer"
          title="상세 보기"
          aria-label="상세 보기"
        >
          {/* 눈동자(중앙)를 채워 더 명확하게 보이도록 커스텀 SVG 사용 */}
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"
              fill="none"
              stroke="#2563eb"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="12" cy="12" r="3" fill="#2563eb" />
          </svg>
        </button>
      </td>
    </tr>
  );
}

// ─── 컴포넌트: 표준 마일스톤 ─────────────────────────────────
function MilestoneTreeBranch({ node, depth, expanded, toggleExpand, selectedLeafId, onSelectLeaf }) {
  const pad = 12 + depth * 14;
  if (node.isLeaf) {
    const active = selectedLeafId === node.id;
    return (
      <button type="button" onClick={() => onSelectLeaf(node)}
        className={`w-full text-left rounded-lg px-2 py-2 text-sm border transition-colors ${active ? 'bg-blue-50 border-blue-200 text-blue-900 font-semibold' : 'border-transparent hover:bg-slate-50 text-slate-700'}`}
        style={{ paddingLeft: pad }}>
        <span className="block font-semibold text-slate-800">{node.label}</span>
      </button>
    );
  }
  const isOpen = expanded[node.id] !== false;
  return (
    <div className="mb-1">
      <button type="button" onClick={() => toggleExpand(node.id)}
        className="w-full flex items-center gap-1 text-left rounded-lg px-2 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        style={{ paddingLeft: pad }}>
        {isOpen ? <ChevronDown size={16} className="text-slate-400 shrink-0" /> : <ChevronRight size={16} className="text-slate-400 shrink-0" />}
        {node.label}
      </button>
      {isOpen && node.children && (
        <div className="border-l border-slate-100 ml-3">
          {node.children.map((ch) => (
            <MilestoneTreeBranch key={ch.id} node={ch} depth={depth + 1} expanded={expanded} toggleExpand={toggleExpand} selectedLeafId={selectedLeafId} onSelectLeaf={onSelectLeaf} />
          ))}
        </div>
      )}
    </div>
  );
}

/** 계약 ID별로 브라우저에 저장해 둔「표준 마일스톤」편집본을 읽어옵니다. 없으면 null → 화면에서는 기본 표준안을 복사해 씁니다. */
function loadContractMilestoneRows(contractId) {
  try {
    const raw = localStorage.getItem(`rms_milestone_rows_${contractId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

function MilestoneMatrixView({ linkedContract, onClearLinked }) {
  const firstLeafId = useMemo(() => {
    const walk = (nodes) => { for (const n of nodes) { if (n.isLeaf) return n.id; if (n.children) { const f = walk(n.children); if (f) return f; } } return null; };
    return walk(MILESTONE_TREE);
  }, []);
  const [selectedLeafId, setSelectedLeafId] = useState(firstLeafId);
  const [expanded, setExpanded] = useState(() => {
    const init = {};
    MILESTONE_TREE.forEach((top) => { init[top.id] = true; (top.children || []).forEach((mid) => { init[mid.id] = true; }); });
    return init;
  });
  const toggleExpand = useCallback((id) => { setExpanded((prev) => { const isOpen = prev[id] !== false; return { ...prev, [id]: !isOpen }; }); }, []);
  const selectedLeafMeta = useMemo(() => { const findLeaf = (nodes, id) => { for (const n of nodes) { if (n.isLeaf && n.id === id) return n; if (n.children) { const f = findLeaf(n.children, id); if (f) return f; } } return null; }; return findLeaf(MILESTONE_TREE, selectedLeafId); }, [selectedLeafId]);

  // 연계 계약이 있을 때만: 표준안(DEFAULT)을 복제한 뒤 입력 필드로 수정 → 저장 시 localStorage에 계약 ID 단위로 보관
  const [editableRows, setEditableRows] = useState(() => DEFAULT_LEAF_MILESTONES.map((m) => ({ ...m })));
  const [saveFlash, setSaveFlash] = useState(false);

  // 연계 계약이 바뀌면(또는 처음 들어오면) 해당 계약의 저장본 또는 기본 표준안으로 편집 행을 초기화
  useEffect(() => {
    if (!linkedContract?.id) return;
    const saved = loadContractMilestoneRows(linkedContract.id);
    setEditableRows(
      saved && saved.length
        ? saved.map((r) => ({ ...r }))
        : DEFAULT_LEAF_MILESTONES.map((m) => ({ ...m }))
    );
  }, [linkedContract?.id]);

  const handleSaveContractMilestones = useCallback(() => {
    if (!linkedContract?.id) return;
    try {
      localStorage.setItem(`rms_milestone_rows_${linkedContract.id}`, JSON.stringify(editableRows));
      setSaveFlash(true);
      setTimeout(() => setSaveFlash(false), 1800);
    } catch {
      // 저장 실패 시에도 UI는 유지
    }
  }, [linkedContract?.id, editableRows]);

  const displayRows = linkedContract ? editableRows : DEFAULT_LEAF_MILESTONES;

  return (
    <div className="space-y-6">
      {/* 리스트에서 마일스톤 클릭 시: 연계 계약 안내 + 해제 */}
      {linkedContract && (
        <div className="card p-4 border border-blue-200 bg-blue-50/90 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-blue-700 uppercase tracking-wide">관리대상 계약 연계</p>
            <p className="text-sm font-bold text-slate-800 mt-1 truncate" title={linkedContract.projectName}>
              <span className="font-mono text-blue-600 mr-2">{formatPrNoForDisplay(linkedContract.prNo)}</span>
              {linkedContract.projectName}
            </p>
            <p className="text-xs text-slate-600 mt-1">
              {linkedContract.siteCode}
              {linkedContract.siteName ? ` · ${linkedContract.siteName}` : ''}
              {linkedContract.workType ? ` · 공종: ${linkedContract.workType}` : ''}
            </p>
            <p className="text-xs text-slate-500 mt-2">
              아래 표는 이 계약에만 적용되는 편집본입니다. 공종 트리에서 유형을 고른 뒤 마일스톤·증빙을 수정하고「이 계약에 반영 저장」을 누르세요.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onClearLinked?.()}
            className="shrink-0 px-3 py-2 text-xs font-bold rounded-lg border border-blue-300 bg-white text-blue-800 hover:bg-blue-100"
          >
            연계 해제
          </button>
        </div>
      )}

      <div className="card p-4 flex items-start gap-3 border border-slate-100 bg-white">
        <ClipboardCheck className="text-blue-600 shrink-0 mt-0.5" size={22} />
        <div>
          <h3 className="font-bold text-slate-800">표준 마일스톤</h3>
          <p className="text-sm text-slate-500 mt-1">계약 건에 연결해 리스크를 관리할 때 사용하는 <strong className="text-slate-700">입력 표준안</strong>입니다.</p>
        </div>
      </div>
      <div className="flex flex-col lg:flex-row gap-6 max-h-[calc(100vh-220px)]">
        <div className="lg:w-[min(100%,380px)] shrink-0 card p-4 overflow-y-auto border border-slate-100 max-h-[70vh] lg:max-h-[calc(100vh-260px)]">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-3">공종 선택</p>
          {MILESTONE_TREE.map((top) => (<MilestoneTreeBranch key={top.id} node={top} depth={0} expanded={expanded} toggleExpand={toggleExpand} selectedLeafId={selectedLeafId} onSelectLeaf={(leaf) => setSelectedLeafId(leaf.id)} />))}
        </div>
        <div className="flex-1 min-w-0 card p-0 overflow-hidden border border-slate-100 flex flex-col max-h-[70vh] lg:max-h-[calc(100vh-260px)]">
          <div className="bg-slate-50 px-5 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-bold text-slate-800">표준 마일스톤 · 필수 증빙</h4>
              {selectedLeafMeta ? <p className="text-xs text-slate-500 mt-2">적용 공종 <span className="font-bold text-blue-700 text-sm">{selectedLeafMeta.label}</span></p> : <p className="text-xs text-slate-400 mt-1">공종을 선택해 주세요.</p>}
            </div>
            {linkedContract && (
              <div className="flex items-center gap-2">
                {saveFlash && <span className="text-xs font-bold text-emerald-600">저장되었습니다</span>}
                <button
                  type="button"
                  onClick={handleSaveContractMilestones}
                  className="px-3 py-1.5 text-xs font-bold rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                >
                  이 계약에 반영 저장
                </button>
              </div>
            )}
          </div>
          <div className="overflow-auto flex-1">
            <table className="styled-table text-[13px]">
              <thead><tr className="bg-white"><th className="w-20 text-center">순서</th><th>마일스톤</th><th className="w-2/5">필수 증빙</th></tr></thead>
              <tbody>
                {displayRows.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/80">
                    <td className="text-center font-mono text-slate-600">{m.order}</td>
                    {linkedContract ? (
                      <>
                        <td className="p-1">
                          <input
                            type="text"
                            className="w-full min-w-0 border border-slate-200 rounded px-2 py-1 text-sm font-medium text-slate-800"
                            value={m.name}
                            onChange={(e) => {
                              const v = e.target.value;
                              setEditableRows((prev) => prev.map((row) => (row.id === m.id ? { ...row, name: v } : row)));
                            }}
                          />
                        </td>
                        <td className="p-1">
                          <textarea
                            className="w-full min-w-0 border border-slate-200 rounded px-2 py-1 text-sm text-slate-600 resize-y min-h-[2.25rem]"
                            rows={2}
                            value={m.requiredDocs}
                            onChange={(e) => {
                              const v = e.target.value;
                              setEditableRows((prev) => prev.map((row) => (row.id === m.id ? { ...row, requiredDocs: v } : row)));
                            }}
                          />
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="font-medium text-slate-800">{m.name}</td>
                        <td className="text-slate-600 text-sm">{m.requiredDocs}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── 메인 대시보드 뷰 ─────────────────────────────────────────
function DashboardView({ data, onDetail, onOpenMilestone }) {
  const { filters, setFilters, filtered, reset, siteOptions, vendorOptions, siteMetaByCode } = useFilter(data);
  // 리스크 모니터링 대상(체크박스) 상태
  const [riskTargetIds, setRiskTargetIds] = useState(() => {
    // 새로고침 후에도 유지되도록 localStorage에서 복원
    try {
      const raw = localStorage.getItem('rms_riskTargetIds');
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return new Set();
      return new Set(parsed);
    } catch {
      return new Set();
    }
  });

  // CP 공종 체크 상태(새로고침 유지)
  const [cpIds, setCpIds] = useState(() => {
    try {
      const raw = localStorage.getItem('rms_cpIds');
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return new Set();
      return new Set(parsed);
    } catch {
      return new Set();
    }
  });

  // 체크된/안된 계약을 화면에서 구분해 조회하기 위한 필터
  const [riskTargetFilter, setRiskTargetFilter] = useState('all'); // all | target | nontarget

  const toggleRiskTarget = useCallback((rowId) => {
    setRiskTargetIds((prev) => {
      const next = new Set(prev);
      if (next.has(rowId)) next.delete(rowId);
      else next.add(rowId);
      return next;
    });
  }, []);

  const toggleCP = useCallback((rowId) => {
    setCpIds((prev) => {
      const next = new Set(prev);
      if (next.has(rowId)) next.delete(rowId);
      else next.add(rowId);
      return next;
    });
    // CP로 체크되면 자동으로 관리대상에 포함되도록 riskTargetIds에도 반영
    setRiskTargetIds((prev) => {
      const next = new Set(prev);
      next.add(rowId);
      return next;
    });
  }, []);

  const isManagedTarget = useCallback(
    (row) => (!row || row.isSettled === 'true') ? false : (riskTargetIds.has(row.id) || cpIds.has(row.id)),
    [riskTargetIds, cpIds]
  );

  useEffect(() => {
    // localStorage에 저장(새로고침 유지)
    try {
      localStorage.setItem('rms_riskTargetIds', JSON.stringify([...riskTargetIds]));
    } catch {
      // 저장 실패(스토리지 차단 등) 시에도 앱은 계속 동작
    }
  }, [riskTargetIds]);

  useEffect(() => {
    try {
      localStorage.setItem('rms_cpIds', JSON.stringify([...cpIds]));
    } catch {
      // 저장 실패(스토리지 차단 등) 시에도 앱은 계속 동작
    }
  }, [cpIds]);

  // 구분별 집계
  const domesticData = filtered.filter(d => d.currency === 'KRW');
  const overseasData = filtered.filter(d => d.currency !== 'KRW');
  const allSites = [...new Set(data.map(d => d.siteCode))];

  const avgProgress = (filtered.reduce((acc, cur) => acc + Number(calculateProgress(cur.totalCumulative, cur.contractAmt)), 0) / (filtered.length || 1)).toFixed(1);
  const displayed = useMemo(() => {
    // 1) 필터(체크된/미체크/전체) 적용
    const base =
      riskTargetFilter === 'target'
        ? filtered.filter((r) => isManagedTarget(r))
        : riskTargetFilter === 'nontarget'
          ? filtered.filter((r) => !isManagedTarget(r))
          : filtered;

    // 2) 관리대상(체크) 계약을 위로 정렬
    // - 기존 순서를 최대한 유지하기 위해 "안정 정렬" 방식으로 처리
    return base
      .map((row, idx) => ({ row, idx }))
      .sort((a, b) => {
        const aSettled = a.row.isSettled === 'true' ? 1 : 0;
        const bSettled = b.row.isSettled === 'true' ? 1 : 0;
        if (aSettled !== bSettled) return aSettled - bSettled; // 청산되지 않은 계약이 위로

        const aTarget = isManagedTarget(a.row) ? 1 : 0;
        const bTarget = isManagedTarget(b.row) ? 1 : 0;
        if (aTarget !== bTarget) return bTarget - aTarget; // 관리대상(1) 먼저
        return a.idx - b.idx; // 그 외는 원래 순서 유지
      })
      .map((x) => x.row);
  }, [filtered, riskTargetFilter, isManagedTarget]);

  return (
    <div className="space-y-6">
      {/* ── KPI 카드 ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={<HardHat/>} color="blue" label="모니터링 현장" value={`${allSites.length}개`} sub={`국내 ${[...new Set(domesticData.map(d=>d.siteCode))].length} · 해외 ${[...new Set(overseasData.map(d=>d.siteCode))].length}`} />
        <StatCard icon={<AlertTriangle/>} color="red" label="위기 계약 (SPI < 0.8)" value={`${filtered.filter(d => getComputedSPI(d) < 0.8).length}건`} sub={`전체 ${filtered.length}건 중`} />
        <StatCard icon={<TrendingUp/>} color="green" label="평균 기성율" value={`${avgProgress}%`} sub={`국내 ${(domesticData.reduce((a,c)=>a+Number(calculateProgress(c.totalCumulative,c.contractAmt)),0)/(domesticData.length||1)).toFixed(1)}% · 해외 ${(overseasData.reduce((a,c)=>a+Number(calculateProgress(c.totalCumulative,c.contractAmt)),0)/(overseasData.length||1)).toFixed(1)}%`} />
        <StatCard icon={<CheckCircle2/>} color="purple" label="청산 완료" value={`${filtered.filter(d => d.isSettled === 'true').length}건`} sub={`잔여 ${filtered.filter(d => d.isSettled !== 'true').length}건 진행 중`} />
      </div>

      {/* ── 필터 바 ── */}
      <div className="card p-4 flex flex-wrap items-end gap-4 shadow-sm border-none bg-white">
        {/* 국내/해외 구분 드롭다운 */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-gray-400 uppercase tracking-tight">구분</label>
          <select
            className="form-select min-w-[130px]"
            value={filters.region}
            onChange={(e) =>
              setFilters((p) => ({
                ...p,
                // 구분 변경 시, 현장/업체도 같이 초기화(국내/해외 옵션 스코프가 달라지기 때문)
                region: e.target.value,
                site: 'all',
                vendor: 'all',
              }))
            }
          >
            <option value="all">전체</option>
            <option value="domestic">국내</option>
            <option value="overseas">해외</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold text-gray-400 uppercase tracking-tight">현장코드</label>
          <select className="form-select min-w-[130px]" value={filters.site} onChange={e => setFilters(p => ({...p, site: e.target.value, vendor: 'all'}))}>
            <option value="all">전체 현장</option>
            {siteOptions.map((s) => (
              <option key={s} value={s}>
                {formatSiteLabel(s, siteMetaByCode)}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-gray-400 uppercase tracking-tight">업체명</label>
          <select className="form-select min-w-[180px]" value={filters.vendor} onChange={e => setFilters(p => ({...p, vendor: e.target.value}))}>
            <option value="all">전체 업체</option>
            {vendorOptions.map(v => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold text-gray-400 uppercase tracking-tight">모니터링 대상</label>
          <select
            className="form-select min-w-[160px]"
            value={riskTargetFilter}
            onChange={(e) => setRiskTargetFilter(e.target.value)}
          >
            <option value="all">전체 계약</option>
            <option value="target">체크된 계약만</option>
            <option value="nontarget">미체크 계약만</option>
          </select>
        </div>
        <button onClick={reset} className="btn-outline h-[38px] flex items-center gap-2 text-gray-500 border-gray-200">
          <RefreshCw size={14}/> 필터 초기화
        </button>
        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 ml-auto">
          <span className="font-bold text-gray-600">SPI 기준</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#0ea5e9]"/>우수 (≥1.1)</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#2dce89]"/>정상 (1.0~1.1)</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#fb6340]"/>주의 (0.9~1.0)</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#f5365c]"/>경고 (0.8~0.9)</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#800000]"/>위기 (&lt;0.8)</span>

          {/* SPI 산식/기준 설명 */}
          <details className="group ml-2">
            <summary className="cursor-pointer select-none text-[11px] font-bold text-slate-500 hover:text-slate-700">
              SPI 적용기준/산식
            </summary>
            <div className="mt-2 p-3 bg-slate-50 border border-slate-200 rounded-xl max-w-[520px] text-[11px] leading-relaxed text-slate-600">
              <div className="font-bold text-slate-700 mb-1">산식(개념)</div>
              <div className="font-mono">SPI = EV / PV</div>
              <ul className="mt-1 space-y-0.5">
                <li>- <b>EV</b>(Earned Value) = <b>기성누계</b> (계약 데이터의 기성 누계 금액)</li>
                <li>
                  - <b>PV</b>(Planned Value) = <b>계획 기성누계</b> = (현재 경과일수 / 총 공사일수) × <b>총 계약금</b>
                  <span className="block text-[10px] text-slate-500 mt-0.5 pl-3">※ 총 공사일·경과일은 변경 공사기간이 있으면 변경 일정, 없으면 당초 일정 기준(일 단위)</span>
                </li>
              </ul>
              <div className="mt-2 font-bold text-slate-700 mb-1">해석 기준(본 화면 · 5단계)</div>
              <div className="overflow-x-auto">
                <table className="w-full text-[11px] border-separate border-spacing-0">
                  <thead>
                    <tr className="text-slate-500">
                      <th className="text-left py-1 pr-2 border-b border-slate-200">SPI 수치 범위</th>
                      <th className="text-left py-1 pr-2 border-b border-slate-200">리스크 등급</th>
                      <th className="text-left py-1 pr-2 border-b border-slate-200">상태 해석</th>
                      <th className="text-left py-1 border-b border-slate-200">본사 외주부서 전략적 행동 강령</th>
                    </tr>
                  </thead>
                  <tbody className="text-slate-600">
                    <tr>
                      <td className="py-1 pr-2 border-b border-slate-100"><b>SPI ≥ 1.1</b></td>
                      <td className="py-1 pr-2 border-b border-slate-100"><span className="font-bold text-sky-700">우수</span></td>
                      <td className="py-1 pr-2 border-b border-slate-100">조기 완공 가능성 높음</td>
                      <td className="py-1 border-b border-slate-100">성과 보상 검토 및 우수 협력사 가점 부여</td>
                    </tr>
                    <tr>
                      <td className="py-1 pr-2 border-b border-slate-100"><b>1.0 ≤ SPI &lt; 1.1</b></td>
                      <td className="py-1 pr-2 border-b border-slate-100"><span className="font-bold text-emerald-700">정상</span></td>
                      <td className="py-1 pr-2 border-b border-slate-100">계획 대비 원활히 진행 중</td>
                      <td className="py-1 border-b border-slate-100">정기 모니터링 유지 및 현장 소통 채널 강화</td>
                    </tr>
                    <tr>
                      <td className="py-1 pr-2 border-b border-slate-100"><b>0.9 ≤ SPI &lt; 1.0</b></td>
                      <td className="py-1 pr-2 border-b border-slate-100"><span className="font-bold text-orange-700">주의</span></td>
                      <td className="py-1 pr-2 border-b border-slate-100">경미한 일정 이탈 발생</td>
                      <td className="py-1 border-b border-slate-100">지연 원인 정밀 분석 및 하도급사 경영진 면담</td>
                    </tr>
                    <tr>
                      <td className="py-1 pr-2 border-b border-slate-100"><b>0.8 ≤ SPI &lt; 0.9</b></td>
                      <td className="py-1 pr-2 border-b border-slate-100"><span className="font-bold text-rose-700">경고</span></td>
                      <td className="py-1 pr-2 border-b border-slate-100">중대한 일정 이탈 및 만회 불가</td>
                      <td className="py-1 border-b border-slate-100">만회 대책 보고서 징구 및 본사 기술 인력 강제 투입</td>
                    </tr>
                    <tr>
                      <td className="py-1 pr-2"><b>SPI &lt; 0.8</b></td>
                      <td className="py-1 pr-2"><span className="font-bold text-[#800000]">위기</span></td>
                      <td className="py-1 pr-2">공사 중단 및 부도 확실</td>
                      <td className="py-1">계약 해지 절차 착수 및 대체 업체 확보 TF 가동</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-2 text-[10px] text-slate-400">
                참고: 목록·상세의 SPI는 위 EV/PV로 계산합니다. 일정·금액이 없어 산출 불가할 때만 데이터의 SPI를 보조로 사용합니다.
              </div>
            </div>
          </details>
        </div>
      </div>

      {/* ── 계약 목록 테이블 ── */}
      <div className="card p-0 overflow-hidden shadow-xl border-none">
        <div className="bg-white px-6 py-4 border-b border-gray-50 flex justify-between items-center">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <ShieldAlert className="text-blue-500" size={18}/>
            외주 계약 리스크 현황
            <span className="text-xs font-normal text-gray-400 ml-2">
              총 {displayed.length}건 표시 중
              {filters.region === 'domestic' && ` (국내 I34A 김포-파주)`}
              {filters.region === 'overseas' && ` (해외 PAMJ)`}
            </span>
          </h3>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-300"/>국내</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-blue-100 border border-blue-300"/>해외</span>
            <span className="flex items-center gap-1 ml-2"><span className="w-3 h-3 rounded bg-amber-100 border border-amber-300"/>모니터링 대상</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-indigo-100 border border-indigo-300"/>CP 공종</span>
          </div>
        </div>
        <div className="table-responsive max-h-[560px] overflow-y-auto">
          <table className="styled-table text-[13px]">
            <thead>
              <tr className="bg-gray-50/50">
                <th className="w-28">구분/현장</th>
                <th className="w-44">업체명</th>
                <th className="w-28">승인/PR No.</th>
                <th>공사명</th>
                <th className="text-right w-32">계약금액</th>
                <th className="w-44">기성율</th>
                <th className="w-32 text-center">SPI 지수</th>
                <th className="w-20 text-center">마일스톤</th>
                <th className="w-24 text-center">CP 공종</th>
                <th className="w-24 text-center">관리대상</th>
                <th className="w-20 text-center">상세</th>
              </tr>
            </thead>
            <tbody>
              {displayed.length > 0 ? (
                displayed.map((row) => (
                  <ContractRow
                    key={row.id}
                    row={row}
                    onDetail={onDetail}
                    onOpenMilestone={onOpenMilestone}
                    isRiskTarget={isManagedTarget(row)}
                    isManagedRaw={riskTargetIds.has(row.id) || cpIds.has(row.id)}
                    onToggleRiskTarget={toggleRiskTarget}
                    isCPChecked={cpIds.has(row.id)}
                    onToggleCP={toggleCP}
                    isSettled={row.isSettled === 'true'}
                  />
                ))
              ) : (
                <tr><td colSpan={11} className="py-20 text-center text-gray-400 bg-gray-50/30"><Search size={40} className="mx-auto mb-2 opacity-20"/>검색 결과가 없습니다.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, color, label, value, sub }) {
  const colors = { blue: 'from-blue-500 to-blue-600 shadow-blue-100', red: 'from-rose-500 to-rose-600 shadow-rose-100', green: 'from-emerald-500 to-emerald-600 shadow-emerald-100', purple: 'from-violet-500 to-violet-600 shadow-violet-100' };
  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm flex items-center gap-4 border border-gray-50">
      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center text-white shadow-lg shrink-0`}>{React.cloneElement(icon, { size: 24 })}</div>
      <div className="min-w-0">
        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">{label}</p>
        <p className="text-xl font-black text-gray-800">{value}</p>
        {sub && <p className="text-[10px] text-gray-400 mt-0.5 truncate">{sub}</p>}
      </div>
    </div>
  );
}

function NavItem({ active, onClick, icon, label }) {
  return (
    <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${active ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
      {React.cloneElement(icon, { size: 18 })}<span className="text-sm font-medium">{label}</span>
    </button>
  );
}

// ─── 앱 루트 ──────────────────────────────────────────────────
export default function HRMSApp() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [detailView, setDetailView] = useState(null);
  // 대시보드 마일스톤 클릭 → 표준 마일스톤 탭과 연동할 계약(행 데이터)
  const [milestoneLinkedContract, setMilestoneLinkedContract] = useState(null);

  return (
    <div className="app-container min-h-screen bg-[#f8fafc]">
      <aside className="sidebar fixed h-full w-[240px] bg-[#1e293b] text-white p-6 z-10">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center"><ShieldAlert size={20}/></div>
          <span className="font-black text-lg tracking-tighter uppercase">Global RMS</span>
        </div>
        <nav className="space-y-2">
          <NavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard/>} label="리스크 모니터링" />
          <NavItem active={activeTab === 'matrix'} onClick={() => setActiveTab('matrix')} icon={<CheckCircle/>} label="표준 마일스톤" />
          <NavItem active={activeTab === 'docs'} onClick={() => setActiveTab('docs')} icon={<FileStack/>} label="증빙/RFI 승인" />
          <NavItem active={activeTab === 'auth'} onClick={() => setActiveTab('auth')} icon={<Lock/>} label="권한 관리" />
        </nav>
        <div className="absolute bottom-6 left-6 right-6">
          <div className="bg-slate-800 rounded-xl p-3 text-xs text-slate-400">
            <p className="font-bold text-slate-300 mb-1">현장 현황</p>
            <p>국내 I34A · 해외 PAMJ</p>
            <p className="mt-1">총 {INITIAL_DATA.length}건 모니터링</p>
          </div>
        </div>
      </aside>

      <main className="ml-[240px] p-8">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">
              {activeTab === 'dashboard' && '외주 계약 실시간 리스크 보드'}
              {activeTab === 'matrix' && '표준 마일스톤'}
              {activeTab !== 'dashboard' && activeTab !== 'matrix' && '상세 관리'}
            </h2>
            <p className="text-slate-400 text-sm mt-1">국내외 통합 외주 리스크 관리 시스템 · I34A 김포-파주 / PAMJ 파나마 메트로 3호선</p>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-400 hover:text-slate-600 bg-white rounded-xl shadow-sm border border-slate-100 relative">
              <Bell size={20}/><span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"/>
            </button>
            <div className="h-10 w-[1px] bg-slate-200 mx-2"/>
            <div className="flex items-center gap-3">
              <div className="text-right"><p className="text-sm font-bold text-slate-700">김관리 팀장</p><p className="text-[11px] text-slate-400">본사 외주관리팀</p></div>
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white shadow-lg">김</div>
            </div>
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <DashboardView
            data={INITIAL_DATA}
            onDetail={(type, data) => setDetailView({ type, data })}
            onOpenMilestone={(row) => {
              setMilestoneLinkedContract(row);
              setActiveTab('matrix');
            }}
          />
        )}
        {activeTab === 'matrix' && (
          <MilestoneMatrixView
            linkedContract={milestoneLinkedContract}
            onClearLinked={() => setMilestoneLinkedContract(null)}
          />
        )}
        {activeTab !== 'dashboard' && activeTab !== 'matrix' && (
          <div className="card py-20 text-center text-gray-400">현재 탭 서비스 준비 중입니다.</div>
        )}
      </main>

      {/* ── 상세 슬라이드 오버 ── */}
      {detailView && createPortal(
        <div className="fixed inset-0 z-[10000] flex bg-slate-900/60 backdrop-blur-sm" onClick={() => setDetailView(null)}>
          <div className="ml-auto w-full max-w-4xl h-full bg-white shadow-2xl overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10 shadow-sm">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-[11px] px-2 py-0.5 rounded font-bold ${detailView.data.currency === 'KRW' ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                    {detailView.data.currency === 'KRW' ? '국내' : '해외'}
                  </span>
                  <h3 className="text-xl font-bold">계약 상세 리포트 <span className="text-blue-500 font-mono ml-2">[{formatPrNoForDisplay(detailView.data.prNo)}]</span></h3>
                </div>
                <p className="text-xs text-gray-400 mt-1">{detailView.data.siteName} · {detailView.data.projectName}</p>
              </div>
              <button onClick={() => setDetailView(null)} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X/></button>
            </div>
            <div className="p-8 space-y-8">
              <div className="bg-blue-50 p-6 rounded-2xl">
                <h4 className="font-bold text-blue-800 mb-4 border-b border-blue-100 pb-2 flex items-center gap-2"><ShieldCheck size={18}/> 주요 계약 제원</h4>
                <div className="space-y-5 text-sm">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-4">
                    <div>
                      <span className="text-[11px] text-blue-400 block uppercase font-bold">현장코드</span>
                      <span className="font-bold">
                        {detailView.data.currency === 'KRW'
                          ? `${detailView.data.siteCode} (${detailView.data.siteName})`
                          : detailView.data.siteCode}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-blue-400 block uppercase font-bold">업체명</span>
                      <span className="font-bold">{detailView.data.vendor}</span>
                    </div>
                    <div>
                      <span className="text-[11px] text-blue-400 block uppercase font-bold">승인번호</span>
                      <span className="font-bold font-mono">{formatPrNoForDisplay(detailView.data.prNo)}</span>
                    </div>
                  </div>
                  {/* 공사명 · 공종 한 행 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 items-start border-t border-blue-100/80 pt-4">
                    <div className="min-w-0">
                      <span className="text-[11px] text-blue-400 block uppercase font-bold">공사명</span>
                      <span className="font-bold break-words">{detailView.data.projectName}</span>
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] text-blue-400 block uppercase font-bold">공종</span>
                      <span className="font-bold break-words">{detailView.data.workType}</span>
                    </div>
                  </div>
                  {/* 계약금액 · 기성누계 · 기성률 한 행 (금액 단위 통일: 해외 천USD / 국내 백만원) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-3 items-start border-t border-blue-100/80 pt-4">
                    <div>
                      <span className="text-[11px] text-blue-400 block uppercase font-bold">계약금액</span>
                      <span className="font-bold font-mono">
                        {formatContractAmountByUnit(detailView.data.contractAmt, detailView.data.currency)}{' '}
                        <span className="text-[11px] font-sans text-slate-500">{getContractAmountUnitLabel(detailView.data.currency)}</span>
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-blue-400 block uppercase font-bold">기성누계</span>
                      <span className="font-bold font-mono text-green-700">
                        {formatContractAmountByUnit(detailView.data.totalCumulative, detailView.data.currency)}{' '}
                        <span className="text-[11px] font-sans text-slate-500">{getContractAmountUnitLabel(detailView.data.currency)}</span>
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-blue-400 block uppercase font-bold">기성률</span>
                      <span className="font-bold text-lg text-green-600">{calculateProgress(detailView.data.totalCumulative, detailView.data.contractAmt)}%</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4 border-t border-blue-100/80 pt-4">
                    <div>
                      <span className="text-[11px] text-blue-400 block uppercase font-bold">SPI 지수</span>
                      {detailView.data.isSettled === 'true' ? (
                        <span className="font-black text-lg text-slate-500">정산 완료</span>
                      ) : (() => {
                        const evpv = computeSPIFromEVPV(detailView.data);
                        const spiNum = evpv.spi;
                        const st = getSPIStatus(spiNum);
                        return (
                          <>
                            <span className="font-black text-lg" style={{ color: st.bg }}>
                              {`${spiNum.toFixed(2)} (${st.label})`}
                            </span>
                            {!evpv.fallback && evpv.pv != null && (
                              <div className="mt-2 text-[11px] text-slate-600 space-y-1">
                                <p><span className="text-slate-400">EV</span> · 기성누계 {formatValue(evpv.ev, detailView.data.currency)} {detailView.data.currency}</p>
                                <p><span className="text-slate-400">PV</span> · 계획 기성누계 {formatValue(evpv.pv, detailView.data.currency)} {detailView.data.currency}</p>
                                <p className="text-[10px] text-slate-400">
                                  일할: 경과 {evpv.elapsedDays}일 / 총 {evpv.totalDays}일 · 기준 {evpv.scheduleLabel} 일정
                                </p>
                              </div>
                            )}
                            {evpv.fallback && (
                              <p className="mt-1 text-[10px] text-amber-600">일정·금액 부족으로 SPI는 보조값(데이터)을 사용했습니다.</p>
                            )}
                          </>
                        );
                      })()}
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-[11px] text-blue-400 block uppercase font-bold">계약기간</span>
                      <span className="font-bold text-xs leading-relaxed block">
                        당초: {detailView.data.startDateOrig || '-'} ~ {detailView.data.endDateOrig || '-'}
                        {(detailView.data.startDateRev && detailView.data.endDateRev) ? (
                          <span className="block mt-1 text-slate-600">
                            변경: {detailView.data.startDateRev} ~ {detailView.data.endDateRev}
                          </span>
                        ) : null}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-blue-400 block uppercase font-bold">청산여부</span>
                      <span className={`font-bold ${detailView.data.isSettled === 'true' ? 'text-green-600' : 'text-slate-600'}`}>
                        {detailView.data.isSettled === 'true' ? '완료(청산)' : '진행중'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <div className="flex items-center gap-2 mb-4 border-b border-gray-100 pb-3">
                  <Calendar size={18} className="text-blue-500 shrink-0" />
                  <h4 className="font-bold text-gray-800 text-base">상세계약정보</h4>
                </div>
                <DetailContractPeriodGantt row={detailView.data} />
              </div>
              {detailView.data.isSettled !== 'true' && (
              <div className="card shadow-none bg-gray-50 border-gray-100">
                <h4 className="font-bold text-gray-700 mb-4 flex items-center gap-2"><TrendingUp size={18} className="text-green-500"/> SPI 지수 월별 추이</h4>
                <div className="w-full bg-white rounded-xl p-4 border border-gray-200">
                  {(() => {
                    const { series, isEstimated, isSample } = buildSPIMonthlySeries(detailView.data);
                    if (!series || series.length === 0) {
                      return (
                        <div className="h-64 flex items-center justify-center">
                          <p className="text-gray-400 text-sm">
                            월별 SPI 이력 데이터가 없어 그래프를 표시할 수 없습니다.
                          </p>
                        </div>
                      );
                    }
                    return (
                      <div className="h-64">
                        {isSample && (
                          <div className="mb-2 inline-flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-black bg-amber-100 text-amber-800 border border-amber-200">
                              [SAMPLE]
                            </span>
                            <span className="text-[11px] text-slate-500">
                              이 계약은 월별 이력이 없어 예시 데이터로 그래프를 표시합니다.
                            </span>
                          </div>
                        )}
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={series} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
                            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                            <YAxis domain={[0, 'auto']} tick={{ fontSize: 11, fill: '#64748b' }} />
                            <RechartsTooltip
                              formatter={(value) => [Number(value).toFixed(2), 'SPI']}
                              labelFormatter={(label) => `월: ${label}`}
                            />
                            <Line type="monotone" dataKey="spi" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                          </LineChart>
                        </ResponsiveContainer>
                        {isEstimated && (
                          <p className="mt-2 text-[11px] text-slate-400">
                            참고: 이 그래프는 계약 데이터의 월별 SPI 이력(또는 샘플/추정)을 기반으로 표시됩니다.
                          </p>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
              )}
            </div>
          </div>
        </div>, document.body
      )}
    </div>
  );
}

// ─── 전역 스타일 ───────────────────────────────────────────────
const style = document.createElement('style');
style.textContent = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&family=Noto+Sans+KR:wght@400;500;700;900&display=swap');
  :root { --primary-blue: #007bff; --danger-red: #f5365c; --warning-orange: #fb6340; --success-green: #2dce89; --critical-maroon: #800000; }
  body { font-family: 'Inter', 'Noto Sans KR', -apple-system, sans-serif; }
  .card { background: #fff; border-radius: 1rem; padding: 1.5rem; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.02), 0 2px 4px -1px rgba(0,0,0,0.01); border: 1px solid #f1f5f9; }
  .styled-table { width: 100%; border-collapse: separate; border-spacing: 0; }
  .styled-table th { text-align: left; padding: 12px 16px; font-weight: 700; color: #94a3b8; text-transform: uppercase; font-size: 11px; letter-spacing: 0.05em; border-bottom: 1px solid #f1f5f9; position: sticky; top: 0; z-index: 5; background: #f9fafb; }
  .styled-table td { padding: 12px 16px; border-bottom: 1px solid #f8fafc; vertical-align: middle; }
  .status-badge { padding: 4px 10px; border-radius: 9999px; font-weight: 700; font-size: 11px; white-space: nowrap; }
  /* SPI 5단계 배지 */
  .status-excellent { background: #e0f2fe; color: #0ea5e9; } /* 우수 */
  .status-normal { background: #e6fffa; color: #2dce89; }    /* 정상 */
  .status-caution { background: #fffaf0; color: #fb6340; }   /* 주의 */
  .status-warning { background: #fff5f5; color: #f5365c; }   /* 경고 */
  .status-crisis { background: #fff5f5; color: #800000; border: 1px solid #80000020; } /* 위기 */

  /* SPI 최근 3개월 추이 배지(악화/유지/개선) */
  .spi-trend-badge { display: inline-flex; align-items: center; justify-content: center; padding: 3px 8px; border-radius: 9999px; font-weight: 800; font-size: 10px; border: 1px solid transparent; white-space: nowrap; }
  .spi-trend-up { background: #ecfdf5; color: #047857; border-color: #a7f3d0; }    /* 개선 */
  .spi-trend-flat { background: #f1f5f9; color: #475569; border-color: #cbd5e1; }  /* 유지 */
  .spi-trend-down { background: #fff1f2; color: #be123c; border-color: #fecdd3; }  /* 악화 */
  .form-select { display: block; width: 100%; padding: 0.5rem 2.5rem 0.5rem 1rem; font-size: 0.875rem; border: 1px solid #e2e8f0; border-radius: 0.75rem; background-color: #fff; background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e"); background-repeat: no-repeat; background-position: right 0.5rem center; background-size: 1.5em 1.5em; appearance: none; transition: all 0.2s; }
  .btn-outline { padding: 0.5rem 1rem; border-radius: 0.75rem; border: 1px solid #e2e8f0; font-size: 0.875rem; font-weight: 600; color: #64748b; transition: all 0.2s; background: #fff; cursor: pointer; }
  .btn-outline:hover { border-color: #007bff; color: #007bff; background: #f0f7ff; }
  .table-responsive { width: 100%; overflow-x: auto; }
  .sidebar { box-shadow: 4px 0 10px rgba(0,0,0,0.05); }
`;
document.head.appendChild(style);