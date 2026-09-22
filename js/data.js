/**
 * [계절의 변화] 초등학교 6학년 과학 교과서 및 실험관찰 표준 데이터
 * 출처: 한국천문연구원(KASI), 기상청(KMA), 교육부/검인정 초등 과학 6-2 교과서
 */

const SEASONS_DATA = {
  // 1. 하루 동안 태양 고도, 그림자 길이, 기온 (교과서 18~19쪽, 실험관찰 8~11쪽)
  // 측정일: 2023년 9월 23일 (서울특별시 기준, 10cm 막대 기준)
  dailyData: [
    { time: '09:30', hour: 9.5,  altitude: 36.0, shadowLen: 13.8, temp: 21.5, azimuth: 132.5, desc: '오전 일찍 태양이 남동쪽에서 떠오르며 고도가 높아집니다.' },
    { time: '10:30', hour: 10.5, altitude: 45.0, shadowLen: 10.0, temp: 24.5, azimuth: 147.2, desc: '태양 고도가 높아지면서 그림자는 점점 짧아집니다.' },
    { time: '11:30', hour: 11.5, altitude: 51.0, shadowLen: 8.1,  temp: 26.2, azimuth: 165.1, desc: '정오 무렵이 가까워지며 태양이 남쪽에 가까워집니다.' },
    { time: '12:30', hour: 12.5, altitude: 53.0, shadowLen: 7.5,  temp: 27.4, azimuth: 184.8, desc: '★ 태양이 정남쪽에 위치(남중)! 하루 중 태양 고도가 가장 높고, 그림자 길이가 가장 짧습니다.' },
    { time: '13:30', hour: 13.5, altitude: 49.0, shadowLen: 8.7,  temp: 28.1, azimuth: 204.3, desc: '태양 고도는 낮아지기 시작하지만, 지표면이 계속 가열되어 기온은 계속 오릅니다.' },
    { time: '14:30', hour: 14.5, altitude: 42.0, shadowLen: 11.1, temp: 28.3, azimuth: 221.7, desc: '★ 기온이 하루 중 가장 높습니다! (태양 고도 최고 시각인 12시 30분과 약 2시간 시차 발생)' },
    { time: '15:30', hour: 15.5, altitude: 31.0, shadowLen: 16.6, temp: 27.8, azimuth: 236.4, desc: '태양이 남서쪽으로 기울며 고도는 낮아지고 그림자는 다시 길어집니다.' }
  ],

  // 2. 계절별 태양의 남중 고도 및 낮의 길이 (교과서 20~21쪽, 실험관찰 12~13쪽)
  // 매월 21일 한국천문연구원 2023년 서울특별시 기준
  seasonalData: [
    { month: 3,  season: '봄',   name: '3월 21일 (춘분 무렵)', altitude: 52.3, daylightH: 12, daylightM: 9,  sunrise: '06:35', sunset: '18:44', shadowLen: 7.7,  note: '낮과 밤의 길이가 거의 같음' },
    { month: 4,  season: '봄',   name: '4월 21일',             altitude: 64.1, daylightH: 13, daylightM: 26, sunrise: '05:51', sunset: '19:17', shadowLen: 4.9,  note: '남중 고도가 높아지며 낮이 길어짐' },
    { month: 5,  season: '봄',   name: '5월 21일',             altitude: 72.5, daylightH: 14, daylightM: 24, sunrise: '05:19', sunset: '19:43', shadowLen: 3.2,  note: '초여름 날씨, 낮의 길이가 14시간 넘음' },
    { month: 6,  season: '여름', name: '6월 21일 (하지 무렵)', altitude: 75.9, daylightH: 14, daylightM: 46, sunrise: '05:11', sunset: '19:57', shadowLen: 2.5,  note: '★ 1년 중 남중 고도가 가장 높고, 낮의 길이가 가장 김!' },
    { month: 7,  season: '여름', name: '7월 21일',             altitude: 72.8, daylightH: 14, daylightM: 29, sunrise: '05:27', sunset: '19:56', shadowLen: 3.1,  note: '더운 한여름, 높은 남중 고도 유지' },
    { month: 8,  season: '여름', name: '8월 21일',             altitude: 64.6, daylightH: 13, daylightM: 34, sunrise: '05:53', sunset: '19:27', shadowLen: 4.7,  note: '남중 고도가 점차 낮아지기 시작함' },
    { month: 9,  season: '가을', name: '9월 21일 (추분 무렵)', altitude: 53.0, daylightH: 12, daylightM: 15, sunrise: '06:19', sunset: '18:34', shadowLen: 7.5,  note: '낮과 밤의 길이가 다시 거의 같아짐' },
    { month: 10, season: '가을', name: '10월 21일',            altitude: 41.6, daylightH: 11, daylightM: 2,  sunrise: '06:46', sunset: '17:48', shadowLen: 11.3, note: '남중 고도가 낮아지고 쌀쌀해짐' },
    { month: 11, season: '가을', name: '11월 21일',            altitude: 32.2, daylightH: 10, daylightM: 1,  sunrise: '07:18', sunset: '17:19', shadowLen: 15.9, note: '낮이 10시간으로 짧아짐' },
    { month: 12, season: '겨울', name: '12월 21일 (동지 무렵)', altitude: 29.0, daylightH: 9,  daylightM: 34, sunrise: '07:44', sunset: '17:18', shadowLen: 18.0, note: '★ 1년 중 남중 고도가 가장 낮고, 낮의 길이가 가장 짧음!' },
    { month: 1,  season: '겨울', name: '다음 해 1월 21일',     altitude: 32.5, daylightH: 9,  daylightM: 57, sunrise: '07:43', sunset: '17:40', shadowLen: 15.7, note: '매우 춥고 낮이 짧은 겨울' },
    { month: 2,  season: '겨울', name: '다음 해 2월 21일',     altitude: 41.8, daylightH: 10, daylightM: 59, sunrise: '07:13', sunset: '18:12', shadowLen: 11.2, note: '남중 고도가 서서히 높아짐' }
  ],

  // 3. 손전등 각도 모형 실험 데이터 (교과서 22~23쪽, 실험관찰 14~15쪽)
  energyModelData: [
    { angle: 25, shadowLen: 21.4, lux: 520,  gridCells: 38, tempGain: 1.8, state: '고도 매우 낮음 (겨울 모형)' },
    { angle: 40, shadowLen: 11.9, lux: 890,  gridCells: 24, tempGain: 3.2, state: '고도 낮음' },
    { angle: 55, shadowLen: 7.0,  lux: 1310, gridCells: 16, tempGain: 4.7, state: '고도 보통 (봄/가을 모형)' },
    { angle: 75, shadowLen: 2.7,  lux: 1780, gridCells: 12, tempGain: 6.5, state: '고도 높음 (여름 모형)' },
    { angle: 90, shadowLen: 0.0,  lux: 1950, gridCells: 10, tempGain: 7.2, state: '고도 수직' }
  ],

  // 4. 지구 자전축 기울기와 공전 실험 (교과서 24~27쪽, 실험관찰 16~17쪽)
  revolutionPositions: {
    // 자전축 23.5도 기울어진 경우 (실제 지구)
    tilted: [
      { id: 'ga', name: '가 위치', season: '봄 (춘분)',   direction: '북쪽 (봄)', tiltTowardsSun: '중립 (공전 접선 방향)', altitude: 52.5, shadowLen: 7.8, temp: '따뜻함 (보통)', energy: '보통', daylightH: '12시간 10분' },
      { id: 'na', name: '나 위치', season: '여름 (하지)', direction: '서쪽 (여름 하지)', tiltTowardsSun: '태양 쪽으로 기울어짐 (북반구 직사)', altitude: 76.0, shadowLen: 2.5, temp: '더움 (높음)', energy: '많음', daylightH: '14시간 46분 (가장 긺)' },
      { id: 'da', name: '다 위치', season: '가을 (추분)', direction: '남쪽 (가을)', tiltTowardsSun: '중립 (공전 접선 방향)', altitude: 52.5, shadowLen: 7.8, temp: '선선함 (보통)', energy: '보통', daylightH: '12시간 15분' },
      { id: 'ra', name: '라 위치', season: '겨울 (동지)', direction: '동쪽 (겨울 동지)', tiltTowardsSun: '태양 반대쪽으로 기울어짐 (북반구 비스듬)', altitude: 29.0, shadowLen: 18.0, temp: '추움 (낮음)', energy: '적음', daylightH: '9시간 34분 (가장 짧음)' }
    ],
    // 자전축이 수직(0도)인 경우 (가상 비교)
    vertical: [
      { id: 'ga', name: '가 위치', season: '변화 없음', direction: '북쪽', tiltTowardsSun: '수직 (0°)', altitude: 52.5, shadowLen: 7.8, temp: '항상 일정', energy: '항상 일정', daylightH: '12시간 (항상 일정)' },
      { id: 'na', name: '나 위치', season: '변화 없음', direction: '서쪽', tiltTowardsSun: '수직 (0°)', altitude: 52.5, shadowLen: 7.8, temp: '항상 일정', energy: '항상 일정', daylightH: '12시간 (항상 일정)' },
      { id: 'da', name: '다 위치', season: '변화 없음', direction: '남쪽', tiltTowardsSun: '수직 (0°)', altitude: 52.5, shadowLen: 7.8, temp: '항상 일정', energy: '항상 일정', daylightH: '12시간 (항상 일정)' },
      { id: 'ra', name: '라 위치', season: '변화 없음', direction: '동쪽', tiltTowardsSun: '수직 (0°)', altitude: 52.5, shadowLen: 7.8, temp: '항상 일정', energy: '항상 일정', daylightH: '12시간 (항상 일정)' }
    ]
  },

  // 5. 실험관찰 단원 정리 퀴즈 및 문항 (실험관찰 6~21쪽)
  quizQuestions: [
    {
      id: 'q1',
      page: '과학 19쪽 / 실험관찰 10쪽',
      title: '하루 동안 태양 고도, 그림자 길이, 기온의 관계',
      text: '하루 동안 태양 고도가 높아질수록 그림자 길이는 [ ㉠ ]해지고, 기온은 [ ㉡ ]집니다.',
      blanks: [
        { key: 'blank1', answer: '짧아', options: ['길어', '짧아'] },
        { key: 'blank2', answer: '높아', options: ['높아', '낮아'] }
      ],
      explanation: '태양이 높이 뜰수록 그림자는 바닥에 수직에 가까워져 짧아지고, 지표면이 햇빛을 강하게 받아 기온이 높아집니다.'
    },
    {
      id: 'q2',
      page: '과학 19쪽',
      title: '하루 중 태양 고도와 기온이 가장 높은 시각의 차이',
      text: '태양 고도가 가장 높은 시각은 오후 [ ㉠ ] 무렵이고, 기온이 가장 높은 시각은 오후 [ ㉡ ] 무렵입니다.',
      blanks: [
        { key: 'blank1', answer: '12시 30분', options: ['12시 30분', '2시 30분', '4시 30분'] },
        { key: 'blank2', answer: '2시 30분', options: ['12시 30분', '2시 30분', '4시 30분'] }
      ],
      explanation: '태양이 남중하여 지표면을 데우는 데 시간이 걸리고, 데워진 지표면이 공기를 데우는 데 약 2시간의 시차가 생기기 때문입니다.'
    },
    {
      id: 'q3',
      page: '과학 21쪽 / 실험관찰 13쪽',
      title: '계절에 따른 태양의 남중 고도와 낮의 길이',
      text: '여름에서 겨울로 갈수록 태양의 남중 고도는 [ ㉠ ]지고, 낮의 길이는 [ ㉡ ]집니다.',
      blanks: [
        { key: 'blank1', answer: '낮아', options: ['높아', '낮아'] },
        { key: 'blank2', answer: '짧아', options: ['길어', '짧아'] }
      ],
      explanation: '여름에는 태양이 높이 떠서 하늘에 머무는 시간이 길고, 겨울에는 낮게 떠서 하늘에 머무는 시간이 짧습니다.'
    },
    {
      id: 'q4',
      page: '과학 23쪽 / 실험관찰 15쪽',
      title: '태양 고도와 태양 에너지양의 관계',
      text: '여름에는 태양의 남중 고도가 [ ㉠ ] 일정한 면적의 지표면이 받는 태양 에너지양이 [ ㉡ ].',
      blanks: [
        { key: 'blank1', answer: '높아', options: ['높아', '낮아'] },
        { key: 'blank2', answer: '많습니다', options: ['많습니다', '적습니다'] }
      ],
      explanation: '손전등 각도가 클 때 좁은 면적에 빛이 집중되어 밝기가 밝고 에너지가 많아지듯이, 태양 고도가 높을 때 단위 면적당 에너지가 많아집니다.'
    },
    {
      id: 'q5',
      page: '과학 27쪽 / 실험관찰 17쪽',
      title: '계절의 변화가 생기는 까닭',
      text: '계절의 변화가 생기는 까닭은 지구의 자전축이 [ ㉠ ] 채 태양 주위를 [ ㉡ ]하기 때문입니다.',
      blanks: [
        { key: 'blank1', answer: '기울어진', options: ['수직인', '기울어진'] },
        { key: 'blank2', answer: '공전', options: ['자전', '공전'] }
      ],
      explanation: '지구의 자전축이 23.5° 기울어진 채 공전하기 때문에 지구 위치에 따라 태양의 남중 고도와 낮의 길이가 달라져 계절이 변화합니다.'
    }
  ]
};
