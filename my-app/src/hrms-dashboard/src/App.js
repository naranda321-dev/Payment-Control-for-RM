import './App.css';
import RiskMonitoringDashboard from './RiskMonitoringDashboard';

// App 컴포넌트는 전체 애플리케이션의 진입점 역할을 합니다.
// 여기서는 기본 CRA 템플릿 대신 "리스크 모니터링" 대시보드를 렌더링하도록 구성합니다.
function App() {
  return (
    <div className="App">
      <RiskMonitoringDashboard />
    </div>
  );
}

export default App;
