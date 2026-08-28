import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const alt = `${profile.name} — ${profile.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * 要件 §11.4: SNS共有時に、宇宙空間と名前が一目で分かるOG画像を表示する。
 * 外部フォントを読み込まないため、描画テキストはラテン文字のみにしている。
 */
export default async function OpengraphImage() {
  // 決定的な疑似乱数で星を配置する（ビルドごとに揺れないように）
  const stars = Array.from({ length: 110 }, (_, index) => {
    const a = Math.sin(index * 12.9898) * 43758.5453;
    const b = Math.sin(index * 78.233) * 12345.6789;
    return {
      left: Math.abs(a - Math.floor(a)) * 1200,
      top: Math.abs(b - Math.floor(b)) * 630,
      size: 1 + (index % 3),
      opacity: 0.25 + ((index % 5) / 5) * 0.6,
    };
  });

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background:
            "radial-gradient(120% 90% at 78% 22%, #12233d 0%, #030712 58%)",
          position: "relative",
          padding: "0 88px",
          fontFamily: "sans-serif",
        }}
      >
        {stars.map((star, index) => (
          <div
            key={index}
            style={{
              position: "absolute",
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              borderRadius: 999,
              background: "#F8FAFC",
              opacity: star.opacity,
            }}
          />
        ))}

        {/* 惑星 */}
        <div
          style={{
            position: "absolute",
            right: -120,
            top: 118,
            width: 400,
            height: 400,
            borderRadius: 999,
            background:
              "radial-gradient(circle at 34% 30%, #22D3EE 0%, #0E7490 42%, #04141d 78%)",
            boxShadow: "0 0 120px 20px rgba(34, 211, 238, 0.28)",
          }}
        />

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              color: "#22D3EE",
              fontSize: 22,
              letterSpacing: 8,
              textTransform: "uppercase",
            }}
          >
            Exploring the unseen frontier of life
          </div>
          <div
            style={{
              color: "#F8FAFC",
              fontSize: 88,
              fontWeight: 700,
              letterSpacing: 4,
              marginTop: 26,
            }}
          >
            {profile.name}
          </div>
          <div
            style={{
              color: "#94A3B8",
              fontSize: 30,
              letterSpacing: 3,
              marginTop: 18,
            }}
          >
            {profile.tagline}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 44,
              gap: 14,
            }}
          >
            {["ORIGIN", "MEDICINE", "FRACTURE", "QUANTUM", "VENTURE", "HORIZON"].map(
              (name) => (
                <div
                  key={name}
                  style={{
                    color: "#64748B",
                    fontSize: 16,
                    letterSpacing: 3,
                    border: "1px solid #1e293b",
                    borderRadius: 999,
                    padding: "8px 16px",
                  }}
                >
                  {name}
                </div>
              ),
            )}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
