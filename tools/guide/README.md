# 강의 영상 만들기

게임을 실제로 돌려 녹화하고, 나레이션·효과음·배경음을 섞어 `videos/guide.mp4`를 만든다.

| 파일 | 하는 일 |
|---|---|
| `scenes.js` | 대본 + 시연. 장(c0~c11)마다 장면 목록 |
| `page.js` | 고정 확대 화면, 커맨드 띠, 키 표시, 자막, 검객 소개 카드 |
| `voice.py` | 나레이션 합성 (Supertonic 3, 인터넷 없이 실행) |
| `rec.js` | 녹화기 (Playwright) |
| `mix.py` | 소리 섞기(배경음은 직접 합성) + 이어 붙이기 |

## 준비
- Python: `pip install sherpa-onnx numpy soundfile`, 그리고 ffmpeg
- 모델: k2-fsa/sherpa-onnx 릴리스의 `sherpa-onnx-supertonic-3-tts-int8-2026-05-11`(목소리), `sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17`(발음 검사, 없어도 됨). 저장소에는 넣지 않는다

## 순서
```
export NODE_PATH=$(npm root -g) GUIDE_TMP=/작업/폴더
node rec.js lines                        # 대본에서 문장 뽑기
python3 voice.py <목소리 모델> <인식 모델>   # 문장마다 세 벌 만들어 가장 또렷한 것을 고름
node rec.js check                        # 막힌 장면, 화면 밖으로 나간 검객, 전체 길이
node rec.js sheet c7 2.5                 # 눈으로 확인할 그림
node rec.js rec c0,c1,c2                 # 본 녹화 (장을 나눠 여러 개 동시에 돌리면 빠름)
python3 mix.py 24                        # guide.mp4 + chapters.json (숫자는 화질 CRF)
```
끝나면 `guide.mp4`를 `videos/`로 옮기고, 포스터를 뽑고, `chapters.json`의 시각을 index.html의 `CHAP`에 넣는다.

GitHub는 파일 하나가 100MB를 넘으면 받지 않는다.
