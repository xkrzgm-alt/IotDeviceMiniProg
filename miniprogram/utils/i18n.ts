import type { SignalLevel } from './api'

export type Locale = 'en' | 'zh'

const STORAGE_KEY = 'app_locale'

const en = {
  appTitle: 'IoT Internal Management System',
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
  doorSignal: 'Door Signal (R1)',
  lockSignal: 'Lock Signal (R1)',
  cameraR1: 'Camera (R1)',
  cameraR2: 'Camera (R2)',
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
  snr: 'SNR (dB)',
  rssi: 'RSSI (asu)',
  band: 'Band',
  signalRefTitle: 'Signal Reference',
  rsrpRef:
    'RSRP: -44~-85dBm Excellent, -85~-95dBm Good, -95~-105dBm Fair, -105~-115dBm Poor, < -115dBm Bad',
  snrRef: 'SNR: 10~40dB Excellent, 0~10dB Good, -10~0dB Fair, < -10dB Bad',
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
  appTitle: 'IoT 内部管理系统',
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
  doorSignal: '门信号(R1)',
  lockSignal: '锁信号(R1)',
  cameraR1: '摄像头(R1)',
  cameraR2: '摄像头(R2)',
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
  snr: 'SNR (dB)',
  rssi: 'RSSI (asu)',
  band: '频段',
  signalRefTitle: '信号参考',
  rsrpRef:
    'RSRP: -44~-85dBm 优秀, -85~-95dBm 良好, -95~-105dBm 一般, -105~-115dBm 较差, < -115dBm 差',
  snrRef: 'SNR: 10~40dB 优秀, 0~10dB 良好, -10~0dB 一般, < -10dB 差',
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
  return dicts[getLocale()][key] ?? String(key)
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
  return SIGNAL_LABELS[level][getLocale()] ?? ''
}

const STATUS_TRANSLATIONS: Record<string, string> = {
  已投放: 'Deployed',
  未投放: 'Not Deployed',
  正常: 'Normal',
  异常: 'Abnormal',
  在线: 'Online',
  离线: 'Offline',
}

export function translateStatus(value: string | null | undefined): string {
  if (!value) return ''
  if (getLocale() === 'zh') return value
  return STATUS_TRANSLATIONS[value] ?? value
}

export function statusWord(ok: boolean): string {
  return getLocale() === 'en' ? (ok ? 'Normal' : 'Abnormal') : ok ? '正常' : '异常'
}
