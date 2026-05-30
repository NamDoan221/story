# Nhạc nền — Background music

Đặt file MP3 của bạn vào thư mục này với tên **`bg.mp3`**.

```
projects/wedding/src/assets/music/bg.mp3
```

Music toggle ở góc dưới phải sẽ tự động phát file này khi user bấm.

## Gợi ý track (instrumental piano, gentle):

| Track | Mood |
|-------|------|
| River Flows in You — Yiruma | Modern intimate piano |
| Canon in D — Pachelbel | Classical wedding standard |
| A Thousand Years instrumental — Christina Perri | Modern processional |
| Marry You acoustic — Bruno Mars | Joyful playful |
| Hôm Nay Tôi Cưới Em piano cover | Vietnamese classic |

## Lưu ý kỹ thuật

- **Format**: MP3 (audio/mpeg). Có thể đổi sang OGG bằng cách sửa `<source>` trong [music-toggle.component.ts](../../app/shared/music-toggle/music-toggle.component.ts).
- **Length**: file ngắn cũng được — `<audio loop>` sẽ lặp tự động.
- **File size**: dưới 5 MB để load nhanh. Compress với LAME `-V 6` hoặc tương đương.
- **Volume**: code đã capped 0.45 — không cần normalize quá to.
- **Bản quyền**: tự chịu trách nhiệm. Wedding sites cá nhân thường OK với personal use; commercial cần license.

## Nếu chưa có file

Music toggle vẫn hoạt động — tự động fallback sang một **synth ambient pad** (Web Audio API, không cần file). User vẫn nghe được âm thanh nhẹ nhàng + thấy tooltip nhắc thêm file MP3.
