import {
  queryBackend,
  getStatusLevel,
  classifyRsrp,
  classifyCsq,
  type RouterInfo,
  type SignalInfo,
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
  translateStatus,
  statusWord,
  type Locale,
} from '../../utils/i18n'

interface DeviceInfoDict {
  base: any
  run: any
}

Page({
  data: {
    deviceCode: '',
    routerSN: '',
    deviceInfo: null as DeviceInfoDict | null,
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
    const { deviceInfo, routerInfo } = this.data
    const patch: Record<string, any> = {}

    if (deviceInfo) {
      const base = deviceInfo.base || {}
      const run = deviceInfo.run || {}
      patch['deviceInfo.base.statusNameLabel'] = translateStatus(base.statusName)
      patch['deviceInfo.run.operateStatusNameLabel'] = translateStatus(run.operateStatusName)
      patch['deviceInfo.run.networkStatusNameLabel'] = translateStatus(run.networkStatusName)
      patch['deviceInfo.run.powerStatusNameLabel'] = translateStatus(run.powerStatusName)
      patch['deviceInfo.run.doorLabel'] = statusWord(run.doorStatus && run.doorStatus.R1 === 1)
      patch['deviceInfo.run.lockLabel'] = statusWord(run.lockStatus && run.lockStatus.R1 === 1)
      patch['deviceInfo.run.cameraR1Label'] = statusWord(run.cameraStatus && run.cameraStatus.R1 === 1)
      patch['deviceInfo.run.cameraR2Label'] = statusWord(run.cameraStatus && run.cameraStatus.R2 === 1)
    }

    if (routerInfo && (routerInfo as any).csq_level) {
      patch['routerInfo.csq_label'] = signalLabel((routerInfo as any).csq_level as SignalLevel)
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
      this.setData({
        deviceInfo: {
          base: baseInfo,
          run: runData.data,
        },
      })
      this.applyLocalizedFields()
    }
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
      }

      this.setData({
        routerInfo: routerInfo as any,
        signalInfo: signalInfo as any,
        simInfo: simInfo as any,
        posInfo: posInfo as any,
      })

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
