// The file contents for the current environment will overwrite these during build.
// The build system defaults to the dev environment which uses `index.ts`, but if you do
// `ng build --env=prod` then `index.prod.ts` will be used instead.
// The list of which env maps to which file can be found in `.angular-cli.json`.

export const AppConfig = {
  production: false,
  environment: 'DEV',
  baseUrl: 'http://localhost:3000',
  somsriUrl: 'https://mybananaoffice-staging.onbananacoding.com',
  app_id: 'c5634e87-cd56-41a9-a595-970f34d7a7b2',
  app_secret: '3O28Q~xvKZrive7Q_UbPwxySM5gklhz1a-QH3cfT',
  tenant_id: 'c70ad7a7-3297-49cc-aa05-725ddcb5f870',
  redirect_uri: 'https://login.microsoftonline.com/common/oauth2/nativeclient',
  scope: 'https://graph.microsoft.com/.default'
};
