export const slackConfig = {
  oauth: {
    authorizeUrl: 'https://slack.com/oauth/v2/authorize',
    tokenUrl: 'https://slack.com/api/oauth.v2.access',
    scopes: [
      'chat:write',
      'channels:read',
      'groups:read',
      'im:read',
      'mpim:read',
      'users:read',
      'team:read'
    ].join(',')
  },
  api: {
    baseUrl: 'https://slack.com/api',
    endpoints: {
      chatPostMessage: '/chat.postMessage',
      conversationsList: '/conversations.list',
      authTest: '/auth.test',
      usersInfo: '/users.info'
    }
  }
}; 