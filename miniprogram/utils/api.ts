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

export interface TemperatureInfo {
  range_hours: number
  binding?: Record<string, any> | null
  policy?: Record<string, any> | null
  current_temperature?: Record<string, any> | null
  records: Array<Record<string, any>>
}

export interface SignalInfo {
  latest_signal_time: string
  rsrp: string
  rsrq: string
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
  temperature_info: TemperatureInfo | null
  sim_info: SimInfo | null
  pos_info: PosInfo | null
}

// ---- Status classification ----

export type StatusLevel = 'green' | 'red' | 'amber' | 'default'

export function getStatusLevel(value: string | undefined | null): StatusLevel {
  if (!value) return 'default'
  const v = value.toLowerCase().trim()
  if (!v || v === '-') return 'default'

  // Negative statuses (checked first so "inactive"/"deactivated" don't fall through to "active")
  if (/(offline|disconnected|abnormal|inactive|deactive|stopped|deactivated|suspended|expired|blocked|cancelled|canceled|disabled|error|no signal|never connected|off|closed|异常|离线|未连接|已停止|注销|已注销)/.test(v)) {
    return 'red'
  }

  // Not-yet / warning states (checked before green so "pending"/"not activated" don't match "active")
  if (/(paused|pending|on hold|not activated|not active|unknown|not found|-.--|未知|未找到|待激活|未激活|待处理|未投放)/.test(v)) {
    return 'amber'
  }

  // Positive statuses
  if (/(online|normal|connected|running|\bactive\b|\blive\b|activated|deployed|enabled|ready|has signal|正常|在线|已连接|运行|已激活|已投放|已启用)/.test(v)) {
    return 'green'
  }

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

export function classifyCsq(csq: number | string): SignalLevel {
  const val = typeof csq === 'string' ? parseInt(csq) : csq
  if (isNaN(val)) return 'default'
  if (val >= 20) return 'excellent'
  if (val >= 15) return 'good'
  if (val >= 12) return 'fair'
  if (val >= 8) return 'poor'
  return 'bad'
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
      header: {
        'Content-Type': 'application/json',
        'Octopus-Token': wx.getStorageSync('octopus_token') || '',
      },
      data: params,
      success: (
        res: WechatMiniprogram.RequestSuccessCallbackResult<BackendQueryResponse>
      ) => {
        if (res.statusCode === 200 && res.data) {
          resolve(res.data)
        } else if (res.statusCode === 401) {
          wx.removeStorageSync('octopus_token')
          wx.redirectTo({ url: '/pages/login/login' })
          reject(new Error('Authentication expired'))
        } else {
          reject(new Error(`Backend HTTP ${res.statusCode}`))
        }
      },
      fail: (err) => {
        reject(err)
      },
    })
  })
}
