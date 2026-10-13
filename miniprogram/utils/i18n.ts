import type { SignalLevel } from './api'

export type Locale = 'en' | 'zh'

const STORAGE_KEY = 'app_locale'

const en = {
  appTitle: 'IoT Device Search Tool',
  loginTitle: 'System Login',
  navTitle: 'Device Status Query',
  usernamePlaceholder: 'Enter username',
  passwordPlaceholder: 'Enter password',
  loginBtn: 'Login',
  deviceCodePlaceholder: 'Enter device code (e.g. HB100600US)',
  routerSNPlaceholder: 'Enter router SN (e.g. RF3022530636134)',
  searchBtn: 'Search',
  deviceInfoTitle: 'Device Basic Info',
  deviceCode: 'Device Code',
  deviceType: 'Device Type',
  deviceStatus: 'Device Status',
  mainboardNo: 'Mainboard No.',
  currentVersion: 'Current Version',
  upgradeVersion: 'Upgrade Version',
  deviceLoginTime: 'Device Login Time',
  mqttLoginTime: 'MQTT Login Time',
  addTime: 'Added Time',
  runInfoTitle: 'Device Operating Info',
  runStatus: 'Operating Status',
  networkStatus: 'Network Status',
  powerStatus: 'Power Status',
  temperature: 'Device Temperature',
  currentTemperature: 'Current Temp.',
  targetTemperature: 'Target Temp.',
  leftChannel: 'Left Cabinet',
  rightChannel: 'Right Cabinet',
  channelDoor: 'Door Status',
  channelLock: 'Lock Status',
  channelCamera: 'Camera Status',
  channelCamera2: 'Camera 2 Status',
  routerInfoTitle: 'Router Info',
  routerSN: 'Router SN',
  onlineStatus: 'Online Status',
  lastActiveTime: 'Last Active Time',
  imei: 'IMEI',
  iccid: 'ICCID',
  deviceModel: 'Device Model',
  firmwareVersion: 'Firmware Version',
  networkLatency: 'Network Latency',
  simCarrier: 'SIM Carrier',
  moduleSerialNo: 'Module Serial No.',
  signalQualityCsq: 'Signal Quality (CSQ)',
  networkType: 'Network Type',
  signalInfoTitle: '4G Signal Details',
  signalTime: 'Signal Time',
  rsrp: 'RSRP (dBm)',
  rsrq: 'RSRQ (dB)',
  snr: 'SNR (dB)',
  rssi: 'RSSI (asu)',
  band: 'Band',
  simInfoTitle: 'SIM Card Info (Hologram)',
  deviceName: 'Device Name',
  simStatus: 'SIM Status',
  imsi: 'IMSI',
  network: 'Network',
  dataPlan: 'Data Plan',
  monthlyData: 'Monthly Data',
  lastActive: 'Last Active',
  sessionStart: 'Session Start',
  sessionEnd: 'Session End',
  sessionStatus: 'Session Status',
  posInfoTitle: 'POS Reader Info',
  posSerial: 'POS Serial No.',
  posType: 'POS Type',
  merchantId: 'Merchant ID',
  appVersion: 'App Version',
  linkedDevice: 'Linked Device',
  commercialStatus: 'Commercial Status',
  preAuthAmount: 'Pre-auth Amount',
  posStatus: 'POS Status',
  posNetStatus: 'Network Status',
  cancelledStatus: 'Cancelled Status',
  createdTime: 'Created Time',
  emptyState: 'No device data found',
  loading: 'Searching...',
  loginLoading: 'Logging in...',
  toastLoginExpired: 'Login expired',
  toastNotFound: 'Device not found',
  toastEnterQuery: 'Enter device code or router SN',
  toastEnterCredentials: 'Enter username and password',
  toastLoginSuccess: 'Login successful',
  toastLoginFailed: 'Login failed, no authorization',
  toastNetworkFailed: 'Network request failed',
  errorBackendUnavailable:
    'Backend service unavailable; router/SIM info could not be fetched',
  infoDeviceFailed: 'Failed to fetch device info',
}

const zh: Record<keyof typeof en, string> = {
  appTitle: 'IoT 设备查询工具',
  loginTitle: '系统登录',
  navTitle: '设备状态查询',
  usernamePlaceholder: '请输入账号',
  passwordPlaceholder: '请输入密码',
  loginBtn: '登 录',
  deviceCodePlaceholder: '请输入设备编号 (如 HB100600US)',
  routerSNPlaceholder: '请输入路由器SN (如 RF3022530636134)',
  searchBtn: '查 询',
  deviceInfoTitle: '【设备基础信息】',
  deviceCode: '设备编号',
  deviceType: '设备类型',
  deviceStatus: '设备状态',
  mainboardNo: '主板编号',
  currentVersion: '当前版本',
  upgradeVersion: '升级版本',
  deviceLoginTime: '设备登录时间',
  mqttLoginTime: 'MQTT 登录时间',
  addTime: '添加时间',
  runInfoTitle: '【设备运行信息】',
  runStatus: '运行状态',
  networkStatus: '网络状态',
  powerStatus: '电源状态',
  temperature: '设备温度',
  currentTemperature: '当前温度',
  targetTemperature: '目标温度',
  leftChannel: '左侧柜体',
  rightChannel: '右侧柜体',
  channelDoor: '门状态',
  channelLock: '锁状态',
  channelCamera: '摄像头状态',
  channelCamera2: '摄像头2状态',
  routerInfoTitle: '【路由器信息】',
  routerSN: '路由器SN',
  onlineStatus: '在线状态',
  lastActiveTime: '最后活跃时间',
  imei: 'IMEI',
  iccid: 'ICCID',
  deviceModel: '设备型号',
  firmwareVersion: '固件版本',
  networkLatency: '网络延时',
  simCarrier: 'SIM 运营商',
  moduleSerialNo: '模组序列号',
  signalQualityCsq: '信号质量(CSQ)',
  networkType: '网络类型',
  signalInfoTitle: '【4G 信号详情】',
  signalTime: '信号时间',
  rsrp: 'RSRP (dBm)',
  rsrq: 'RSRQ (dB)',
  snr: 'SNR (dB)',
  rssi: 'RSSI (asu)',
  band: '频段',
  simInfoTitle: '【SIM卡信息 (Hologram)】',
  deviceName: '设备名称',
  simStatus: 'SIM状态',
  imsi: 'IMSI',
  network: '所属网络',
  dataPlan: '数据套餐',
  monthlyData: '当月流量',
  lastActive: '最后活跃',
  sessionStart: '会话开始',
  sessionEnd: '会话结束',
  sessionStatus: '会话状态',
  posInfoTitle: '【POS 收银机信息】',
  posSerial: 'POS 序列号',
  posType: 'POS 型号',
  merchantId: '商户号',
  appVersion: '应用版本',
  linkedDevice: '关联设备',
  commercialStatus: '商用状态',
  preAuthAmount: '预授权金额',
  posStatus: 'POS 状态',
  posNetStatus: '网络状态',
  cancelledStatus: '注销状态',
  createdTime: '创建时间',
  emptyState: '未查询到任何设备数据',
  loading: '查询中...',
  loginLoading: '登录中...',
  toastLoginExpired: '登录已过期',
  toastNotFound: '未找到该设备',
  toastEnterQuery: '请输入设备编号或路由器SN',
  toastEnterCredentials: '请输入账号密码',
  toastLoginSuccess: '登录成功',
  toastLoginFailed: '登录失败，未获取到授权',
  toastNetworkFailed: '网络请求失败',
  errorBackendUnavailable: '后端查询服务不可用，路由器/SIM 信息未能获取',
  infoDeviceFailed: '设备信息获取失败',
}

const dicts: Record<Locale, Record<keyof typeof en, string>> = { en, zh }

export function getLocale(): Locale {
  const stored = wx.getStorageSync(STORAGE_KEY)
  if (stored === 'en' || stored === 'zh') return stored
  return 'en'
}

export function setLocale(locale: Locale): void {
  wx.setStorageSync(STORAGE_KEY, locale)
}

export function t(key: keyof typeof en): string {
  const v = dicts[getLocale()][key]
  return v !== undefined ? v : String(key)
}

export function getDict(): Record<string, string> {
  return dicts[getLocale()]
}

const SIGNAL_LABELS: Record<SignalLevel, { en: string; zh: string }> = {
  excellent: { en: 'Excellent', zh: '优秀' },
  good: { en: 'Good', zh: '良好' },
  fair: { en: 'Fair', zh: '一般' },
  poor: { en: 'Poor', zh: '较差' },
  bad: { en: 'Bad', zh: '差' },
  default: { en: '', zh: '' },
}

export function signalLabel(level: SignalLevel): string {
  return SIGNAL_LABELS[level][getLocale()]
}

// Values returned by vendera.ai and the backend are not localized. Keep their
// original value for Chinese, and provide English labels for every known
// Chinese value displayed by the result cards.
const API_VALUE_TRANSLATIONS: Record<string, string> = {
  已投放: 'Deployed',
  未投放: 'Not Deployed',
  库存中: 'In Stock',
  已生产: 'Produced',
  生产测试中: 'Production Testing',
  未生产: 'Not Produced',
  正常: 'Normal',
  异常: 'Abnormal',
  在线: 'Online',
  离线: 'Offline',
  已连接: 'Connected',
  未连接: 'Disconnected',
  连接: 'Connected',
  断开: 'Disconnected',
  未知: 'Unknown',
  从未连接: 'Never Connected',
  运行中: 'Running',
  已停止: 'Stopped',
  停止: 'Stopped',
  运行: 'Running',
  网络正常: 'Network Normal',
  网络异常: 'Network Abnormal',
  网络已连接: 'Network Connected',
  网络未连接: 'Network Disconnected',
  供电正常: 'Power Normal',
  供电异常: 'Power Abnormal',
  内存正常: 'Memory Normal',
  内存异常: 'Memory Abnormal',
  已激活: 'Activated',
  未激活: 'Not Activated',
  待激活: 'Pending Activation',
  已启用: 'Enabled',
  未启用: 'Disabled',
  启用: 'Enabled',
  禁用: 'Disabled',
  已注销: 'Cancelled',
  未注销: 'Not Cancelled',
  是: 'Yes',
  否: 'No',
  商用: 'Commercial',
  非商用: 'Non-commercial',
  智能柜: 'Smart Cabinet',
  售货机: 'Vending Machine',
  智能售卖柜: 'Smart Vending Cabinet',
  格子柜: 'Locker Cabinet',
  单门柜: 'Single-door Cabinet',
  双门柜: 'Double-door Cabinet',
  四门柜: 'Four-door Cabinet',
  主机柜: 'Main Cabinet',
  副机柜: 'Sub Cabinet',
  冷藏柜: 'Refrigerated Cabinet',
  冷冻柜: 'Freezer Cabinet',
  常温柜: 'Ambient Cabinet',
  中国移动: 'China Mobile',
  中国联通: 'China Unicom',
  中国电信: 'China Telecom',
}

export function translateApiValue(value: string | null | undefined): string {
  if (!value) return ''
  if (getLocale() === 'zh') return value
  const normalized = value.trim()
  const translated = API_VALUE_TRANSLATIONS[normalized]
  return translated !== undefined ? translated : value
}

export const translateStatus = translateApiValue

export function statusWord(ok: boolean): string {
  return getLocale() === 'en' ? (ok ? 'Normal' : 'Abnormal') : ok ? '正常' : '异常'
}
