# Bảng thuật ngữ vi → ja (用語集)

Dùng khi dịch `*.vi.json` → `*.ja.json`. Bản tiếng Nhật là tài liệu **báo cáo khách hàng** → văn phong lịch sự, ngắn gọn.
Sửa bản tiếng Việt xong thì nhờ Claude: "dịch lại `<file>.vi.json` sang `<file>.ja.json` theo `glossary.md`".

## Quy tắc chung

| Quy tắc | Ví dụ |
| --- | --- |
| Ô trong bảng: câu ngắn, kết thúc bằng danh từ (体言止め) hoặc thể thường | `Ghi log` → `ログ出力` |
| Câu giải thích dài (chú thích, lưu ý): です・ます調 | |
| **Giữ nguyên**: tên code / hàm / file / biến (trong `` `...` ``), tên tài liệu tiếng Nhật (別紙…, 設計書…), FISID, 基本ID, số mục (§10, Q7), số NO, mã Status, giá trị "Kiểm tra trên" (`where`) | `` `_input_file_records` `` giữ nguyên |
| Khách hàng: thêm 様 | `JAFIC` → `JAFIC様` |
| Giữ nguyên định dạng: `` `code` ``, `**bold**`, thẻ HTML | |

## Thuật ngữ

| Tiếng Việt | 日本語 |
| --- | --- |
| Bảng QA kiểm chứng | QA検証表 |
| Chức năng | 機能 |
| Đối tượng test | テスト対象 |
| Môi trường | 環境 |
| Test data | テストデータ |
| Dữ liệu đối chiếu | 照合データ |
| Tài liệu tham chiếu | 参照資料 |
| Người test | テスト担当者 |
| Ngày test / cập nhật | テスト日 / 更新日 |
| NO | No. |
| Loại kiểm tra | 確認区分 |
| Kiểm tra (cột) | 確認項目 |
| Mong muốn | 期待結果 |
| Kiểm tra trên | 確認対象 |
| Thực tế | 確認結果 |
| Nguồn tham khảo | 参照元 |
| Memo | 備考 |
| Status OK / NG | OK / NG |
| Status Pending | 保留 |
| Status Chưa kiểm tra | 未確認 |
| chờ JAFIC chốt | JAFIC様のご確認待ち |
| Lambda & vận hành | Lambda・運用 |
| Định dạng file | ファイル形式 |
| Nội dung Input/TESAC | Input/TESACの内容 |
| Nội dung CSV | CSVの内容 |
| Lưu trữ S3 & mail | S3保存・メール送信 |
| Lưu trữ S3 & chạy lại | S3保存・再実行 |
| Đúng theo code | コード通り |
| ghi log | ログ出力 |
| chạy lại | 再実行 |
| spec | 仕様書 |
| Danh sách API | API一覧 |
| File nào làm gì | ファイルと役割 |
| Màn hình gọi | 呼び出し画面 |
| Ý nghĩa | 概要 |
| Lưu ý | 注意事項 |
| Danh sách yêu cầu | 要件一覧 |
| Yêu cầu | 要件 |
| Nhóm | 分類 |
| Hiện trạng | 現状 |
| Việc còn lại / cần chốt | 残作業 / 確認事項 |
| Trạng thái Đáp ứng | 対応済 |
| Trạng thái Chưa đáp ứng | 未対応 |
| Trạng thái Chờ chốt | 確認待ち |
| Trạng thái Chưa xác nhận | 未確認 |
| Chung (cột FN) | 共通 |
| Test bổ sung | 追加テスト |
| Nghiệp vụ & chức năng | 業務・機能 |
| Giao tiếp, dữ liệu & cấu hình | インターフェース・データ・設定 |
| Phi chức năng & hạ tầng | 非機能・インフラ |
