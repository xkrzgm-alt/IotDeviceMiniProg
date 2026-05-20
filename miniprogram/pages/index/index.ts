Page({
    data: {
      deviceCode: '', 
      deviceInfo: null as any,
      hasSearched: false
    },
  
    onLoad() {
      const token = wx.getStorageSync('octopus_token');
      if (!token) {
        wx.redirectTo({ url: '/pages/login/login' });
      }
    },
  
    clearInput() {
      this.setData({
        deviceCode: '',
        deviceInfo: null,
        hasSearched: false
      });
    },
  
    requestApi(url: string, method: "OPTIONS" | "GET" | "HEAD" | "POST" | "PUT" | "DELETE" | "TRACE" | "CONNECT", data: any): Promise<any> {
      return new Promise((resolve, reject) => {
        const token = wx.getStorageSync('octopus_token');
        wx.request({
          url: url,
          method: method,
          header: {
            "Content-Type": "application/json;charset=UTF-8",
            "Octopus-Token": token,
            "Origin": "https://iot-usa.zanbianli.cn"
          },
          data: data,
          success: (res: any) => {
            if (res.statusCode === 401 || res.data.code === "401") {
               wx.removeStorageSync('octopus_token');
               wx.showToast({ title: '登录已过期', icon: 'none' });
               setTimeout(() => { wx.redirectTo({ url: '/pages/login/login' }); }, 1500);
               reject('Token 过期');
            } else {
               resolve(res.data);
            }
          },
          fail: reject
        });
      });
    },
  
    async searchDevice() {
        const currentCode = this.data.deviceCode.trim();
        if (!currentCode) {
          wx.showToast({ title: '请输入设备编号', icon: 'none' });
          return; // 拆成两行
        }
        
        wx.showLoading({ title: '查询中...' });
        // ... 下面的代码保持不变 ...
      this.setData({ deviceInfo: null, hasSearched: true }); 
  
      try {
        const listData = await this.requestApi(
          'https://iot-usa.vendera.ai/iot/machine/page', 
          'POST', 
          { pageSize: 10, currPage: 1, code: currentCode }
        );
  
        if (listData.code !== "200" || !listData.data || !listData.data.list || listData.data.list.length === 0) {
            wx.hideLoading();
            wx.showToast({ title: '未找到该设备', icon: 'error' });
            return; // 拆成两行
          }
    
          const baseInfo = listData.data.list[0];
          // ... 下面的代码保持不变 ...
        const internalId = baseInfo.id;
  
        const runData = await this.requestApi(
          `https://iot-usa.vendera.ai/iot/machine/run/${internalId}`, 
          'GET', 
          {}
        );
  
        wx.hideLoading();
  
        if (runData.code === "200") {
          this.setData({
            deviceInfo: {
              base: baseInfo,
              run: runData.data
            }
          });
        } else {
          wx.showToast({ title: '获取详情失败', icon: 'none' });
        }
  
      } catch (e) {
        wx.hideLoading();
        wx.showToast({ title: '网络异常或查询失败', icon: 'none' });
        console.error("查询错误:", e);
      }
    }
  })