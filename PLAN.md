# CI/CD Lab – Checklist

> Học CI/CD trên **AWS account cá nhân** với khung code giống `fresco2-tesac-fraroms`.
> Thư mục: `/Users/dothuyduong/Documents/JAFIC/cicd-lab/` (ngang hàng repo dự án, `git init` riêng).
> File này được lưu thành `cicd-lab/PLAN.md`; làm lần lượt từng mục, mỗi lần update có thể chia nhỏ thêm.
> Không dùng secret / key / ID nào của dự án thật. Claude chỉ tạo code + chạy kiểm tra local; mọi thao tác AWS do bạn tự làm.

Ký hiệu: `[ ]` chưa làm · `[x]` xong · 👤 bạn làm · 🤖 Claude làm

## Lịch dự kiến – xong trong tháng 11/2026 (mỗi ngày 2–3 tiếng)

| Ngày | Phase | Việc chính |
|---|---|---|
| T4 18/11 | 0 + 1 | 👤 làm Phase 0 · 🤖 dựng khung code song song |
| T5 19/11 | 2 + 3 | Chạy local · tạo secret · viết `deploy.sh` |
| T6 20/11 | 3 | Deploy tay stg, mở SiteUrl chạy được |
| T2 23/11 | 4 | ② CodeBuild + webhook + EventBridge schedule |
| T3 24/11 | 5 | ① Pipeline: Source → Build → Deploy stg |
| T4 25/11 | 5 + 6 | Manual approval → prd · tạo OIDC provider + role |
| T5 26/11 | 6 | ③ GitHub Actions: `ci.yml`, `deploy.yml`, Environment `prd` |
| T6 27/11 | 7 | Cố ý làm hỏng (4 tình huống) |
| T2 30/11 | 8 + 9 | Bảng so sánh, chọn hướng · dọn dẹp AWS |

- **9 buổi**; cuối tuần 21–22/11 và 28–29/11 để **dự phòng** khi bị chậm.
- Bỏ để kịp: EventBridge S3 (Phase 4), thử rollback (Phase 5). Nếu dư thời gian thì làm lại.
- Mỗi buổi dành ~10 phút ghi "hôm nay hiểu gì / còn mù mờ gì" vào `LEARNING.md` → dùng cho Phase 8.

---|---|---|---|
| 0 | Chuẩn bị account, công cụ, repo | 1 ngày | 1 |
| 1 | Khung code (🤖 tạo, 👤 đọc hiểu) | 1 ngày | 2 |
| 2 | Chạy local | 1 ngày | 3 |
| 3 | Deploy tay (CloudFront tạo lần đầu ~15 phút, hay phải sửa lỗi) | 2 ngày | 5 |
| 4 | ② CodeBuild + EventBridge | 2 ngày | 7 |
| 5 | ① CodePipeline + CodeBuild | 2 ngày | 9 |
| 6 | ③ GitHub Actions + OIDC | 2 ngày | 11 |
| 7 | Cố ý làm hỏng | 1 ngày | 12 |
| 8 + 9 | Tổng kết + dọn dẹp | 1 ngày | 13 |

- **Tổng: ~13 ngày học ≈ 3 tuần** (5 ngày/tuần). Tính thêm ~20% dự phòng (lỗi IAM, chờ deploy) → **3–4 tuần**.
- Mốc kiểm tra: hết **tuần 1** xong Phase 3 (deploy tay chạy được) · hết **tuần 2** xong Phase 5 · hết **tuần 3** xong Phase 7.
- Chậm hơn 2 ngày so với mốc → báo Claude để chia nhỏ / bỏ bớt mục tuỳ chọn (vd. EventBridge S3, rollback ở Phase 5).

---

## Phase 0 – Chuẩn bị
- [x] 🤖 Tạo thư mục `cicd-lab/`, `git init`, lưu `PLAN.md` (file này)
- [x] 👤 AWS account cá nhân + bật MFA root
- [x] 👤 Tạo IAM user `cicd-lab-admin` + access key (CLI)
- [x] 👤 Tạo AWS Budget báo động $5
- [x] 👤 Cấu hình AWS CLI profile `cicd-lab` (`aws sts get-caller-identity --profile cicd-lab`)
  - Mỗi terminal làm lab: `export AWS_PROFILE=cicd-lab` (profile `default` = account khác!)
- [x] 👤 Cài / kiểm tra: SAM CLI, Python 3.12, Node 20, Git
- [x] 👤 Tạo repo GitHub cá nhân `cicd-lab` (public để dùng miễn phí Environment reviewer ở Phase 6)

## Phase 1 – Khung code (giống dự án) – dựng từng bước, mỗi bước giải thích rồi chờ "tiếp"
> Bản làm sẵn để tham khảo: nhánh `phase1-ref` (`git diff main phase1-ref`)
- [x] 1.1 🤖 Backend lõi: `lambda_function.py`, `api_route.py`, `api/common/health_check.py`, `conf/`, `error/`, `logger/`
- [x] 1.2 🤖 API `hello` + `native/hello` (script cần quyền chạy – mô phỏng `native/tesac`, mode `100755`)
- [x] 1.3 🤖 Test `backend/tests/` (route, handler, quyền chạy) + lint (black / isort / flake8, `.pre-commit-config.yaml`)
- [x] 1.4 🤖 `template.yaml` (Function + REST Api + S3 + CloudFront OAC, secret từ Secrets Manager) + `samconfig.toml`
- [x] 1.5 🤖 Frontend Vue 3 + Vite: màn gọi `/api/hello`, `VITE_API_BASE_URL=/api/`
- [x] 1.6 🤖 Kiểm tra local (`pytest`, `sam validate --lint`, `npm run build`, grep) → 👤 tự commit

## Phase 2 – Chạy local
- [x] 👤 `pytest backend/tests`
- [x] 👤 `sam build` → `sam local start-api` → gọi `http://127.0.0.1:3000/api/hello`
  - Colima: cần `export DOCKER_HOST="unix://$HOME/.colima/default/docker.sock"` + `colima start --vz-rosetta` (xem LEARNING Ngày 2)
- [x] 👤 `npm run dev` ở `frontend/`

## Phase 3 – Deploy tay (baseline)
- [x] 👤 Tạo secret `cicd-lab/stg`, `cicd-lab/prd` trong Secrets Manager
- [x] 🤖 `scripts/deploy.sh <env>`: sam build/deploy → đọc Outputs → build FE → `s3 sync` → invalidate CloudFront
- [x] 👤 `bash scripts/deploy.sh stg` → mở SiteUrl, kiểm tra `/api/hello`
- [x] 👤 Ghi lại các bước tay / thời gian (để so sánh khi có CI/CD)

## Phase 4 – Hướng ② CodeBuild (+ EventBridge)
- [x] 🤖 `buildspec.yml`: lint → pytest → `test -x native/hello` → sam build/deploy → FE sync → invalidate (biến `ENV`)
- [x] 👤 Tạo GitHub connection (CodeConnections) – `cicd-lab-github`
- [x] 👤 Tạo project CodeBuild `cicd-lab-stg` (image `standard:7.0`, `ENV=stg`) + service role `cicd-lab-codebuild-role`
- [x] 👤 Bật webhook PUSH `main` → push thử → xem log CloudWatch
- [x] 👤 EventBridge Scheduler (schedule) → StartBuild – `cicd-lab-stg-schedule`
  - Input dùng tên field theo API CodeBuild (camelCase): `{"projectName":"cicd-lab-stg"}`; gõ JSON bằng ký tự nửa góc (tắt IME)
- [ ] 👤 (Tuỳ chọn – bỏ nếu thiếu giờ) EventBridge rule S3 Object Created → StartBuild
- [ ] 👤 Tắt webhook + rule trước khi sang Phase 5

## Phase 4.5 – App "QA Board" (chia sprint) – làm trước Phase 5–6
> Mục đích: chỗ để bạn + leader cùng xem / review QA, thay cho export HTML → Slack. Đồng thời là app thật để học AWS / CI/CD.
> Dùng lại stack hiện có (`template.yaml`, `deploy.sh`, CodeBuild) – **chỉ dùng dữ liệu đã che** (`mockup/` gốc nằm trong `.gitignore`, repo public).
> Phương án: Ⓑ Vue SPA + API, nội dung QA là JSON trong git.

### Sprint 1 – Xem được (read-only, không DB, không login) – mục tiêu: share leader **hôm nay**
> Nội dung đã có sẵn: `backend/content/*.json` (đã che: tên Lambda, repo, commit hash, DB khách hàng). Không sửa `template.yaml` / `buildspec.yml` / `deploy.sh`.
> Hiện chưa cần tab Bug: bỏ `BUG83`, `BUG310` khỏi `index.json`; **xoá** `BUG83.json`, `BUG310.json` (nội dung gốc vẫn còn trong `mockup/`).
> Đổi tên nội dung: `index.json` → `tabs.json` · `FN-001.json` → `p1-fn001-qa.json` · `FN-002.json` → `p1-fn002-qa.json` · `AUTH.json` → `p2-api-list.json`
> Bản đơn giản: **1 API** `GET /api/docs` trả về tất cả (tabs + nội dung, ~60 KB) → không cần sửa router / `lambda_function.py`. Chỉ 3 file mới + 2 file sửa:
> - Mới: `backend/api/common/docs.py` · `backend/tests/test_docs.py` · `frontend/src/components/QaTableView.vue`
> - Sửa: `backend/api_route.py` (thêm 1 dòng route) · `frontend/src/App.vue` (viết lại: gọi API, Phase / tab, tab API List bằng `v-html`, CSS)
- [x] 🤖 Làm cả sprint 1 lượt: bỏ tab Bug + đổi tên nội dung + `GET /api/docs` + test + FE 1 màn hình (Phase / tab, bảng QA + bộ lọc, tab API List, cột Review khoá)
- [x] 🤖 Kiểm tra local: black / isort / flake8, pytest, `npm run build`, gọi thử API bằng `sam local`
- [ ] 👤 Chạy local xem màn hình → commit + push `main` (webhook CodeBuild deploy stg) → mở SiteUrl → gửi link cho leader

### Sprint 1.5 – Tiếng Nhật + Export HTML (làm trước Sprint 2)
> Mục đích: leader báo cáo khách hàng bằng tiếng Nhật, không phải nhờ Claude tạo lại tài liệu mỗi lần.
> Cách dịch: Ⓐ Claude dịch trước → lưu `*.ja.json` trong git (theo `glossary.md`), test bắt lệch vi / ja.
> Đã chốt: dịch **cả 3 tab** · ở chế độ 日本語 **ẩn cột Review** (màn hình + export) · nút Export **chỉ hiện ở 日本語** · export **theo từng Phase** (Phase01, Phase02 → 2 file) · file export **có bộ lọc / tìm kiếm**.
> Cách export: lấy chính bản build của app (JS + CSS) nhúng vào 1 file HTML cùng dữ liệu của Phase → mở offline vẫn lọc được. Không thêm thư viện / cấu hình build. Chỉ chạy trên bản build (`npm run build` + `npm run preview`, hoặc stg), không chạy ở `npm run dev`.
- [x] 🤖 Nội dung: `tabs` + 3 tab → `*.vi.json` / `*.ja.json`, `glossary.md`; Status đổi sang mã `OK` / `NG` / `Pending` / `TODO` (nhãn theo ngôn ngữ)
- [x] 🤖 BE: `GET /api/docs?lang=vi|ja` + test (vi / ja khớp NO, Status, Kiểm tra trên)
- [x] 🤖 FE: nút VI / 日本語 (`?lang=ja`), từ điển chữ giao diện `src/i18n.js`, ẩn cột Review khi `ja`, nút Export theo Phase
- [x] 🤖 Kiểm tra local: lint, pytest, build, mở file export offline thử lọc
- [ ] 👤 Xem local → commit + push → leader thử chuyển 日本語 và export

### Refactor FE – tách component (trước Sprint 2, giao diện / hành vi giữ nguyên)
> `services/` gọi backend · `composables/` logic (useDocs, useTabNav, useQaFilters) · `utils/` (format, exportHtml) · `styles/` (tokens, base)
> `components/layout/` (AppToolbar, PhaseNav, TabNav) · `components/qa/` (QaTableView, InfoTable, StatusSummary, QaFilterBar, QaTable) · `components/api/` (ApiListView) · `components/common/` (StatusPill, WhereTag)
- [x] 🤖 Tách code + kiểm tra local (build, chụp màn hình vi / ja / API List, bấm export thật + lọc trên file export)
- [x] 👤 Xem local → commit + push

### Sprint 1.6 – Tab 要件一覧 (mockup 20261207)
> Dữ liệu `p1-requirements.{vi,ja}.json` (46 yêu cầu, type `req`) · `reqIds` ở mỗi dòng QA · account ID ở SYS-01 đã mask
> FE `components/req/` (ReqTableView, ReqFilterBar, ReqTable) + `composables/useReqFilters.js` · `qa/ReqLinks.vue` (nhãn ID → mở tab 要件一覧)
- [x] 🤖 Dữ liệu + dịch ja (glossary) + test (ID hợp lệ, reqIds tồn tại, vi/ja khớp) + FE + kiểm tra local (vi / ja, lọc, bấm nhãn, export)
- [ ] 👤 Xem local → commit + push

### Sprint 2 – Lưu review (DynamoDB)
- [ ] 2.1 🤖 `template.yaml`: bảng `Reviews` (PK `docId`, SK `rowNo`, on-demand) + quyền cho Lambda
- [ ] 2.2 🤖 API `GET /api/docs/{docId}/reviews`, `PUT /api/docs/{docId}/reviews/{rowNo}` (`version` → 409 khi bị ghi đè)
- [ ] 2.3 🤖 FE: bật checkbox + memo, thanh tiến độ review, poll 30s / khi quay lại tab
- [ ] 2.4 👤 Deploy, thử 2 trình duyệt sửa cùng 1 dòng → thấy 409

### Sprint 3 – Đăng nhập + bảo vệ nội dung
- [ ] 3.1 🤖 Cognito User Pool (2 user, admin tạo) + `POST /api/auth/login`, `/api/auth/refresh` (giống dự án thật)
- [ ] 3.2 🤖 Middleware kiểm tra token cho `/api/docs*`; ghi `updatedBy` từ token
- [ ] 3.3 🤖 Chuyển nội dung sang S3 private (`content/`), CI `s3 sync` khi JSON đổi
- [ ] 3.4 🤖 FE: màn login, tự refresh token
- [ ] 3.5 👤 Tạo 2 user, deploy, leader đăng nhập thử

### Sprint 4 (tuỳ chọn) – Hoàn thiện
- [ ] 4.1 🤖 Quy trình cập nhật nội dung: Claude sửa JSON → push → CI deploy (ghi vào README)
- [ ] 4.2 🤖 Validate JSON nội dung trong CI (schema) → JSON sai thì CI đỏ

## Phase 5 – Hướng ① CodePipeline + CodeBuild
- [ ] 🤖 `cicd/pipeline/buildspec-build.yml` (test + `sam package` + `dist` làm artifact), `buildspec-deploy.yml` (deploy theo `ENV`)
- [ ] 👤 Tạo 2 project CodeBuild: `cicd-lab-build`, `cicd-lab-deploy`
- [ ] 👤 Tạo pipeline V2: Source (GitHub) → Build → Deploy stg → Manual approval → Deploy prd
- [ ] 👤 Chạy thử, duyệt prd
- [ ] 👤 (Tuỳ chọn – bỏ nếu thiếu giờ) Thử rollback (chạy lại execution cũ)
- [ ] 👤 Tắt pipeline trước khi sang Phase 6

## Phase 6 – Hướng ③ GitHub Actions + OIDC
- [ ] 👤 Tạo OIDC provider `token.actions.githubusercontent.com` (audience `sts.amazonaws.com`)
- [ ] 👤 Tạo IAM role, trust giới hạn `repo:<user>/cicd-lab:ref:refs/heads/main` và `repo:<user>/cicd-lab:environment:prd`
- [ ] 🤖 `.github/workflows/ci.yml` (PR: lint, test, sam validate, build FE – không cần AWS)
- [ ] 🤖 `.github/workflows/deploy.yml` (main: stg → prd qua Environment `prd`)
- [ ] 👤 Tạo Environment `prd` + required reviewer, lưu role ARN vào repo variables
- [ ] 👤 Mở PR thử → merge → duyệt prd

## Phase 7 – Cố ý làm hỏng
- [ ] 👤 `chmod 644 native/hello` + commit → CI phải đỏ
- [ ] 👤 Viết 1 test fail → không deploy
- [ ] 👤 Gỡ quyền Secrets Manager khỏi role → đọc lỗi `AccessDenied`
- [ ] 👤 Chạy workflow OIDC từ nhánh khác → bị từ chối

## Phase 8 – Tổng kết
- [ ] 👤 Điền bảng so sánh ②/①/③: thời gian dựng, thời gian chạy, chi phí, độ dễ đọc log, cách duyệt prd
- [ ] 👤 Chọn hướng đề xuất cho dự án thật

## Phase 9 – Dọn dẹp
- [ ] 👤 `sam delete` stack stg / prd (và `aws-sam-cli-managed-default` nếu không dùng nữa)
- [ ] 👤 Xoá pipeline, project CodeBuild, EventBridge rule, connection
- [ ] 👤 Xoá OIDC provider, IAM role, secret
- [ ] 👤 Kiểm tra Billing không còn phát sinh

---
### Phụ lục (không thuộc lab): plan A8 đang hoãn
Xoá logic CSV cũ của FISID ở cả `JustFRAROMS/` + `hasTesacFRAROMS/`, mọi năm (`backend/common/s3_util.py`).
