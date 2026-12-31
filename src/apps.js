// 포털에 보이는 앱 목록. 누구나 볼 수 있으니 공개해도 되는 앱만 적는다.
// 한 항목을 추가하면 카드가 하나 생긴다.
//   id     영문 이름. shots.js에 같은 이름의 그림이 있으면 카드에 보인다.
//   group  아래 GROUPS 중 하나
//   needs  쓰기 전에 필요한 것 (없으면 생략)
//   note   필요한 것 대신 보여 줄 안내 (없으면 생략)
//   action 버튼 글자 (생략하면 '실행')
//   more   함께 보여 줄 다른 주소 [[글자, 주소], ...]
const cf = (name) => `https://${name}.session-rsvp.workers.dev/`;
const pages = (name) => `https://haewoonchoifamily.github.io/${name}/`;
const claude = (id) => `https://claude.ai/artifact/${id}`;
const repo = (name) => `https://github.com/haewoonchoifamily/${name}`;

/** 관리 화면에서 웹주소로 추가한 앱이 처음 들어가는 묶음 */
export const NEW_GROUP = '새로 추가한 앱';
export const GROUPS = ['설계·공학', '학교·행사', '교육·도구', '게임·취미', '설치해서 쓰는 앱'];

export const APPS = [
  { id: 'chat-3d-modeler', name: '대화형 3D 모델러', group: '설계·공학', desc: '말이나 도면으로 3차원 모델을 만들고 STL, GLB, 2D 도면으로 저장합니다.', note: '주인만 사용 가능', url: claude('BeeR8i5t4MceqeZfzYA7o8'), more: [['코드', repo('3d_modeling')]] },
  { id: 'malro-cad', name: '말로 CAD', group: '설계·공학', desc: '설명한 대로 치수가 들어간 2D 도면을 그립니다. DXF, DWG, PDF도 엽니다.', needs: 'Anthropic API 키', url: cf('malro-cad'), more: [['claude.ai 버전', claude('UbU1vtxRtp12hd7FMq8kV5')]] },
  { id: 'hydraulics', name: '유공압 가상 실습실', group: '설계·공학', desc: '유압, 공압, 전기 회로를 조립하고 돌려 봅니다. 한국어, 영어, 우즈베크어를 지원합니다.', url: pages('hydraulics'), more: [['코드', repo('hydraulics')]] },

  { id: 'advisor-meeting', name: '양방향 면담신청', group: '학교·행사', desc: '학생이 빈 시간을 골라 면담을 신청하고 교수가 승인합니다.', needs: '로그인', url: cf('advisor-meeting'), more: [['코드', repo('meeting_schedule')]] },
  { id: 'dgpm-winter-seminar', name: '동계세미나 안내', group: '학교·행사', desc: '2027 대경교수선교회 동계세미나 안내와 참가 신청입니다.', url: cf('dgpm-winter-seminar') },
  { id: 'session-rsvp', name: '비공개 세션 방청 신청', group: '학교·행사', desc: '추계 학술발표대회의 비공개 세션 방청을 신청받습니다.', url: cf('session-rsvp') },
  { id: 'iwjc2027-speakers', name: 'IWJC 2027 연사 추천', group: '학교·행사', desc: 'IWJC-Korea 2027 기조연사와 초청연사를 추천받습니다.', needs: '접속 코드', url: cf('iwjc2027-speakers') },
  { id: 'booth-raffle', name: '전시부스 스탬프 투어', group: '학교·행사', desc: '부스의 QR 코드를 모두 찍으면 행운권 추첨에 응모됩니다.', url: cf('booth-raffle') },
  { id: 'kstar-interview', name: '학생처 전자 면접시스템', group: '학교·행사', desc: '여러 심사위원이 함께 면접을 채점합니다.', needs: '접속 코드', url: cf('kstar-interview') },
  { id: 'sports-tournament', name: '스포츠 토너먼트', group: '학교·행사', desc: '대진표를 보고 심판이 점수를 입력합니다.', needs: '접속 코드', url: cf('sports-tournament') },

  { id: 'ai-wrongnote', name: 'AI 오답노트', group: '교육·도구', desc: '틀린 문제 사진을 올리면 AI가 읽고 오답노트와 복습 퀴즈를 만듭니다.', needs: 'Claude 또는 Gemini API 키', url: cf('ai-wrongnote') },
  { id: 'qr-generator', name: 'QR 코드 생성기', group: '교육·도구', desc: '주소를 QR 코드로 바꾸고 퀴즈 타이머와 함께 띄웁니다.', url: cf('qr-generator') },
  { id: 'batch-print', name: '연속 인쇄', group: '교육·도구', desc: '여러 문서의 순서와 매수를 정해 한 번에 인쇄합니다. 문제와 정답을 나눠 줍니다.', url: cf('batch-print') },
  { id: 'people-counter', name: '실시간 인원 카운터', group: '교육·도구', desc: '카메라나 사진에 있는 사람 수를 셉니다.', needs: '카메라', url: cf('people-counter') },

  { id: 'game-driving', name: '스트리트뷰 드라이빙', group: '게임·취미', desc: '구글 스트리트뷰의 실제 도로 사진 위를 운전합니다.', needs: 'Google Maps API 키', url: pages('game-driving'), more: [['코드', repo('game-driving')]] },
  { id: 'game-airplane', name: '3D 비행 시뮬레이터', group: '게임·취미', desc: '구글 3D 지도 위를 비행합니다. 키가 없으면 위성사진 위를 납니다.', needs: 'Google Maps API 키 (선택)', url: pages('game-airplane'), more: [['코드', repo('game-airplane')]] },
  { id: 'chicken', name: '꼬끼오 레벨 0', group: '게임·취미', desc: '백룸에 나타난 거대한 닭이 나오는 게임입니다.', url: claude('3JXWKbBZpQY79zwq4WrTB3') },
  { id: 'sonic-chat', name: 'Sonic Chat', group: '게임·취미', desc: '소닉과 친구들 캐릭터와 대화합니다.', url: cf('sonic-chat') },
  { id: 'lane-assist', name: 'Lane Assist', group: '게임·취미', desc: '차선 이탈, 보행자, 신호등을 알아보고 알려 줍니다. 영상은 기기 밖으로 나가지 않습니다.', needs: '카메라', url: cf('lane-assist') },
  { id: 'gps-tracker', name: 'USB GPS 지도', group: '게임·취미', desc: 'USB GPS 수신기의 위치와 이동 경로를 지도에 표시합니다.', needs: 'USB GPS 수신기', url: cf('gps-tracker'), more: [['코드', repo('GPS-tracker')]] },

  { id: 'googletv-remote', name: 'Google TV 리모컨', group: '설치해서 쓰는 앱', desc: '같은 Wi-Fi에 있는 Google TV를 휴대폰으로 조작합니다.', needs: '안드로이드 휴대폰', action: 'APK 내려받기', url: 'https://github.com/haewoonchoifamily/googletv-remote/releases/latest/download/GoogleTVRemote.apk', more: [['설명', repo('googletv-remote')]] },
  { id: 'realtime-translate', name: 'PPT 실시간 자막', group: '설치해서 쓰는 앱', desc: '발표하는 말을 PPT 위에 실시간 자막과 번역으로 띄웁니다.', needs: 'Windows PC', action: '실행파일 내려받기', url: 'https://github.com/haewoonchoifamily/realtime-translate/releases/latest/download/PptSubtitleSetup.exe', more: [['코드', repo('realtime-translate')]] },
  { id: 'grader', name: '시험 자동 채점기', group: '설치해서 쓰는 앱', desc: '정답지와 답안지를 읽어 자동으로 채점합니다.', needs: 'Python, Anthropic API 키', action: '설명 열기', url: repo('grader') },
  { id: 'matlab-hivac', name: '진공 브레이징 열변형 예측', group: '설치해서 쓰는 앱', desc: '도면이나 STEP 파일에서 형상을 읽어 온도에 따른 변형을 예측합니다.', needs: 'MATLAB', action: '설명 열기', url: repo('Matlab-HIVAC') },
  { id: 'autonomouscar', name: 'AutoCar III 자율주행', group: '설치해서 쓰는 앱', desc: '카메라와 센서로 트랙을 스스로 달리게 하는 코드입니다.', needs: 'AutoCar III', action: '설명 열기', url: repo('autonomouscar') },
];
