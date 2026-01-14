SPA로 구성된 JS 코딩 게임 - JS Farmer

사용자는 JS 코드를 작성하여 가상의 농장을 관리하고 확장합니다.
Farm은 W X H 크기의 2D 그리드로 구성되며, 각 셀은 식물이나 Bot을 포함할 수 있습니다.
사용자가 작성한 코드는 실행할 수 있으며 이 코드는 농장의 상태를 변경할 수 있습니다.

월드는 20 tps로 업데이트되며, 각 업데이트마다 사용자의 코드가 실행되어 농장의 상태를 변경합니다.
사용자의 게임 진행 상황에 따라 코드 한 줄 실행에 요구되는 시간이 줄어들며,
각 명령어가 소모하는 시간도 줄어듭니다.

World
- Farm
  - Fields
  - Entities
  - Bot
- Inventory
- Upgrades
- Files
  - Code
  - Status

World는 사용자의 코드가 실행되지 않아도 Running 한다.

렌더러와 게임 로직 분리

렌더링은 React로 구현 (three.js / canvas 사용 최소화)

vite + React + TypeScript + TailwindCSS


Entities
- Wheat
  - 성장에 20 tick이 소요되며
  - 수확시 1 Wheat 아이템을 생성
- Bush
  - 성장에 60 tick이 소요되며
  - 수확시 1 Wood 아이템을 생성

Upgrades
- Speed Upgrade
  - 코드 실행 속도를 증가시킴
  - lv0: 10 tick/line
  - lv1: 9 tick/line
  - lv2: 8 tick/line
  - lv3: 7 tick/line
  - lv4: 6 tick/line
  - lv5: 5 tick/line
- While Upgrade
  - while 루프 사용 가능
- Bush Upgrade
  - Bush 심기 가능
- Farm Size Upgrade
  - Farm 크기 증가
  - lv0: 1 x 1
  - lv1: 3 x 1
  - lv2: 3 x 3
  - lv3: 5 x 5

함수 목록
- harvest(): 현재 Bot이 위치한 셀의 식물을 수확하여 인벤토리에 추가
- plant(type: string): 현재 Bot이 위치한 셀에 type에 해당하는 식물을 심음.
  - 단 아무것도 심어져 있지 않은 셀은 Wheat가 자동으로 심어짐
- canHarvest(): 현재 Bot이 위치한 셀의 식물을 수확할 수 있는지 여부 반환
- move(direction: string): Bot을 direction 방향으로 이동시킴.
  - direction은 "up", "down", "left", "right" 중 하나
