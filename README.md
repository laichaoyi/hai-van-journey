# Tàu Thống Nhất – Hải Vân | Hải Vân Journey

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Một chuyến tàu 3D qua miền Trung Việt Nam ngay trong trình duyệt.**

A cinematic browser-based railway journey from Đà Nẵng to Huế, inspired by Vietnam's SE passenger trains and the Hải Vân Pass. A Vietnamese adaptation of [Golden Line](https://github.com/StarKnightt/golden-line), built with Three.js and WebGPU.

**Demo dự kiến / Planned demo:** https://laichaoyi.github.io/hai-van-journey/ (available after the GitHub Pages workflow deploys successfully).

## Tính năng / Features

- Tuyến Đà Nẵng – Huế với 9 ga, hồ Bồ Đề, đèo Hải Vân, cầu và hầm; tự tăng giảm tốc và dừng ga.
- Đầu máy diesel, toa SE, toa ăn, ghế mềm, giường nằm và hành khách procedural.
- Đà Nẵng và Huế là hai khu đô thị; các ga còn lại giữ phong cách thị trấn. Công viên, cây cỏ, nhà phố bám theo hướng đường.
- Chu kỳ ngày đêm, mưa bão, sấm chớp, giọt nước khúc xạ; sau Lăng Cô là đêm trăng yên tĩnh với tiếng dế.
- Nhiều camera, chụp ảnh và ghi video WebM trực tiếp (720p, mục tiêu 24 FPS).
- Procedural world streaming, instanced vegetation, automatic station stops, weather, cinematic cameras and lightweight real-time recording.

Đây là mô phỏng nghệ thuật, không phải bản sao GIS 1:1 hoặc phần mềm mô phỏng vận hành đường sắt chuyên nghiệp. Các ga và cảnh quan được giản lược; tốc độ, thời gian dừng và thời tiết là thông số game.

## Chạy trên Windows / Run locally

Yêu cầu Chrome hoặc Edge có WebGPU và bật hardware acceleration; Node.js 22.12+ (khuyến nghị 24 LTS). Lần đầu cài cần internet. Âm thanh có thể cần một lần nhấp hoặc nhấn phím để trình duyệt cho phép phát.

1. Giải nén source.
2. Chạy `install.bat` để cài dependencies.
3. Chạy `dev.bat`; trình duyệt mở http://127.0.0.1:5173/.
4. Chạy `build.bat` nếu muốn xuất bản HTML offline.

Hoặc dùng terminal:

```sh
npm install -g pnpm@10
pnpm install --frozen-lockfile
pnpm dev --host 127.0.0.1 --port 5173 --open
pnpm build
```

`pnpm build` tạo `dist/index.html` và bản HTML tại thư mục gốc. Không cần backend. WebGPU cần secure context (HTTPS hoặc localhost); khả năng chạy từ file:// phụ thuộc trình duyệt.

## Điều khiển / Controls

| Phím | Camera / Action |
|---|---|
| 1 | Camera ngoài tàu / Drone |
| 2 | Camera ven ray / Trackside |
| 3 | Camera cầu / Bridge |
| 4 | Toa nhà hàng / Dining |
| 5 | Camera hầm / Tunnel |
| 6 | Toa ghế mềm / Seats |
| 7 | Toa giường nằm / Sleeper |
| C | Buồng lái / Cab |
| D | Director mode |
| W/S | Điều chỉnh tốc độ / Throttle |
| H | Photo mode |
| V | Bắt đầu/dừng ghi video / Record |
| B | Còi tàu / Horn |
| R | Thời tiết / Weather |
| N | Ngày/đêm / Day-night |
| M | Âm thanh / Mute |

Các URL test thêm vào địa chỉ local hoặc Pages: `?station=danang`, `?station=thanhkhe`, `?station=langco`, `?station=hue`, `?landmark=bode`, `?landmark=haivan`, `?landmark=moon`, `?cam=interior`.

## GitHub Pages

Workflow [pages.yml](.github/workflows/pages.yml) builds the Vite project and deploys the `dist` folder on pushes to `main` or manual runs. Create a public repository called `hai-van-journey` under `laichaoyi`, push the source, then open **Settings → Pages → Build and deployment → Source → GitHub Actions**. Run the workflow from **Actions** if necessary. The actual demo URL is shown in Settings → Pages after successful deployment.

See [GITHUB-PUBLISH.md](GITHUB-PUBLISH.md) for Windows commands and publication instructions. The workflow is provided but has not yet been run on GitHub in this environment.

## Source layout

- `src/world/`: route, terrain, station town plans and building headings.
- `src/structures/`: houses, stations, roadside objects.
- `src/train/`: train exterior and interiors.
- `src/render/`, `src/effects/`: sky, lighting, water droplets and weather.
- `src/audio/`: procedural sound and optional local recordings.
- `src/capture/`: photo/video capture.
- `tools/`: offline checks, build and rendering tools.

## License & credits

Released under the [MIT License](LICENSE). You may use, modify and redistribute the code, including commercially, provided the copyright and license notices are retained. The license does not grant rights to unrelated third-party recordings or images.

- **Vietnam developer / Phát triển bởi:** Andy N Le — [me@andyle.one](mailto:me@andyle.one) — [GitHub](https://github.com/laichaoyi).

- Engine: [Three.js](https://threejs.org/).

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for optional audio and icon rights. The public package intentionally excludes unverified recordings; procedural audio remains available. The local package keeps the supplied audio/icon for testing. Do not publish that local package unchanged unless you have the necessary asset rights.
