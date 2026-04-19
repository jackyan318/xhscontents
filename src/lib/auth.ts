const WECHAT_OAUTH_ACCESS_TOKEN_ENDPOINT = 'https://api.weixin.qq.com/sns/oauth2/access_token';
const WECHAT_USERINFO_ENDPOINT = 'https://api.weixin.qq.com/sns/userinfo';

type WechatOauthTokenResponse = {
  access_token?: string;
  expires_in?: number;
  refresh_token?: string;
  openid?: string;
  scope?: string;
  unionid?: string;
  errcode?: number;
  errmsg?: string;
};

type WechatUserInfoResponse = {
  openid?: string;
  nickname?: string;
  headimgurl?: string;
  errcode?: number;
  errmsg?: string;
};

function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

export async function verifyWechatLogin(
  code: string
): Promise<{ openid: string; nickname: string; avatar: string } | null> {
  if (!code || !code.trim()) {
    return null;
  }

  const appId = getRequiredEnv('WECHAT_APPID');
  const appSecret = getRequiredEnv('WECHAT_SECRET');

  const url = new URL(WECHAT_OAUTH_ACCESS_TOKEN_ENDPOINT);
  url.searchParams.set('appid', appId);
  url.searchParams.set('secret', appSecret);
  url.searchParams.set('code', code.trim());
  url.searchParams.set('grant_type', 'authorization_code');

  const response = await fetch(url.toString());
  if (!response.ok) {
    console.error('Wechat login request failed:', response.status, response.statusText);
    return null;
  }

  const tokenData = (await response.json()) as WechatOauthTokenResponse;
  if (tokenData.errcode || !tokenData.openid) {
    console.error('Wechat oauth token error:', tokenData);
    return null;
  }

  const openid = tokenData.openid;
  let nickname = `微信用户-${openid.slice(-6)}`;
  let avatar = '';

  // 只有在snsapi_userinfo授权范围时才请求用户信息
  if (tokenData.access_token && tokenData.scope?.includes('snsapi_userinfo')) {
    try {
      const userInfoUrl = new URL(WECHAT_USERINFO_ENDPOINT);
      userInfoUrl.searchParams.set('access_token', tokenData.access_token);
      userInfoUrl.searchParams.set('openid', openid);
      userInfoUrl.searchParams.set('lang', 'zh_CN');

      const userInfoResponse = await fetch(userInfoUrl.toString());
      if (userInfoResponse.ok) {
        const userInfo = (await userInfoResponse.json()) as WechatUserInfoResponse;
        if (!userInfo.errcode) {
          nickname = userInfo.nickname?.trim() || nickname;
          avatar = userInfo.headimgurl?.trim() || '';
        } else {
          console.error('Wechat userinfo error:', userInfo);
        }
      } else {
        console.error('Wechat userinfo request failed:', userInfoResponse.status, userInfoResponse.statusText);
      }
    } catch (error) {
      console.error('Fetch wechat userinfo failed:', error);
    }
  }

  return {
    openid,
    nickname,
    avatar,
  };
}
