# 동아리방 현황 미리보기

`dev` 브랜치에서 실행한다.

```sh
VITE_OPEN=false yarn workspace @dialga/poolc.org start --host 127.0.0.1
```

<http://localhost:3000/dev/room-occupancy.html>에서 메인 배너 아래의 실제
`RoomOccupancy` 컴포넌트를 확인할 수 있다. 백엔드 없이 실행된다.

- 정상 수집, 0대, 확인 불가, 오래된 데이터 상태를 선택할 수 있다.
- 기기 수와 관측 시각은 명시적인 샘플이다. 실제 수집값이 아니다.
- 전용 QueryClient가 API 요청을 비활성화하며 운영 API·인증을 사용하지 않는다.
- 이 HTML은 기본 Vite 운영 빌드의 진입점에 포함되지 않는다.
- 개발 서버 배포나 Argo CD 소스 변경은 수행하지 않는다.
