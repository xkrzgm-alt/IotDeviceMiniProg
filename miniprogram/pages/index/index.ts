import {
  queryBackend,
  getStatusLevel,
  classifyRsrp,
  classifyCsq,
  type RouterInfo,
  type SignalInfo,
  type TemperatureInfo,
  type SimInfo,
  type PosInfo,
  type SignalLevel,
} from '../../utils/api'
import {
  getLocale,
  setLocale,
  getDict,
  t,
  signalLabel,
  translateApiValue,
  statusWord,
  type Locale,
} from '../../utils/i18n'

interface DeviceInfoDict {
  base: any
  run: any
}

interface ChannelRow {
  name: 'Left' | 'Right'
  door?: number
  lock?: number
  camera?: number
  camera2?: number
  doorLabel?: string
  lockLabel?: string
  cameraLabel?: string
  camera2Label?: string
}

function channelValue(source: any, name: 'Left' | 'Right'): any {
  if (!source || typeof source !== 'object') return undefined
  // Double-door payloads use L1/L2 for the left cabinet and R1/R2 for
  // the right cabinet. Without L* keys this is a single cabinet: R1 is
  // its primary signal and camera R2 is its second camera, not a side.
  const hasExplicitLeft = Object.keys(source).some((key) => key.toUpperCase().startsWith('L'))
  const aliases = hasExplicitLeft
    ? name === 'Left'
      ? ['L1', 'l1', 'Left', 'left', 'L']
      : ['R1', 'r1', 'Right', 'right', 'R']
    : name === 'Left'
      ? ['R1', 'r1', 'Left', 'left', 'L', 1, '1']
      : []
  for (const key of aliases) {
    if (source[key] !== undefined && source[key] !== null) return source[key]
  }
  return undefined
}

function secondaryCameraValue(source: any, name: 'Left' | 'Right'): any {
  if (!source || typeof source !== 'object') return undefined
  const hasExplicitLeft = Object.keys(source).some((key) => key.toUpperCase().startsWith('L'))
  if (!hasExplicitLeft) return name === 'Left' ? source.R2 : undefined
  const key = name === 'Left' ? 'L2' : 'R2'
  return source[key]
}

function buildChannels(run: any): ChannelRow[] {
  const rows: ChannelRow[] = []
  for (const name of ['Left', 'Right'] as const) {
    const row: ChannelRow = { name }
    const sources: Array<['door' | 'lock' | 'camera', string]> = [
      ['door', 'doorStatus'],
      ['lock', 'lockStatus'],
      ['camera', 'cameraStatus'],
    ]
    let present = false
    for (const [field, source] of sources) {
      const value = channelValue(run[source], name)
      if (value !== undefined) {
        row[field] = value
        present = true
      }
      if (field === 'camera') {
        const secondary = secondaryCameraValue(run[source], name)
        if (secondary !== undefined) {
          row.camera2 = secondary
          present = true
        }
      }
    }
    if (present) rows.push(row)
  }
  return rows
}

Page({
  data: {
    deviceCode: '',
    routerSN: '',
    deviceInfo: null as DeviceInfoDict | null,
    backendTemperature: null as TemperatureInfo | null,
    hasSearched: false,
    // Backend query results
    routerInfo: null as (RouterInfo & { online_status_level?: string; csq_level?: string; csq_label?: string }) | null,
    signalInfo: null as (SignalInfo & { rsrp_level?: string; rsrp_label?: string }) | null,
    simInfo: null as (SimInfo & { sim_status_level?: string; session_active_level?: string }) | null,
    posInfo: null as (PosInfo & { pos_status_level?: string }) | null,
    isLoading: false,
    errorMessage: '',
    infoMessage: '',
    t: {} as Record<string, string>,
    locale: 'en' as Locale,
    langSwitchLabel: '中文',
  },

  onLoad() {
    this.applyLocale()
    const token = wx.getStorageSync('octopus_token')
    if (!token) {
      wx.redirectTo({ url: '/pages/login/login' })
    }
  },

  applyLocale() {
    const locale = getLocale()
    this.setData({
      t: getDict(),
      locale,
      langSwitchLabel: locale === 'en' ? '中文' : 'EN',
    })
    wx.setNavigationBarTitle({ title: t('navTitle') })
    this.applyLocalizedFields()
  },

  applyLocalizedFields() {
    const { deviceInfo, routerInfo, signalInfo, simInfo, posInfo } = this.data
    const patch: Record<string, any> = {}

    if (deviceInfo) {
      const base = deviceInfo.base || {}
      const run = deviceInfo.run || {}
      patch['deviceInfo.base.cabinetTypeNameLabel'] = translateApiValue(base.cabinetTypeName)
      patch['deviceInfo.base.statusNameLabel'] = translateApiValue(base.statusName)
      patch['deviceInfo.run.operateStatusNameLabel'] = translateApiValue(run.operateStatusName)
      patch['deviceInfo.run.networkStatusNameLabel'] = translateApiValue(run.networkStatusName)
      patch['deviceInfo.run.powerStatusNameLabel'] = translateApiValue(run.powerStatusName)
      const channels = (run.channels || []) as ChannelRow[]
      channels.forEach((channel, index) => {
        patch[`deviceInfo.run.channels[${index}].doorLabel`] = channel.door === undefined ? '-' : statusWord(channel.door === 1)
        patch[`deviceInfo.run.channels[${index}].lockLabel`] = channel.lock === undefined ? '-' : statusWord(channel.lock === 1)
        patch[`deviceInfo.run.channels[${index}].cameraLabel`] = channel.camera === undefined ? '-' : statusWord(channel.camera === 1)
        patch[`deviceInfo.run.channels[${index}].camera2Label`] = channel.camera2 === undefined ? '-' : statusWord(channel.camera2 === 1)
      })
    }

    if (routerInfo) {
      patch['routerInfo.online_status_label'] = translateApiValue(routerInfo.online_status)
      patch['routerInfo.sim_carrier_label'] = translateApiValue(routerInfo.sim_carrier)
      if ((routerInfo as any).csq_level) {
        patch['routerInfo.csq_label'] = signalLabel((routerInfo as any).csq_level as SignalLevel)
      }
    }

    if (signalInfo && (signalInfo as any).rsrp_level) {
      patch['signalInfo.rsrp_label'] = signalLabel((signalInfo as any).rsrp_level as SignalLevel)
    }

    if (simInfo) {
      patch['simInfo.sim_status_label'] = translateApiValue(simInfo.sim_status)
      patch['simInfo.session_active_label'] = translateApiValue(simInfo.session_active)
    }

    if (posInfo) {
      patch['posInfo.commercial_use_status_label'] = translateApiValue(posInfo.commercial_use_status)
      patch['posInfo.pos_status_label'] = translateApiValue(posInfo.pos_status)
      patch['posInfo.pos_net_status_label'] = translateApiValue(posInfo.pos_net_status)
      patch['posInfo.cancelled_label'] = translateApiValue(posInfo.cancelled)
    }

    if (Object.keys(patch).length) {
      this.setData(patch)
    }
  },

  switchLanguage() {
    setLocale(getLocale() === 'en' ? 'zh' : 'en')
    this.applyLocale()
  },

  clearInput() {
    this.setData({
      deviceCode: '',
      routerSN: '',
      deviceInfo: null,
      backendTemperature: null,
      routerInfo: null,
      signalInfo: null,
      simInfo: null,
      posInfo: null,
      hasSearched: false,
      errorMessage: '',
      infoMessage: '',
    })
  },

  onClearRouterSN() {
    this.setData({ routerSN: '' })
  },

  requestApi(
    url: string,
    method: 'OPTIONS' | 'GET' | 'HEAD' | 'POST' | 'PUT' | 'DELETE' | 'TRACE' | 'CONNECT',
    data: any
  ): Promise<any> {
    return new Promise((resolve, reject) => {
      const token = wx.getStorageSync('octopus_token')
      wx.request({
        url,
        method,
        header: {
          'Content-Type': 'application/json;charset=UTF-8',
          'Octopus-Token': token,
          Origin: 'https://iot-usa.zanbianli.cn',
        },
        data,
        success: (res: any) => {
          if (res.statusCode === 401 || res.data.code === '401') {
            wx.removeStorageSync('octopus_token')
            wx.showToast({ title: t('toastLoginExpired'), icon: 'none' })
            setTimeout(() => {
              wx.redirectTo({ url: '/pages/login/login' })
            }, 1500)
            reject('Token expired')
          } else {
            resolve(res.data)
          }
        },
        fail: reject,
      })
    })
  },

  // ---- vendera.ai direct query (unchanged flow) ----

  async venderaDirectQuery(code: string): Promise<void> {
    const listData = await this.requestApi(
      'https://iot-usa.vendera.ai/iot/machine/page',
      'POST',
      { pageSize: 10, currPage: 1, code }
    )

    if (
      listData.code !== '200' ||
      !listData.data ||
      !listData.data.list ||
      listData.data.list.length === 0
    ) {
      throw new Error('DEVICE_NOT_FOUND')
    }

    const baseInfo = listData.data.list[0]
    const internalId = baseInfo.id

    const runData = await this.requestApi(
      `https://iot-usa.vendera.ai/iot/machine/run/${internalId}`,
      'GET',
      {}
    )

    if (runData.code === '200') {
      const runInfo = {
        ...runData.data,
        channels: buildChannels(runData.data),
        operateStatusLevel: getStatusLevel(runData.data.operateStatusName),
        networkStatusLevel: getStatusLevel(runData.data.networkStatusName),
        powerStatusLevel: getStatusLevel(runData.data.powerStatusName),
      }
      baseInfo.statusNameLevel = getStatusLevel(baseInfo.statusName)
      this.setData({
        deviceInfo: {
          base: baseInfo,
          run: runInfo,
        },
      })
      this.applyLocalizedFields()
    }
  },

  formatTemperatureValue(fahrenheit: any, celsius: any): string | null {
    if (fahrenheit !== undefined && fahrenheit !== null && celsius !== undefined && celsius !== null) {
      return `${Number(fahrenheit).toFixed(1)} °F (${Number(celsius).toFixed(1)} °C)`
    }
    if (fahrenheit !== undefined && fahrenheit !== null) return `${fahrenheit} °F`
    if (celsius !== undefined && celsius !== null) return `${celsius} °C`
    return null
  },

  applyBackendTemperature(info: TemperatureInfo | null) {
    const current = info ? (info.current_temperature as any) : null
    if (!current || !this.data.deviceInfo) return
    const currentValue = this.formatTemperatureValue(current.fahrenheit, current.celsius)
    const targetValue = this.formatTemperatureValue(current.targetFahrenheit, current.targetCelsius)
    const patch: Record<string, string> = {}
    if (currentValue) patch['deviceInfo.run.deviceTemperatureCurrent'] = currentValue
    if (targetValue) patch['deviceInfo.run.deviceTemperatureTarget'] = targetValue
    if (Object.keys(patch).length) this.setData(patch)
  },

  // ---- Backend query ----

  async backendQuery(params: {
    device_id?: string
    router_sn?: string
  }): Promise<string | null> {
    try {
      const res = await queryBackend(params)

      let routerInfo = res.router_info
      let signalInfo = res.signal_info
      let temperatureInfo = res.temperature_info
      let simInfo = res.sim_info
      let posInfo = res.pos_info

      // Pre-compute status CSS classes
      if (routerInfo) {
        ;(routerInfo as any).online_status_level = getStatusLevel(
          routerInfo.online_status
        )
        if (routerInfo.signal_quality_csq) {
          const level = classifyCsq(routerInfo.signal_quality_csq)
          ;(routerInfo as any).csq_level = level
          ;(routerInfo as any).csq_label = signalLabel(level)
        }
      }
      if (signalInfo) {
        const level = classifyRsrp(signalInfo.rsrp)
        ;(signalInfo as any).rsrp_level = level
        ;(signalInfo as any).rsrp_label = signalLabel(level)
      }
      if (simInfo) {
        ;(simInfo as any).sim_status_level = getStatusLevel(simInfo.sim_status)
        ;(simInfo as any).session_active_level = getStatusLevel(
          simInfo.session_active
        )
      }
      if (posInfo) {
        ;(posInfo as any).pos_status_level = getStatusLevel(posInfo.pos_status)
        ;(posInfo as any).pos_net_status_level = getStatusLevel(posInfo.pos_net_status)
      }

      this.setData({
        routerInfo: routerInfo as any,
        signalInfo: signalInfo as any,
        simInfo: simInfo as any,
        posInfo: posInfo as any,
      })
      this.applyLocalizedFields()
      this.applyBackendTemperature(temperatureInfo)

      return res.device_id
    } catch (err) {
      console.error('Backend query failed:', err)
      this.setData({ errorMessage: t('errorBackendUnavailable') })
      return null
    }
  },

  // ---- Main search orchestrator ----

  async searchDevice() {
    const deviceCode = this.data.deviceCode.trim()
    const routerSN = this.data.routerSN.trim()

    if (!deviceCode && !routerSN) {
      wx.showToast({ title: t('toastEnterQuery'), icon: 'none' })
      return
    }

    this.setData({
      deviceInfo: null,
      routerInfo: null,
      signalInfo: null,
      simInfo: null,
      posInfo: null,
      hasSearched: true,
      isLoading: true,
      errorMessage: '',
      infoMessage: '',
    })

    wx.showLoading({ title: t('loading') })

    // Launch vendera.ai (direct) and backend queries in parallel
    const venderaPromise = deviceCode
      ? this.venderaDirectQuery(deviceCode).catch((err) => {
          if (err.message === 'DEVICE_NOT_FOUND') {
            wx.showToast({ title: t('toastNotFound'), icon: 'error' })
          }
          return undefined
        })
      : Promise.resolve()

    const backendPromise = this.backendQuery({
      device_id: deviceCode || undefined,
      router_sn: routerSN || undefined,
    })

    const [, resolvedDeviceId] = await Promise.all([
      venderaPromise,
      backendPromise,
    ])
    // Direct vendera data may finish after the backend; retain dash temperature.
    this.applyBackendTemperature(this.data.backendTemperature)

    // If backend resolved a device_id and user didn't provide one, fetch vendera.ai info
    if (resolvedDeviceId && !deviceCode) {
      try {
        await this.venderaDirectQuery(resolvedDeviceId)
      } catch (err: any) {
        if (err.message !== 'DEVICE_NOT_FOUND') {
          this.setData({ infoMessage: t('infoDeviceFailed') })
        }
      }
    }

    wx.hideLoading()
    this.setData({ isLoading: false })
  },
})
