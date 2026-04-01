// 리스크 모니터링에서 사용할 예시 데이터들입니다.
// 실제 시스템 연동 시에는 API 호출을 통해 데이터를 가져오도록 변경하면 됩니다.

// 사업본부 목록 (토목 / 플랜트 / 뉴에너지)
export const divisions = [
  { id: 'CIVIL', name: '토목' },
  { id: 'PLANT', name: '플랜트' },
  { id: 'NEW_ENERGY', name: '뉴에너지' },
];

// 현장 목록
// - countryCode 를 기준으로 국내/해외를 구분합니다. (KR = 국내, 그 외 = 해외)
export const sites = [
  {
    id: 'SITE001',
    name: '서울 고속도로 현장',
    divisionId: 'CIVIL',
    countryCode: 'KR', // 국내
  },
  {
    id: 'SITE002',
    name: '부산 항만 공사 현장',
    divisionId: 'CIVIL',
    countryCode: 'KR', // 국내
  },
  {
    id: 'SITE003',
    name: 'UAE 플랜트 프로젝트',
    divisionId: 'PLANT',
    countryCode: 'AE', // 해외
  },
  {
    id: 'SITE004',
    name: '사우디 뉴에너지 프로젝트',
    divisionId: 'NEW_ENERGY',
    countryCode: 'SA', // 해외
  },
];

// 업체 목록
export const vendors = [
  { id: 'V001', name: 'ABC 건설자재' },
  { id: 'V002', name: 'DEF 플랜트 서비스' },
  { id: 'V003', name: 'GHI 에너지 솔루션' },
];

// 공종 목록 (예시)
export const workTypes = [
  { id: 'CIV_ROAD', name: '도로' },
  { id: 'CIV_PORT', name: '항만' },
  { id: 'PLANT_PROC', name: '플랜트 공정' },
  { id: 'NEW_SOLAR', name: '태양광' },
];

// 리스크 모니터링 조회용 데이터
// - 하나의 행(row)에 현장, 업체, 공종, 리스크 점수 등이 매핑되어 있다고 가정합니다.
export const riskItems = [
  {
    id: 'R001',
    divisionId: 'CIVIL',
    siteId: 'SITE001',
    vendorId: 'V001',
    workTypeId: 'CIV_ROAD',
    riskScore: 65,
  },
  {
    id: 'R002',
    divisionId: 'CIVIL',
    siteId: 'SITE002',
    vendorId: 'V001',
    workTypeId: 'CIV_PORT',
    riskScore: 72,
  },
  {
    id: 'R003',
    divisionId: 'PLANT',
    siteId: 'SITE003',
    vendorId: 'V002',
    workTypeId: 'PLANT_PROC',
    riskScore: 80,
  },
  {
    id: 'R004',
    divisionId: 'NEW_ENERGY',
    siteId: 'SITE004',
    vendorId: 'V003',
    workTypeId: 'NEW_SOLAR',
    riskScore: 90,
  },
];

// 현장별 계약 현황 (예시)
// - 실제로는 계약번호, 금액, 기간 등 더 많은 필드가 필요할 수 있습니다.
export const siteContracts = [
  {
    id: 'SC001',
    siteId: 'SITE001',
    contractNo: 'C-2024-001',
    contractName: '서울 고속도로 확장공사 1공구',
    amount: 120000000000,
  },
  {
    id: 'SC002',
    siteId: 'SITE003',
    contractNo: 'C-2024-045',
    contractName: 'UAE 플랜트 EPC 공사',
    amount: 450000000000,
  },
  {
    id: 'SC003',
    siteId: 'SITE004',
    contractNo: 'C-2025-010',
    contractName: '사우디 태양광 발전 프로젝트',
    amount: 300000000000,
  },
];

// 업체별 계약 현황 (현대건설과 계약된 현황)
export const vendorContracts = [
  {
    id: 'VC001',
    vendorId: 'V001',
    contractNo: 'H-2024-100',
    contractName: '도로 포장 자재 납품',
    amount: 5000000000,
  },
  {
    id: 'VC002',
    vendorId: 'V001',
    contractNo: 'H-2024-101',
    contractName: '항만 구조 자재 공급',
    amount: 8000000000,
  },
  {
    id: 'VC003',
    vendorId: 'V002',
    contractNo: 'H-2024-200',
    contractName: '플랜트 배관 설치 공사',
    amount: 15000000000,
  },
  {
    id: 'VC004',
    vendorId: 'V003',
    contractNo: 'H-2025-300',
    contractName: '태양광 모듈 공급',
    amount: 20000000000,
  },
];

// 숫자 금액을 한국어 천 단위 콤마로 포매팅하는 유틸 함수
export const formatAmount = (value) =>
  new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 0 }).format(value);

