# 문서 작성 규칙

- 사용자와 논의하는 문서는 `docs/discussion/` 아래에 작성한다.
- 모든 기획 문서는 `docs/design/` 아래에 Markdown(`.md`) 파일로 작성한다.
- 화면 구성, 탐색 흐름 또는 UI 문구를 변경할 때는 관련 기획 문서와 화면 목업을 같은 작업에서 함께 업데이트한다.
- 기획·구상 단계에서 사용자와 논의한 내용을 문서나 시각 자료에 반영하면, 검토한 뒤 해당 작업의 변경분을 자동으로 커밋하고 현재 브랜치의 원격 추적 브랜치에 푸시한다.

# 앱 작업 에이전트 실행 순서

- 앱 변경과 공동 검토에서는 항상 기획(`planning`) → 기획 검토 → 아트(`design`) → 개발(`development`) → QA(`qa`) 순서로 진행한다. 앞 단계의 결과를 다음 단계에 전달한 뒤 다음 에이전트를 시작한다. 역할은 `.codex/agents/`에서 불러온다. 실행 환경이 커스텀 역할 선택을 제공하지 않으면 각 TOML의 `developer_instructions`를 해당 에이전트의 작업 지시로 전달한다.
- 기획 초안이 나오면 아트를 시작하기 전에 메인 에이전트와 기획 에이전트가 논의한다. 사용자 문제를 해결하는지, 범위와 우선순위가 적절한지, 가능한 대안과 주요 위험을 고려했는지, 기대 동작을 검증할 수 있는지 확인한다. 합의한 근거와 남은 쟁점을 기록한다. 보완이 필요하면 기획을 수정하고 다시 검토한다. 기획에 합의한 뒤 아트에 전달한다.
- 기획은 사용자 가치, 범위와 우선순위를 정한다. 아트는 기획 결과에 맞춰 화면과 사용 흐름을 검토한다. 개발은 두 단계의 결과를 바탕으로 구현하거나 대상 빌드와 변경 가능성을 확인한다. QA는 대상 빌드에서 기대 동작과 결함을 독립적으로 검증한다.
- 메인 에이전트는 네 역할에 같은 목표와 최신 작업 대상을 공유한다. 결함 수정 작업도 같은 순서를 따르며 개발과 QA는 재현 절차, 기대 동작, 수정 대상과 검증 결과를 직접 공유한다. 메인 에이전트는 최종 빌드와 검증 결과를 확인하고 남은 이견과 미확인 사항을 작업 기록에 남긴다.

# 작업 기록

- 이 저장소에서 수행한 작업은 마칠 때마다 한국 시간 기준 `docs/work-log/YYYY-MM-DD.md`에 기록한다. 같은 날 여러 작업은 날짜 파일에 이어서 적는다.
- 요청과 주요 변경 사항, 검증 결과, 미완료 사항을 짧게 기록한다. 관련 문서나 이미 만들어진 커밋이 있으면 함께 남긴다.
- 작업을 커밋할 때 해당 작업 기록도 같은 변경분에 포함한다.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
