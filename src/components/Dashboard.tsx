import React, { useState, useEffect } from 'react';
import { Activity, Shield, Wifi, AlertTriangle, TrendingUp, Server, Bell, Settings, Search, Filter } from 'lucide-react';
import type { ThreatStatus, Stats, ThreatData, ProtocolData, TrafficData, RecentThreat } from '../types/types';
import { dummyStats, dummyThreatData, dummyProtocolData, dummyTrafficData, dummyRecentThreats } from '../data/dummydata';

const Dashboard: React.FC = () => {
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const stats: Stats = dummyStats;
  const threatData: ThreatData[] = dummyThreatData;
  const protocolData: ProtocolData[] = dummyProtocolData;
  const trafficData: TrafficData[] = dummyTrafficData;
  const recentThreats: RecentThreat[] = dummyRecentThreats;

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const threatLevel: number = 73;
  
  const getThreatStatus = (level: number): ThreatStatus => {
    if (level < 30) return { label: '안전', color: '#10b981', bgColor: '#065f46', textColor: '#34d399' };
    if (level < 50) return { label: '낮음', color: '#f59e0b', bgColor: '#78350f', textColor: '#fbbf24' };
    if (level < 75) return { label: '주의', color: '#f97316', bgColor: '#7c2d12', textColor: '#fb923c' };
    return { label: '위험', color: '#ef4444', bgColor: '#7f1d1d', textColor: '#f87171' };
  };
  
  const currentThreat: ThreatStatus = getThreatStatus(threatLevel);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* 상단 네비게이션 바 */}
      <div className="bg-gray-900 border-b border-gray-800 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-blue-500" />
              <div>
                <h1 className="text-xl font-bold text-white">NetGuard Security</h1>
                <p className="text-xs text-gray-400">Enterprise Network Monitoring System v10.2</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
              <input 
                type="text" 
                placeholder="검색..." 
                className="bg-gray-800 text-gray-300 pl-10 pr-4 py-2 rounded-lg text-sm border border-gray-700 focus:outline-none focus:border-blue-500"
              />
            </div>
            <button className="p-2 hover:bg-gray-800 rounded-lg relative">
              <Bell className="w-5 h-5 text-gray-400" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <button className="p-2 hover:bg-gray-800 rounded-lg">
              <Settings className="w-5 h-5 text-gray-400" />
            </button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* 상태 바 */}
        <div className="mb-6 flex items-center justify-between bg-gray-900 rounded-lg px-6 py-3 border border-gray-800">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: currentThreat.color }}></div>
              <span className="text-sm text-gray-400">시스템 상태:</span>
              <span className="text-sm font-semibold" style={{ color: currentThreat.textColor }}>{currentThreat.label}</span>
            </div>
            <div className="text-sm text-gray-400">
              <span className="text-gray-500">마지막 업데이트:</span> {currentTime.toLocaleString('ko-KR')}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm border border-gray-700">
              <Filter className="w-4 h-4" />
              필터
            </button>
            <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium">
              보고서 생성
            </button>
          </div>
        </div>

        {/* 메트릭 카드 */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-900 rounded-lg p-5 border border-gray-800 hover:border-gray-700 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 bg-blue-500/10 rounded-lg">
                <Activity className="w-5 h-5 text-blue-400" />
              </div>
              <span className="text-xs text-gray-500 font-medium">실시간</span>
            </div>
            <div className="text-2xl font-bold text-white mb-1">{stats.totalPackets}</div>
            <div className="text-xs text-gray-400">총 패킷 수</div>
            <div className="mt-3 flex items-center gap-1 text-xs">
              <TrendingUp className="w-3 h-3 text-green-400" />
              <span className="text-green-400">+12.5%</span>
              <span className="text-gray-500">from last hour</span>
            </div>
          </div>

          <div className="bg-gray-900 rounded-lg p-5 border border-gray-800 hover:border-gray-700 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 bg-purple-500/10 rounded-lg">
                <Wifi className="w-5 h-5 text-purple-400" />
              </div>
              <TrendingUp className="w-4 h-4 text-green-400" />
            </div>
            <div className="text-2xl font-bold text-white mb-1">{stats.bandwidth}</div>
            <div className="text-xs text-gray-400">평균 대역폭</div>
            <div className="mt-3 flex items-center gap-1 text-xs">
              <span className="text-gray-500">Peak: </span>
              <span className="text-gray-300">1.2 GB/s</span>
            </div>
          </div>

          <div className="bg-gray-900 rounded-lg p-5 border border-gray-800 hover:border-red-900/30 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 rounded-lg" style={{ backgroundColor: currentThreat.bgColor }}>
                <AlertTriangle className="w-5 h-5" style={{ color: currentThreat.textColor }} />
              </div>
              <span className="text-xs font-semibold px-2 py-1 rounded-md" style={{
                backgroundColor: currentThreat.bgColor,
                color: currentThreat.textColor
              }}>{currentThreat.label}</span>
            </div>
            <div className="text-2xl font-bold text-white mb-1">{stats.threatsDetected}</div>
            <div className="text-xs text-gray-400">활성 위협</div>
            <div className="mt-3 flex items-center gap-1 text-xs">
              <span className="text-red-400">+3</span>
              <span className="text-gray-500">in last 10 min</span>
            </div>
          </div>

          <div className="bg-gray-900 rounded-lg p-5 border border-gray-800 hover:border-gray-700 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 bg-green-500/10 rounded-lg">
                <Server className="w-5 h-5 text-green-400" />
              </div>
              <span className="text-xs text-gray-500 font-medium">활성</span>
            </div>
            <div className="text-2xl font-bold text-white mb-1">{stats.activeConnections}</div>
            <div className="text-xs text-gray-400">활성 연결</div>
            <div className="mt-3 flex items-center gap-1 text-xs">
              <span className="text-gray-500">Avg: </span>
              <span className="text-gray-300">1,423</span>
            </div>
          </div>
        </div>

        {/* 메인 컨텐츠 그리드 */}
        <div className="grid grid-cols-3 gap-6 mb-6">
          {/* 프로토콜 분포 */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white">프로토콜 분포</h3>
              <span className="text-xs text-gray-500">실시간</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {protocolData.map((item) => (
                <div key={item.name} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-400 font-medium">{item.label}</span>
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                  </div>
                  <div className="text-2xl font-bold mb-1" style={{ color: item.color }}>{item.value}</div>
                  <div className="text-xs text-gray-500">packets/sec</div>
                </div>
              ))}
            </div>
          </div>

          {/* 위협 유형 분석 */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white">위협 유형 분석</h3>
              <span className="text-xs text-gray-500">24시간</span>
            </div>
            <div className="space-y-4">
              {threatData.map((threat) => (
                <div key={threat.name}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-300 font-medium">{threat.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{threat.count}</span>
                      <span className="text-xs text-gray-500">건</span>
                    </div>
                  </div>
                  <div className="relative w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-2 rounded-full transition-all duration-500"
                      style={{
                        width: `${(threat.count / 23) * 100}%`,
                        backgroundColor: threat.color,
                        boxShadow: `0 0 8px ${threat.color}40`
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 최근 위협 로그 */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white">위협 로그</h3>
              <button className="text-xs text-blue-400 hover:text-blue-300">전체보기 →</button>
            </div>
            <div className="space-y-3">
              {recentThreats.map((threat, index) => (
                <div key={index} className="bg-gray-800/50 rounded-lg p-3 border-l-2" style={{
                  borderColor: threat.severity === 'high' ? '#ef4444' : threat.severity === 'medium' ? '#f59e0b' : '#6b7280'
                }}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold text-white">{threat.type}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{
                      backgroundColor: threat.severity === 'high' ? '#7f1d1d' : threat.severity === 'medium' ? '#78350f' : '#374151',
                      color: threat.severity === 'high' ? '#fca5a5' : threat.severity === 'medium' ? '#fcd34d' : '#d1d5db'
                    }}>
                      {threat.severity === 'high' ? '높음' : threat.severity === 'medium' ? '중간' : '낮음'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 font-mono">{threat.ip}</div>
                  <div className="text-xs text-gray-500 mt-1">{threat.time}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 실시간 네트워크 모니터링 */}
        <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-white mb-1">📊 실시간 네트워크 트래픽 모니터링</h3>
              <p className="text-xs text-gray-500">24시간 트래픽 추이</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-gray-800 px-3 py-1.5 rounded-lg">
                <div className="w-2.5 h-2.5 rounded-full bg-blue-500"></div>
                <span className="text-xs text-gray-300 font-medium">수신</span>
              </div>
              <div className="flex items-center gap-2 bg-gray-800 px-3 py-1.5 rounded-lg">
                <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
                <span className="text-xs text-gray-300 font-medium">송신</span>
              </div>
            </div>
          </div>
          <div className="relative h-80 bg-linear-to-b from-gray-950 via-gray-900 to-gray-900 rounded-lg p-4 border border-gray-800/50">
            <svg width="100%" height="100%" viewBox="0 0 1200 300" preserveAspectRatio="none">
              {/* 그리드 */}
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <g key={i}>
                  <line
                    x1="50"
                    y1={20 + i * 40}
                    x2="1180"
                    y2={20 + i * 40}
                    stroke="#1f2937"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                  <text x="30" y={25 + i * 40} className="text-xs" fill="#6b7280" textAnchor="end">
                    {160 - i * 20}
                  </text>
                </g>
              ))}
              
              <defs>
                <linearGradient id="receiveGradient" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.5"/>
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0"/>
                </linearGradient>
                <linearGradient id="sendGradient" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.5"/>
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0"/>
                </linearGradient>
                <filter id="glow">
                  <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
              </defs>
              
              {/* 영역 */}
              <path
                d={`M 50 280 ${trafficData.map((d, i) => {
                  const x = 50 + (i * 1130 / (trafficData.length - 1));
                  const y = 280 - (d.receive * 1.6);
                  return `L ${x} ${y}`;
                }).join(' ')} L 1180 280 Z`}
                fill="url(#receiveGradient)"
              />
              
              <path
                d={`M 50 280 ${trafficData.map((d, i) => {
                  const x = 50 + (i * 1130 / (trafficData.length - 1));
                  const y = 280 - (d.send * 1.6);
                  return `L ${x} ${y}`;
                }).join(' ')} L 1180 280 Z`}
                fill="url(#sendGradient)"
              />
              
              {/* 라인 */}
              <polyline
                points={trafficData.map((d, i) => {
                  const x = 50 + (i * 1130 / (trafficData.length - 1));
                  const y = 280 - (d.receive * 1.6);
                  return `${x},${y}`;
                }).join(' ')}
                fill="none"
                stroke="#3b82f6"
                strokeWidth="2.5"
                filter="url(#glow)"
              />
              
              <polyline
                points={trafficData.map((d, i) => {
                  const x = 50 + (i * 1130 / (trafficData.length - 1));
                  const y = 280 - (d.send * 1.6);
                  return `${x},${y}`;
                }).join(' ')}
                fill="none"
                stroke="#10b981"
                strokeWidth="2.5"
                filter="url(#glow)"
              />
              
              {/* 시간 레이블 */}
              {trafficData.filter((_, i) => i % 3 === 0).map((d, i) => {
                const originalIndex = i * 3;
                const x = 50 + (originalIndex * 1130 / (trafficData.length - 1));
                return (
                  <text
                    key={i}
                    x={x}
                    y="295"
                    textAnchor="middle"
                    className="text-xs"
                    fill="#6b7280"
                  >
                    {d.time}
                  </text>
                );
              })}
              
              <text x="15" y="150" textAnchor="middle" className="text-xs" fill="#6b7280" transform="rotate(-90 15 150)">
                Mbps
              </text>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;