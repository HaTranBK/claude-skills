---
name: youtube-short-video
description: Làm video YouTube Shorts tiếng Việt (hoạt hình giấy cắt 3D, giọng OmniVoice, phụ đề, thumbnail dọc) từ một đề tài, rồi tự đăng lên kênh cá nhân. Dùng khi user nói "làm video về X", "dựng short", "video lịch sử / giải thích X", "upload / đăng video lên youtube".
argument-hint: "[đề tài] [upload]"
---

# YouTube Short: đề tài → video → đăng

Chạy từ đầu đến cuối, tự quyết các lựa chọn thường (bố cục, câu chữ, tiêu đề, thumbnail) và báo cuối cùng.

## Có đăng hay không
- User bảo upload/đăng → làm hết và đăng **Public**, không hỏi lại từng bước.
- User chỉ bảo làm video → giữ file, **không đăng**.
- Dừng và hỏi khi: không rõ đăng file nào; YouTube báo bản quyền/chính sách; nội dung nhắm tới trẻ em
  (mặc định khai "không dành cho trẻ em"); kênh bật kiếm tiền hoặc video quảng cáo (giọng OmniVoice là CC BY-NC).
- Prompt "Allow remote debugging?" của Chrome là user bấm, không bấm hộ.

## Các bước
Không được giao đề tài cụ thể thì chọn kiến thức đời thường: thứ gặp hằng ngày mà ít ai để ý.
Workspace mặc định `~/Videos/kho-video`. `<skill>` là thư mục chứa file này.

1. `bash <skill>/scripts/init.sh <workspace>`; các lệnh sau chạy trong workspace.
2. **Nguồn trước, kịch bản sau.** Mỗi số liệu/tên/nhân quả có một dòng trong `stories/<slug>/sources.md`
   (`claim | URL | nguồn nói gì`), đọc trang thật. Không kiểm được thì bỏ câu đó.
3. `stories/<slug>/guide.json` + `lexicon.json` (mẫu: `template/example/`). Câu mở đầu là hook, câu cuối
   vòng lại hook. Mặc định dài **2–3 phút**, tức 32–42 câu (một câu đọc khoảng 4 giây; 28 câu chỉ được 1 phút 50).
   Chỉ làm ngắn hơn khi user yêu cầu. Dưới 3 phút để vào Shorts. Đề tài lịch sử thì kể tới tận ngày nay, kèm ứng dụng.
   Tên riêng, từ viết tắt, "tia X" phải có trong lexicon theo cách đọc tiếng Việt. Câu quá ngắn dễ bị nuốt chữ.
4. `python3 <skill>/scripts/prep.py <slug>` tạo script và thời lượng tạm.
5. Viết `src/videos/<slug>/index.tsx` (+ `cards.ts` vẽ đạo cụ) dùng `src/kit.tsx`, `src/art.ts`; mỗi id câu một cảnh.
   Mẫu: `template/example/index.tsx`, giữ lại chữ `registerRoot` trong file (Remotion đòi, dù `makeVideo` mới là chỗ gọi). Nhân vật, đạo cụ tự vẽ, không dùng hình có bản quyền.
6. `node stills.mjs <slug>`, ghép sheet bằng
   ffmpeg rồi **xem**: vật bị cắt mép, phụ đề che mặt, cảnh cháy sáng, vật che nhân vật. Sửa đến khi sạch.
7. `bash <skill>/scripts/build.sh <slug>` → `out/<slug>.mp4` (2K, phụ đề gắn sẵn). Đọc phần SCRIPT/HEARD:
   câu mất chữ thì sửa câu rồi tạo lại riêng câu đó (`voice.py generate ... --only id`), đổi tên file mp4 cũ, build lại.
   Đo trên RTX 3050, 28 câu: giọng GPU ~2,5 phút, render 2K ~5 phút; giọng CPU ~2,3 phút **mỗi câu**.
   Chạy nền, báo thời gian. Video dài hơn 8 phút build thì bọc `systemd-inhibit --what=idle:sleep` để máy không ngủ.
8. Thumbnail **dọc** (Shorts cắt ảnh ngang mất chữ): `node stills.mjs <slug> --clean` (ảnh không phụ đề), copy still đẹp nhất vào `public/<slug>-bg.png`,
   rồi
   `npx remotion still src/thumb.tsx Thumb out/<slug>-thumb.png --props='{"bg":"<slug>-bg.png","lines":["DÒNG 1","NHẤN","DÒNG 3"],"badge":"…"}' --browser-executable=/usr/bin/google-chrome --chrome-mode=chrome-for-testing`.
9. Đăng (chỉ khi được yêu cầu). Mô tả gồm nội dung ngắn và hashtag. **Không** ghi giọng đọc tạo bằng AI trong mô tả (user yêu cầu).
   ```
   python3 <skill>/scripts/upload.py --video out/<slug>.mp4 --title "… #Shorts" \
     --description-file stories/<slug>/description.txt --thumbnail out/<slug>-thumb.png
   ```
   Thêm `--dry-run` để kiểm đăng nhập/kênh/trùng tiêu đề mà không tải gì. Script tự đợi YouTube kiểm tra xong.
   Gặp `STOP:` thì đọc lý do, xem tab trong Chrome cổng 9333, không chạy lại mù (dễ tạo video trùng).

## Làm nhiều video một lượt
- User muốn **mỗi video chia 3 agent** rồi ghép lại; các video chạy song song với nhau.
  1. Agent kịch bản: nghiên cứu, `sources.md`, `guide.json`, `lexicon.json`, chạy `prep.py` (bước 2–4). Xong mới tới hai agent sau.
  2. Agent cảnh A: nửa đầu số câu, viết `scenes-a.tsx` + `cards-a.ts`.
  3. Agent cảnh B: nửa sau, viết `scenes-b.tsx` + `cards-b.ts`.
  Agent chính ghép hai nửa trong `index.tsx`, chạy stills và soát cả sheet (hai nửa phải cùng nhân vật, cùng phong cách).
- Dặn agent: chỉ ghi file của mình trong `stories/<slug>/` và `src/videos/<slug>/`, không sửa `kit.tsx`, `art.ts` dùng chung;
  không chữ trong cảnh ngoài số, không logo thương hiệu thật; chỗ nguồn yếu phải rào trong lời đọc và báo lại.
- Giọng và render chạy **lần lượt**: `build.sh slug1 slug2 …`. Đừng chạy TTS song song: đo trên CPU, 1 câu mất
  135 giây còn 3 câu cùng lúc hơn 7 phút chưa xong.
- Agent báo xong thì vẫn tự trích vài khung từ mp4 ra xem.

## GPU
Chưa có bản GPU mà cần nhiều video: xin phép user (tải ~4 GB từ conda-forge), rồi
`bash <skill>/scripts/setup-gpu.sh`. `nvidia-smi` báo "Driver/library version mismatch" thì phải reboot;
trước khi user reboot, dừng build đang chạy và ghi lại slug còn dở (build lại sẽ bỏ qua mp4 đã xong).

## Quy tắc đã rút ra
- Bản mới thì file mới, không ghi đè video đã giao.
- Đăng file gốc, không nén lại. Công cụ claude-in-chrome chỉ nhận <10 MB nên không dùng để tải video.
- Chrome cổng 9333 (`~/.chrome-youtube`, đã đăng nhập) chỉ dùng cho video YouTube/TikTok.
- Báo cáo nói rõ: đã xem gì (ảnh từng cảnh hay cả video), chưa nghe gì, link, chế độ hiển thị.

## Workspace cũ
`init.sh` không ghi đè file đã có. Muốn có `--clean` và thumbnail ở workspace cũ thì copy `template/stills.mjs`,
`template/src/kit.tsx`, `template/src/thumb.tsx` sang (so diff trước nếu workspace đã sửa kit).

## Cần có
ID kênh YouTube (`UC…`) ghi trong `~/.config/youtube-short-video/channel`, hoặc `$YT_CHANNEL`.
Plugin `feature-guide@techcoop-claude-plugins` (voice.py), `uv`, Node 20+, ffmpeg, Google Chrome, `browser-use`.
GPU tùy chọn: `GPU_DIR` (mặc định `~/Videos/kho-video/gpu`), không có thì chạy CPU.
