import React, {useState, useEffect, useRef} from 'react'
import {
  Activity,
  Shield,
  Wifi,
  AlertTriangle,
  TrendingUp,
  Server,
  Bell,
  Settings,
  Search,
  Filter,
} from 'lucide-react'
import type {SystemStats, TrafficData} from '../types/types'
import {
  formatNumber,
  convertProtocolData,
  aggregateThreatData,
  getThreatLevel,
  getSeverityStyle,
  formatTime,
} from '../utils/utils'

const Dashboard: React.FC = () => {
  const [currentTime, setCurrentTime] = useState<Date>(new Date())
  const [stats, setStats] = useState<SystemStats | null>(null)
  const [connected, setConnected] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [trafficHistory, setTrafficHistory] = useState<TrafficData[]>([])
  const ws = useRef<WebSocket | null>(null)

  // 시계 업데이트
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // WebSocket 연결
  useEffect(() => {
    connectWebSocket()
    return () => {
      if (ws.current) {
        ws.current.close()
      }
    }
  }, [])

  const connectWebSocket = () => {
    try {
      ws.current = new WebSocket('ws://localhost:8000/ws')

      ws.current.onopen = () => {
        setConnected(true)
        setError(null)
        console.log('✅ WebSocket 연결 성공')
      }

      ws.current.onmessage = event => {
        const data: SystemStats = JSON.parse(event.data)
        setStats(data)

        // 트래픽 히스토리 업데이트 (최근 24개만 유지)
        setTrafficHistory(prev => {
          const newHistory = [
            ...prev,
            {
              time: formatTime(new Date()),
              receive: data.avg_bandwidth,
              send: data.avg_bandwidth * 0.7,
            },
          ]
          return newHistory.slice(-24)
        })
      }

      ws.current.onerror = err => {
        console.error('❌ WebSocket 오류:', err)
        setError('WebSocket 연결 오류')
      }

      ws.current.onclose = () => {
        setConnected(false)
        console.log('🔌 WebSocket 연결 종료 - 5초 후 재연결 시도')
        setTimeout(connectWebSocket, 5000)
      }
    } catch (err) {
      setError(`WebSocket 연결 실패: ${(err as Error).message}`)
    }
  }

  // 에러 화면
  if (error) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="bg-red-900/20 border border-red-500 rounded-lg p-8 max-w-md">
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-red-400 text-center mb-2">연결 실패</h2>
          <p className="text-gray-300 text-center mb-4">{error}</p>
          <p className="text-sm text-gray-400 text-center">
            백엔드 서버가 실행 중인지 확인하세요:
            <br />
            <code className="bg-gray-800 px-2 py-1 rounded mt-2 inline-block">
              sudo python run.py
            </code>
          </p>
        </div>
      </div>
    )
  }

  // 로딩 화면
  if (!connected || !stats) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">백엔드 서버 연결 중...</p>
          <p className="text-gray-600 text-sm mt-2">ws://localhost:8000/ws</p>
        </div>
      </div>
    )
  }

  const currentThreat = getThreatLevel(stats.active_threats)
  const protocolData = convertProtocolData(stats)
  const threatData = aggregateThreatData(stats)
  const maxThreatCount = Math.max(...threatData.map(t => t.count), 1)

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
                <p className="text-xs text-gray-400">
                  Enterprise Network Monitoring System v10.2
                </p>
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
              {stats.active_threats > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              )}
            </button>
            <button className="p-2 hover:bg-gray-800 rounded-lg">
              <Settings className="w-5 h-5 text-gray-400" />
            </button>
            <div className="flex items-center gap-2 ml-2">
              <div
                className={`w-2 h-2 rounded-full ${
                  connected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
                }`}></div>
              <span className="text-xs text-gray-400">
                {connected ? '연결됨' : '연결 끊김'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* 상태 바 */}
        <div className="mb-6 flex items-center justify-between bg-gray-900 rounded-lg px-6 py-3 border border-gray-800">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full animate-pulse"
                style={{backgroundColor: currentThreat.color}}></div>
              <span className="text-sm text-gray-400">시스템 상태:</span>
              <span
                className="text-sm font-semibold"
                style={{color: currentThreat.textColor}}>
                {currentThreat.label}
              </span>
            </div>
            <div className="text-sm text-gray-400">
              <span className="text-gray-500">마지막 업데이트:</span>{' '}
              {currentTime.toLocaleString('ko-KR')}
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
            <div className="text-2xl font-bold text-white mb-1">
              {formatNumber(stats.total_packets)}
            </div>
            <div className="text-xs text-gray-400">총 패킷 수</div>
            <div className="mt-3 flex items-center gap-1 text-xs">
              <TrendingUp className="w-3 h-3 text-green-400" />
              <span className="text-green-400">
                +{stats.packet_change_rate.toFixed(1)}%
              </span>
              <span className="text-gray-500">from last update</span>
            </div>
          </div>

          <div className="bg-gray-900 rounded-lg p-5 border border-gray-800 hover:border-gray-700 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 bg-purple-500/10 rounded-lg">
                <Wifi className="w-5 h-5 text-purple-400" />
              </div>
              <TrendingUp className="w-4 h-4 text-green-400" />
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {stats.avg_bandwidth.toFixed(2)} MB/s
            </div>
            <div className="text-xs text-gray-400">평균 대역폭</div>
            <div className="mt-3 flex items-center gap-1 text-xs">
              <span className="text-gray-500">Peak: </span>
              <span className="text-gray-300">
                {stats.peak_bandwidth.toFixed(2)} MB/s
              </span>
            </div>
          </div>

          <div className="bg-gray-900 rounded-lg p-5 border border-gray-800 hover:border-red-900/30 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div
                className="p-2.5 rounded-lg"
                style={{backgroundColor: currentThreat.bgColor}}>
                <AlertTriangle
                  className="w-5 h-5"
                  style={{color: currentThreat.textColor}}
                />
              </div>
              <span
                className="text-xs font-semibold px-2 py-1 rounded-md"
                style={{
                  backgroundColor: currentThreat.bgColor,
                  color: currentThreat.textColor,
                }}>
                {currentThreat.label}
              </span>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {stats.active_threats}
            </div>
            <div className="text-xs text-gray-400">활성 위협</div>
            <div className="mt-3 flex items-center gap-1 text-xs">
              <span
                className={stats.threat_change > 0 ? 'text-red-400' : 'text-green-400'}>
                {stats.threat_change > 0 ? '+' : ''}
                {stats.threat_change}
              </span>
              <span className="text-gray-500">in last update</span>
            </div>
          </div>

          <div className="bg-gray-900 rounded-lg p-5 border border-gray-800 hover:border-gray-700 transition-all">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 bg-green-500/10 rounded-lg">
                <Server className="w-5 h-5 text-green-400" />
              </div>
              <span className="text-xs text-gray-500 font-medium">활성</span>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {formatNumber(stats.active_connections)}
            </div>
            <div className="text-xs text-gray-400">활성 연결</div>
            <div className="mt-3 flex items-center gap-1 text-xs">
              <span className="text-gray-500">실시간 모니터링</span>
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
              {protocolData.map(item => (
                <div
                  key={item.name}
                  className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-gray-400 font-medium">
                      {item.label}
                    </span>
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{backgroundColor: item.color}}></div>
                  </div>
                  <div className="text-2xl font-bold mb-1" style={{color: item.color}}>
                    {formatNumber(item.value)}
                  </div>
                  <div className="text-xs text-gray-500">packets</div>
                </div>
              ))}
            </div>
          </div>

          {/* 위협 유형 분석 */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white">위협 유형 분석</h3>
              <span className="text-xs text-gray-500">실시간</span>
            </div>
            <div className="space-y-4">
              {threatData.map(threat => (
                <div key={threat.name}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-300 font-medium">
                      {threat.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">{threat.count}</span>
                      <span className="text-xs text-gray-500">건</span>
                    </div>
                  </div>
                  <div className="relative w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-2 rounded-full transition-all duration-500"
                      style={{
                        width: `${(threat.count / maxThreatCount) * 100}%`,
                        backgroundColor: threat.color,
                        boxShadow: `0 0 8px ${threat.color}40`,
                      }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 최근 위협 로그 */}
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white">위협 로그</h3>
              <button className="text-xs text-blue-400 hover:text-blue-300">
                전체보기 →
              </button>
            </div>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {stats.threats.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Shield className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>탐지된 위협이 없습니다</p>
                </div>
              ) : (
                stats.threats.slice(0, 6).map((threat, index) => {
                  const severityStyle = getSeverityStyle(threat.severity)
                  return (
                    <div
                      key={index}
                      className="bg-gray-800/50 rounded-lg p-3 border-l-2"
                      style={{
                        borderColor: severityStyle.border,
                      }}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-semibold text-white">
                          {threat.type}
                        </span>
                        <span
                          className="text-xs px-2 py-0.5 rounded-full font-medium"
                          style={{
                            backgroundColor: severityStyle.bg,
                            color: severityStyle.text,
                          }}>
                          {threat.severity}
                        </span>
                      </div>
                      <div className="text-xs text-gray-400 font-mono">{threat.ip}</div>
                      <div className="text-xs text-gray-500 mt-1">{threat.time}</div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>

        {/* 실시간 네트워크 모니터링 */}
        <div className="bg-gray-900 rounded-lg p-6 border border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-white mb-1">
                📊 실시간 네트워크 트래픽 모니터링
              </h3>
              <p className="text-xs text-gray-500">실시간 대역폭 추이</p>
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
          <div className="relative h-80 bg-gradient-to-b from-gray-950 via-gray-900 to-gray-900 rounded-lg p-4 border border-gray-800/50">
            {trafficHistory.length > 1 ? (
              <svg
                width="100%"
                height="100%"
                viewBox="0 0 1200 300"
                preserveAspectRatio="none">
                {/* 그리드 */}
                {[0, 1, 2, 3, 4, 5, 6].map(i => (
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
                    <text
                      x="30"
                      y={25 + i * 40}
                      className="text-xs"
                      fill="#6b7280"
                      textAnchor="end">
                      {160 - i * 20}
                    </text>
                  </g>
                ))}

                <defs>
                  <linearGradient id="receiveGradient" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="sendGradient" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                  </linearGradient>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                    <feMerge>
                      <feMergeNode in="coloredBlur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <path
                  d={`M 50 280 ${trafficHistory
                    .map((d, i) => {
                      const x = 50 + (i * 1130) / (trafficHistory.length - 1)
                      const y = 280 - d.receive * 1.6
                      return `L ${x} ${y}`
                    })
                    .join(' ')} L 1180 280 Z`}
                  fill="url(#receiveGradient)"
                />

                <path
                  d={`M 50 280 ${trafficHistory
                    .map((d, i) => {
                      const x = 50 + (i * 1130) / (trafficHistory.length - 1)
                      const y = 280 - d.send * 1.6
                      return `L ${x} ${y}`
                    })
                    .join(' ')} L 1180 280 Z`}
                  fill="url(#sendGradient)"
                />

                <polyline
                  points={trafficHistory
                    .map((d, i) => {
                      const x = 50 + (i * 1130) / (trafficHistory.length - 1)
                      const y = 280 - d.receive * 1.6
                      return `${x},${y}`
                    })
                    .join(' ')}
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="2.5"
                  filter="url(#glow)"
                />

                <polyline
                  points={trafficHistory
                    .map((d, i) => {
                      const x = 50 + (i * 1130) / (trafficHistory.length - 1)
                      const y = 280 - d.send * 1.6
                      return `${x},${y}`
                    })
                    .join(' ')}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  filter="url(#glow)"
                />

                {trafficHistory
                  .filter(
                    (_, i) => i % Math.max(1, Math.floor(trafficHistory.length / 8)) === 0
                  )
                  .map((d, i) => {
                    const originalIndex =
                      i * Math.max(1, Math.floor(trafficHistory.length / 8))
                    const x = 50 + (originalIndex * 1130) / (trafficHistory.length - 1)
                    return (
                      <text
                        key={i}
                        x={x}
                        y="295"
                        textAnchor="middle"
                        className="text-xs"
                        fill="#6b7280">
                        {d.time}
                      </text>
                    )
                  })}

                <text
                  x="15"
                  y="150"
                  textAnchor="middle"
                  className="text-xs"
                  fill="#6b7280"
                  transform="rotate(-90 15 150)">
                  MB/s
                </text>
              </svg>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">데이터 수집 중...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
