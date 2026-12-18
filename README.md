# Chelsea Highlight Bot

Scorebat 무료 API에서 첼시 FC의 최신 경기 하이라이트를 찾아 디스코드에 보여주는 봇입니다.

## 기능

- `/chelsea` 슬래시 커맨드로 최신 첼시 경기 하이라이트 조회
- 경기 제목, 대회, 날짜, 썸네일이 들어간 임베드 메시지
- 하이라이트 영상으로 바로 이동하는 링크 버튼
- 하이라이트가 없거나 API 오류가 나면 안내 메시지 표시

## 기술 스택

- Node.js 18+ (ES Modules)
- [discord.js](https://discord.js.org) v14
- axios, dotenv

## 실행 방법

1. 디스코드 개발자 포털에서 애플리케이션과 봇을 만들고 서버에 초대합니다. (`bot`, `applications.commands` 스코프)
2. `.env.example`을 복사해 `.env`를 만들고 값을 채웁니다.

   | 변수 | 설명 |
   | --- | --- |
   | `DISCORD_TOKEN` | 봇 토큰 |
   | `CLIENT_ID` | 애플리케이션 ID |
   | `GUILD_ID` | 커맨드를 등록할 서버 ID |

3. 설치 후 실행합니다.

   ```bash
   npm install
   npm start
   ```

봇은 시작할 때 `GUILD_ID` 서버에 `/chelsea` 커맨드를 등록합니다. 필요한 게이트웨이 인텐트는 `Guilds` 하나뿐이라 특권 인텐트 설정이 필요 없습니다.

## 구조

```
index.js        봇 진입점 (커맨드 등록, 하이라이트 조회, 임베드 생성)
.env.example    환경 변수 예시
```
