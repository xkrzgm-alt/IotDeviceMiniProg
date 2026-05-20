Page({
    data: {
      username: '',
      password: ''
    },
  
    handleLogin() {
        if (!this.data.username || !this.data.password) {
          wx.showToast({ title: '请输入账号密码', icon: 'none' });
          return; // 拆成两行：先弹窗，再纯粹地 return 中断执行
        }
        
        wx.showLoading({ title: '登录中...' });
        // ... 下面的代码保持不变 ...
      
      wx.request({
        url: 'https://iot-usa.vendera.ai/iot/user/login',
        method: 'POST',
        header: { "Content-Type": "application/json;charset=UTF-8" },
        data: {
          username: this.data.username,
          password: this.data.password
        },
        success: (res: any) => {
          wx.hideLoading();
          let token = res.header['Octopus-Token'] || res.header['octopus-token'];
          if (!token && res.data && res.data.data) {
            token = res.data.data.token;
          }
  
          if (token) {
            wx.setStorageSync('octopus_token', token);
            wx.showToast({ title: '登录成功' });
            wx.redirectTo({ url: '/pages/index/index' });
          } else {
            wx.showToast({ title: '登录失败，未获取到授权', icon: 'none' });
          }
        },
        fail: () => {
          wx.hideLoading();
          wx.showToast({ title: '网络请求失败', icon: 'none' });
        }
      });
    }
  })