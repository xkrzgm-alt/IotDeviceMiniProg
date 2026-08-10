// ---- TypeScript interfaces for backend API responses ----

export interface RouterInfo {
  platform: 'inhand' | 'hongdian' | 'jc_module'
  router_sn: string
  online_status: string
  imei: string
  iccid: string
  device_model: string
  firmware_version: string
  signal_quality_csq?: string
  last_active_time?: string | null
  network_type?: string | null
  network_latency?: string | null
  sim_carrier?: string | null
  module_serial_no?: string | null
}

export interface SignalInfo {
  latest_signal_time: string
  rsrp: string
  snr: string
  rssi: string
  band: string
}

export interface SimInfo {
  device_name: string
  sim_status: string
  iccid: string
  imsi: string
  network: string
  data_plan: string
  monthly_data_bytes: number
  monthly_data_gb: number
  last_active_time: string
  session_start_time: string
  session_end_time: string
  session_active: string
}

export interface PosInfo {
  pos_sn: string
  pos_type: string
  merchant_id: string
  app_version: string
  machine_id: string
  commercial_use_status: string
  pre_auth_amount: string
  pos_status: string
  pos_net_status: string
  cancelled: string
  created: string
}

export interface BackendQueryResponse {
  device_id: string | null
  router_sn: string | null
  router_info: RouterInfo | null
  signal_info: SignalInfo | null
  sim_info: SimInfo | null
  pos_info: PosInfo | null
}

// ---- Status classification ----

export type StatusLevel = 'green' | 'red' | 'amber' | 'default'

export function getStatusLevel(value: string | undefined | null): StatusLevel {
  if (!value) return 'default'
  const v = value.toLowerCase().trim()
  // red patterns
  if (/^(offline|abnormal|disconnected|inactive|stopped|never connected|abnormal\/disconnected)$/.test(v)) return 'red'
  if (v.startsWith('[offline]')) return 'red'
  // green patterns
  if (/^(online|normal|connected|running|active)$/.test(v)) return 'green'
  if (v.startsWith('[online]')) return 'green'
  // amber patterns
  if (/^(unknown|not found|-.--)$/.test(v)) return 'amber'
  return 'default'
}

// ---- Signal quality classification ----

export type SignalLevel = 'excellent' | 'good' | 'fair' | 'poor' | 'bad' | 'default'

export function classifyRsrp(rsrp: number | string): SignalLevel {
  const val = typeof rsrp === 'string' ? parseFloat(rsrp) : rsrp
  if (isNaN(val)) return 'default'
  if (val >= -85) return 'excellent'
  if (val >= -95) return 'good'
  if (val >= -105) return 'fair'
  if (val >= -115) return 'poor'
  return 'bad'
}

export function classifySnr(snr: number | string): SignalLevel {
  const val = typeof snr === 'string' ? parseFloat(snr) : snr
  if (isNaN(val)) return 'default'
  if (val >= 10) return 'excellent'
  if (val >= 0) return 'good'
  if (val >= -10) return 'fair'
  return 'poor'
}

export function classifyCsq(csq: number | string): SignalLevel {
  const val = typeof csq === 'string' ? parseInt(csq) : csq
  if (isNaN(val)) return 'default'
  if (val >= 20) return 'excellent'
  if (val >= 15) return 'good'
  if (val >= 12) return 'fair'
  if (val >= 8) return 'poor'
  return 'bad'
}

const SIGNAL_LABELS: Record<SignalLevel, string> = {
  excellent: '优秀',
  good: '良好',
  fair: '一般',
  poor: '较差',
  bad: '差',
  default: '',
}

export function getSignalLabel(level: SignalLevel): string {
  return SIGNAL_LABELS[level] || ''
}

// ---- Backend API client ----

const BACKEND_BASE = 'https://venderaiot.top/api'

export function queryBackend(params: {
  device_id?: string
  router_sn?: string
}): Promise<BackendQueryResponse> {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${BACKEND_BASE}/query`,
      method: 'POST',
      header: { 'Content-Type': 'application/json' },
      data: params,
      success: (
        res: WechatMiniprogram.RequestSuccessCallbackResult<BackendQueryResponse>
      ) => {
        if (res.statusCode === 200 && res.data) {
          resolve(res.data)
        } else {
          reject(res.data || { error: `HTTP ${res.statusCode}` })
        }
      },
      fail: (err) => {
        reject(err)
      },
    })
  })
}
