// 飞书通知工具
const axios = require('axios');
const crypto = require('crypto');

class FeishuNotifier {
  constructor(appId, appSecret) {
    this.appId = appId;
    this.appSecret = appSecret;
    this.accessToken = null;
    this.tokenExpireTime = 0;
  }

  // 获取访问令牌
  async getAccessToken() {
    if (this.accessToken && Date.now() < this.tokenExpireTime) {
      return this.accessToken;
    }

    try {
      const response = await axios.post(
        'https://open.feishu.cn/open-apis/auth/v3/app_access_token/internal',
        {
          app_id: this.appId,
          app_secret: this.appSecret
        }
      );

      if (response.data.code === 0) {
        this.accessToken = response.data.app_access_token;
        this.tokenExpireTime = Date.now() + (response.data.expire - 60) * 1000;
        return this.accessToken;
      }
      throw new Error(response.data.msg);
    } catch (error) {
      console.error('获取飞书token失败:', error.message);
      throw error;
    }
  }

  // 发送文本消息到用户
  async sendToUser(userId, message) {
    try {
      const token = await this.getAccessToken();
      
      const response = await axios.post(
        'https://open.feishu.cn/open-apis/message/v4/send',
        {
          user_id: userId,
          msg_type: 'text',
          content: {
            text: message
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('发送飞书消息失败:', error.message);
      throw error;
    }
  }

  // 发送富文本卡片
  async sendCard(userId, projectInfo) {
    try {
      const token = await this.getAccessToken();
      
      const card = {
        config: {
          wide_screen_mode: true
        },
        header: {
          title: {
            tag: 'plain_text',
            content: `🎉 项目 [${projectInfo.number}] ${projectInfo.name} MVP已完成！`
          },
          template: 'green'
        },
        elements: [
          {
            tag: 'div',
            text: {
              tag: 'lark_md',
              content: `**📁 目录:** ${projectInfo.directory}\n**🌐 访问:** ${projectInfo.url}\n**📊 类型:** ${projectInfo.type}\n**💰 变现:** ${projectInfo.monetization}`
            }
          },
          {
            tag: 'div',
            text: {
              tag: 'lark_md',
              content: `**✅ 核心功能:**\n${projectInfo.features.map(f => `- ${f}`).join('\n')}`
            }
          },
          {
            tag: 'hr'
          },
          {
            tag: 'div',
            text: {
              tag: 'lark_md',
              content: `**📈 总体进度: ${projectInfo.progress}/30**`
            }
          }
        ]
      };

      const response = await axios.post(
        'https://open.feishu.cn/open-apis/message/v4/send',
        {
          user_id: userId,
          msg_type: 'interactive',
          card: card
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('发送飞书卡片失败:', error.message);
      throw error;
    }
  }
}

module.exports = FeishuNotifier;
