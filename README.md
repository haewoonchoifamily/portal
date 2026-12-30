# 앱 포털

지금까지 만든 앱을 한 화면에서 찾고 실행하는 페이지입니다.

**https://app-portal.session-rsvp.workers.dev**

## 앱 추가하기
`src/apps.js`의 `APPS`에 항목을 하나 추가합니다. 화면 그림을 넣으려면 640×400 JPG를 `shots/`에 두고 `src/shots.js`에 같은 이름으로 적습니다. 그림이 없으면 이름이 적힌 표지가 보입니다.

포털과 이 저장소는 누구나 볼 수 있습니다. 공개해도 되는 앱만 적어 주세요.

## 배포
```bash
npm install
npm test
npm run deploy
```
