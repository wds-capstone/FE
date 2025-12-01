export interface ThreatStatus {
  label: string
  color: string
  bgColor: string
  textColor: string
}

export interface Stats {
  totalPackets: string
  bandwidth: string
  threatsDetected: number
  activeConnections: number
}

export interface ThreatData {
  name: string
  count: number
  color: string
}

export interface ProtocolData {
  name: string
  value: number
  color: string
  label: string
}

export interface TrafficData {
  time: string
  receive: number
  send: number
}

export interface RecentThreat {
  ip: string
  type: string
  time: string
  severity: 'high' | 'medium' | 'low'
}
