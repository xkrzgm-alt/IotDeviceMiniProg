import {
  getLocale,
  setLocale,
  getDict,
  t,
  type Locale,
} from '../../utils/i18n'

Page({
  data: {
    username: 'terry',
    password: '',
    t: {} as Record<string, string>,
    locale: 'en' as Locale,
    langSwitchLabel: '中文',
  },

  onLoad() {
    this.applyLocale()
  },

  applyLocale() {
    const locale = getLocale()
    this.setData({
      t: getDict(),
      locale,
      langSwitchLabel: locale === 'en' ? '中文' : 'EN',
    })
    wx.setNavigationBarTitle({ title: t('loginTitle') })
  },

  switchLanguage() {
    setLocale(getLocale() === 'en' ? 'zh' : 'en')
    this.applyLocale()
  },

  handleLogin() {
    if (!this.data.username || !this.data.password) {
      wx.showToast({ title: t('toastEnterCredentials'), icon: 'none' })
      return
    }

    wx.showLoading({ title: t('loginLoading') })

    wx.request({
      url: 'https://iot-usa.vendera.ai/iot/user/login',
      method: 'POST',
      header: { 'Content-Type': 'application/json;charset=UTF-8' },
      data: {
        username: this.data.username,
        password: this.data.password,
      },
      success: (res: any) => {
        wx.hideLoading()
        let token = res.header['Octopus-Token'] || res.header['octopus-token']
        if (!token && res.data && res.data.data) {
          token = res.data.data.token
        }

        if (token) {
          wx.setStorageSync('octopus_token', token)
          wx.showToast({ title: t('toastLoginSuccess') })
          wx.redirectTo({ url: '/pages/index/index' })
        } else {
          wx.showToast({ title: t('toastLoginFailed'), icon: 'none' })
        }
      },
      fail: () => {
        wx.hideLoading()
        wx.showToast({ title: t('toastNetworkFailed'), icon: 'none' })
      },
    })
  },
})
