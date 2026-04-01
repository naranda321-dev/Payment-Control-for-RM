import React, { useMemo, useState } from 'react';
import {
  divisions,
  sites,
  vendors,
  workTypes,
  riskItems,
  siteContracts,
  vendorContracts,
  formatAmount,
} from './riskData';

// countryCode 를 기준으로 국내/해외를 구분하는 함수
// - KR 이면 국내, 그 외는 해외로 봅니다.
const getSiteRegion = (countryCode) => {
  return countryCode === 'KR' ? 'DOMESTIC' : 'INTERNATIONAL';
};

// 국내/해외 표시용 한글 라벨
const regionLabelMap = {
  DOMESTIC: '국내',
  INTERNATIONAL: '해외',
};

function RiskMonitoringDashboard() {
  // 필터 상태 정의
  // 1) 사업본부 (토목 / 플랜트 / 뉴에너지)
  // 2) 현장(국내/해외) - 현장 위치(countryCode)를 기준으로 구분
  // 3) 업체
  // 4) 공종
  const [divisionId, setDivisionId] = useState('');
  const [siteRegion, setSiteRegion] = useState('');
  const [vendorId, setVendorId] = useState('');
  const [workTypeId, setWorkTypeId] = useState('');

  // 조회된 목록에서 선택된 현장/업체의 상세(계약 현황)를 보여주기 위한 상태
  const [selectedSiteId, setSelectedSiteId] = useState(null);
  const [selectedVendorId, setSelectedVendorId] = useState(null);

  // 필터 조건에 맞는 리스크 목록을 계산
  const filteredRiskItems = useMemo(() => {
    return riskItems.filter((item) => {
      // 사업본부 필터
      if (divisionId && item.divisionId !== divisionId) {
        return false;
      }

      // 현장 정보 조회
      const site = sites.find((s) => s.id === item.siteId);
      if (!site) return false;

      // 현장(국내/해외) 필터
      if (siteRegion) {
        const region = getSiteRegion(site.countryCode);
        if (region !== siteRegion) {
          return false;
        }
      }

      // 업체 필터
      if (vendorId && item.vendorId !== vendorId) {
        return false;
      }

      // 공종 필터
      if (workTypeId && item.workTypeId !== workTypeId) {
        return false;
      }

      return true;
    });
  }, [divisionId, siteRegion, vendorId, workTypeId]);

  // 선택된 현장에 대한 계약 현황 목록
  const selectedSiteContracts = useMemo(() => {
    if (!selectedSiteId) return [];
    return siteContracts.filter((c) => c.siteId === selectedSiteId);
  }, [selectedSiteId]);

  // 선택된 업체에 대한 계약 현황 목록
  const selectedVendorContracts = useMemo(() => {
    if (!selectedVendorId) return [];
    return vendorContracts.filter((c) => c.vendorId === selectedVendorId);
  }, [selectedVendorId]);

  // 현장명/업체명을 보여주기 위한 헬퍼
  const getSiteName = (siteId) => {
    const site = sites.find((s) => s.id === siteId);
    return site ? site.name : '-';
  };

  const getSiteRegionLabelBySiteId = (siteId) => {
    const site = sites.find((s) => s.id === siteId);
    if (!site) return '-';
    const region = getSiteRegion(site.countryCode);
    return regionLabelMap[region] || '-';
  };

  const getVendorName = (id) => {
    const vendor = vendors.find((v) => v.id === id);
    return vendor ? vendor.name : '-';
  };

  const getDivisionName = (id) => {
    const division = divisions.find((d) => d.id === id);
    return division ? division.name : '-';
  };

  const getWorkTypeName = (id) => {
    const wt = workTypes.find((w) => w.id === id);
    return wt ? wt.name : '-';
  };

  // 조회 조건 초기화
  const resetFilters = () => {
    setDivisionId('');
    setSiteRegion('');
    setVendorId('');
    setWorkTypeId('');
    setSelectedSiteId(null);
    setSelectedVendorId(null);
  };

  return (
    <div className="rm-container">
      {/* 화면 제목 */}
      <h1 className="rm-title">리스크 모니터링</h1>

      {/* 조회 조건 영역 */}
      <section className="rm-filters">
        <h2 className="rm-section-title">선택 / 조회 조건</h2>

        <div className="rm-filter-grid">
          {/* 1. 사업본부 */}
          <div className="rm-filter-item">
            <label className="rm-label">사업본부</label>
            <select
              className="rm-select"
              value={divisionId}
              onChange={(e) => setDivisionId(e.target.value)}
            >
              <option value="">전체</option>
              {divisions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {/* 2. 현장(국내/해외) - 현장 위치로 구분 */}
          <div className="rm-filter-item">
            <label className="rm-label">현장 구분 (국내/해외)</label>
            <select
              className="rm-select"
              value={siteRegion}
              onChange={(e) => setSiteRegion(e.target.value)}
            >
              <option value="">전체</option>
              <option value="DOMESTIC">국내</option>
              <option value="INTERNATIONAL">해외</option>
            </select>
          </div>

          {/* 3. 업체 */}
          <div className="rm-filter-item">
            <label className="rm-label">업체</label>
            <select
              className="rm-select"
              value={vendorId}
              onChange={(e) => setVendorId(e.target.value)}
            >
              <option value="">전체</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>

          {/* 4. 공종 */}
          <div className="rm-filter-item">
            <label className="rm-label">공종</label>
            <select
              className="rm-select"
              value={workTypeId}
              onChange={(e) => setWorkTypeId(e.target.value)}
            >
              <option value="">전체</option>
              {workTypes.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rm-filter-actions">
          <button className="rm-button rm-button-secondary" onClick={resetFilters}>
            초기화
          </button>
        </div>
      </section>

      {/* 조회 결과 영역 */}
      <section className="rm-results">
        <h2 className="rm-section-title">리스크 조회 결과</h2>

        <div className="rm-table-wrapper">
          <table className="rm-table">
            <thead>
              <tr>
                <th>사업본부</th>
                <th>현장명</th>
                <th>현장 구분</th>
                <th>업체명</th>
                <th>공종</th>
                <th>리스크 점수</th>
              </tr>
            </thead>
            <tbody>
              {filteredRiskItems.length === 0 && (
                <tr>
                  <td colSpan={6} className="rm-empty">
                    조회 조건에 해당하는 리스크 데이터가 없습니다.
                  </td>
                </tr>
              )}

              {filteredRiskItems.map((item) => (
                <tr key={item.id}>
                  {/* 사업본부 */}
                  <td>{getDivisionName(item.divisionId)}</td>

                  {/* 현장명: 클릭 시 해당 현장의 계약 현황을 하단에 보여줌 */}
                  <td>
                    <button
                      type="button"
                      className="rm-link-button"
                      onClick={() => setSelectedSiteId(item.siteId)}
                    >
                      {getSiteName(item.siteId)}
                    </button>
                  </td>

                  {/* 현장 구분(국내/해외) */}
                  <td>{getSiteRegionLabelBySiteId(item.siteId)}</td>

                  {/* 업체명: 클릭 시 해당 업체의 계약 현황을 하단에 보여줌 */}
                  <td>
                    <button
                      type="button"
                      className="rm-link-button"
                      onClick={() => setSelectedVendorId(item.vendorId)}
                    >
                      {getVendorName(item.vendorId)}
                    </button>
                  </td>

                  {/* 공종 */}
                  <td>{getWorkTypeName(item.workTypeId)}</td>

                  {/* 리스크 점수 */}
                  <td>{item.riskScore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 하단 상세 영역: 현장 계약 현황 */}
      <section className="rm-details">
        <div className="rm-details-column">
          <h2 className="rm-section-title">현장 계약 현황</h2>
          {selectedSiteId ? (
            <>
              <p className="rm-details-caption">
                선택된 현장: <strong>{getSiteName(selectedSiteId)}</strong>
              </p>
              {selectedSiteContracts.length > 0 ? (
                <table className="rm-table rm-table-sm">
                  <thead>
                    <tr>
                      <th>계약번호</th>
                      <th>계약명</th>
                      <th>금액(원)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedSiteContracts.map((c) => (
                      <tr key={c.id}>
                        <td>{c.contractNo}</td>
                        <td>{c.contractName}</td>
                        <td className="rm-number">{formatAmount(c.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="rm-empty">해당 현장의 계약 현황이 없습니다.</p>
              )}
            </>
          ) : (
            <p className="rm-empty">현장명을 클릭하면 계약 현황이 표시됩니다.</p>
          )}
        </div>

        {/* 하단 상세 영역: 업체 계약 현황 */}
        <div className="rm-details-column">
          <h2 className="rm-section-title">업체 계약 현황 (현대건설)</h2>
          {selectedVendorId ? (
            <>
              <p className="rm-details-caption">
                선택된 업체: <strong>{getVendorName(selectedVendorId)}</strong>
              </p>
              {selectedVendorContracts.length > 0 ? (
                <table className="rm-table rm-table-sm">
                  <thead>
                    <tr>
                      <th>계약번호</th>
                      <th>계약명</th>
                      <th>금액(원)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedVendorContracts.map((c) => (
                      <tr key={c.id}>
                        <td>{c.contractNo}</td>
                        <td>{c.contractName}</td>
                        <td className="rm-number">{formatAmount(c.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="rm-empty">해당 업체의 계약 현황이 없습니다.</p>
              )}
            </>
          ) : (
            <p className="rm-empty">업체명을 클릭하면 계약 현황이 표시됩니다.</p>
          )}
        </div>
      </section>
    </div>
  );
}

export default RiskMonitoringDashboard;

