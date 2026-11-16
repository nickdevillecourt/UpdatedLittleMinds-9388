import type { CSSProperties } from "react";
export function PhonicsPicture({ kind }: { kind: string }) {
  if (["apple", "book", "cat", "ship"].includes(kind)) return <ObjectArt kind={kind} />;
  return (
    <svg className="object-art" viewBox="0 0 80 80" aria-hidden="true">
      {kind === "sun" || kind === "night" ? (
        <>
          <circle cx="40" cy="40" r="23" fill={kind === "sun" ? "#ebc56d" : "#d4c1e0"} />
          {kind === "sun" ? (
            Array.from({ length: 8 }, (_, i) => (
              <path
                key={i}
                d="M40 6v9"
                transform={`rotate(${i * 45} 40 40)`}
                stroke="#dab166"
                strokeWidth="4"
                strokeLinecap="round"
              />
            ))
          ) : (
            <circle cx="51" cy="31" r="21" fill="#f2edf6" />
          )}
        </>
      ) : kind === "map" ? (
        <>
          <path
            d="M10 18l20-6 20 7 21-7v51l-21 7-20-7-20 6Z"
            fill="#f2dbae"
            stroke="#c5ab7e"
            strokeWidth="2"
          />
          <path d="M30 12v51M50 19v51" stroke="#d1b88f" strokeWidth="2" />
          <path
            d="M21 32q38 9 37 26"
            fill="none"
            stroke="#99ad7c"
            strokeWidth="3"
            strokeDasharray="4 3"
          />
          <path d="M53 51l10 10m0-10L53 61" stroke="#d09071" strokeWidth="3" />
        </>
      ) : kind === "dog" ? (
        <>
          <path d="M21 24Q3 8 8 42l16 8M59 24q18-16 13 18l-16 8" fill="#b98962" />
          <ellipse cx="40" cy="43" rx="24" ry="28" fill="#dfb487" />
          <circle cx="30" cy="35" r="3" fill="#52654c" />
          <circle cx="50" cy="35" r="3" fill="#52654c" />
          <ellipse cx="40" cy="49" rx="13" ry="10" fill="#f5ddbd" />
          <path d="M35 43h10l-5 7Z" fill="#675448" />
        </>
      ) : kind === "train" ? (
        <>
          <path d="M13 20h39v40H13Z" fill="#83aaa0" />
          <path d="M52 35h16v25H52Z" fill="#dfac75" />
          <rect x="20" y="27" width="23" height="16" fill="#eaf1de" />
          <circle cx="25" cy="63" r="8" fill="#788575" />
          <circle cx="57" cy="63" r="8" fill="#788575" />
          <path d="M57 30v-9h8v14" fill="#ae9979" />
        </>
      ) : (
        <>
          <path d="M18 39q-14-18 7-23 3-22 25-9 22-2 21 22 8 12-4 17H20" fill="#a3bdc4" />
          {[22, 39, 55].map((x, i) => (
            <path
              key={x}
              d={`M${x} ${49 + (i % 2) * 5}l-5 11`}
              stroke="#8caec4"
              strokeWidth="4"
              strokeLinecap="round"
            />
          ))}
        </>
      )}
    </svg>
  );
}
export function Fox({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 180 200"
      width="180"
      height="200"
      className={className}
      style={style}
      aria-label="Fern the friendly fox"
    >
      <path d="M128 128q57-49 42 10-8 33-51 32" fill="#dd8848" />
      <path d="M159 123q22-8 12 17-6 12-17 14" fill="#fff4d8" />
      <ellipse cx="83" cy="151" rx="43" ry="37" fill="#e99550" />
      <ellipse cx="86" cy="154" rx="25" ry="29" fill="#fff4d8" />
      <path d="M39 57L32 8l43 34M101 40l42-31-3 62" fill="#dd8848" />
      <path d="M44 41l-4-21 22 22M113 43l23-22-3 29" fill="#754c3b" />
      <path d="M30 70q0-36 57-35 56-1 60 38-1 46-59 47-55-1-58-50" fill="#e99550" />
      <path d="M31 74q30-17 54 19 26-36 60-18-8 41-58 42-45 0-56-43" fill="#fff4d8" />
      <ellipse cx="64" cy="70" rx="4" ry="6" fill="#363a31" />
      <ellipse cx="111" cy="70" rx="4" ry="6" fill="#363a31" />
      <path d="M79 89q8-5 16 0l-8 9Z" fill="#363a31" />
      <path
        d="M79 102q8 8 16 0"
        fill="none"
        stroke="#674b38"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="50" cy="85" r="7" fill="#e9a27c" />
      <circle cx="123" cy="85" r="7" fill="#e9a27c" />
      <path
        d="M39 134l-13 22M128 135l15-14"
        stroke="#e99550"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d="M65 181l-4 12M106 181l4 12"
        stroke="#684e3c"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path d="M54 117q32 10 66-1l-8 17q-29 7-54-3Z" fill="#609670" />
      <path d="M107 126l12 30-20-5-2-22" fill="#609670" />
    </svg>
  );
}
function Tree({
  x,
  y,
  scale = 1,
  color = "#7ba77e",
}: {
  x: number;
  y: number;
  scale?: number;
  color?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 0v80" stroke="#8c805b" strokeWidth="7" />
      <path d="M0-77L-42 4h20l-30 35H51L23 4h20Z" fill={color} />
    </g>
  );
}
export function AdventureArt() {
  return (
    <svg viewBox="0 0 600 300" className="adventure-art" aria-hidden="true">
      <circle cx="380" cy="53" r="30" fill="#f4d883" />
      <path d="M0 238Q80 93 223 179 388 63 600 192V300H0" fill="#d3e5bd" />
      <path d="M0 277q160-128 321-43 163-108 279-5v71H0" fill="#bbd6a5" />
      <path d="M281 300q-24-61 43-90 52-21 63-47-6 53-56 69-37 19 14 68" fill="#f7eed3" />
      <Tree x={530} y={136} scale={1.1} />
      <Tree x={460} y={174} scale={0.7} color="#93b585" />
      <Tree x={90} y={195} scale={0.6} />
      <Tree x={580} y={202} scale={0.65} color="#527c61" />
      <g transform="translate(369 103) rotate(7)">
        <path d="M0 4h52v39H0Z" fill="#ae7d4f" />
        <path d="M-6 4L26-18 60 4Z" fill="#547d5d" />
        <path d="M21 19h14v24H21" fill="#f9eecf" />
      </g>
      <g transform="translate(204 65) rotate(-8)">
        <rect width="63" height="76" rx="9" fill="#eaae60" />
        <rect x="8" y="9" width="47" height="59" rx="4" fill="#fff1d7" />
        <text x="32" y="51" textAnchor="middle" fontSize="32" fontWeight="900" fill="#916d4c">
          A
        </text>
      </g>
      <g transform="translate(505 57) rotate(11)">
        <rect width="45" height="45" rx="10" fill="#9fb19c" />
        <text x="23" y="33" textAnchor="middle" fontSize="30" fill="white" fontWeight="800">
          3
        </text>
      </g>
      <path d="M172 204h38v29h-38z" fill="#daa965" />
      <path d="M192 200v36M168 215h45" stroke="#f7efd5" strokeWidth="5" />
      <path d="M48 116l5 12 13 2-10 9 2 13-10-6-12 6 2-13-9-9 14-2Z" fill="#e8c973" />
      <g transform="translate(232 107) scale(.82)">
        <Fox />
      </g>
      <g fill="#fff9e8">
        <ellipse cx="363" cy="38" rx="27" ry="10" />
        <ellipse cx="383" cy="39" rx="24" ry="10" />
        <ellipse cx="130" cy="52" rx="25" ry="9" />
        <ellipse cx="152" cy="49" rx="20" ry="12" />
      </g>
    </svg>
  );
}
export function WorldArt({ english = false }: { english?: boolean }) {
  return (
    <svg viewBox="0 0 300 180" className="world-art" aria-hidden="true">
      {english ? (
        <>
          <path d="M38 141q57-25 113-3 55-22 110 0" fill="none" stroke="#c7b6db" strokeWidth="3" />
          <g transform="translate(58 35) rotate(-9)">
            <rect width="76" height="101" rx="8" fill="#967bae" />
            <rect x="8" y="7" width="61" height="84" rx="3" fill="#fff5e1" />
            <text x="39" y="65" textAnchor="middle" fontSize="39" fontWeight="900" fill="#9877ad">
              a
            </text>
          </g>
          <g transform="translate(127 56) rotate(8)">
            <path
              d="M0 0q35-12 66 2v75Q30 66 0 78Z"
              fill="#fffaf1"
              stroke="#bdaaCA"
              strokeWidth="3"
            />
            <path
              d="M66 2q33-12 61-2v78q-30-12-61-1Z"
              fill="#f9eddc"
              stroke="#bdaaCA"
              strokeWidth="3"
            />
            <path
              d="M14 21l38-4M14 34l38-4M14 47l38-4M79 22l33-4M79 35l33-4"
              stroke="#d5c3ba"
              strokeWidth="4"
            />
          </g>
          <path d="M230 37l5 12 14 2-11 10 3 14-12-7-12 7 3-14-11-10 14-2" fill="#e5bc70" />
          <circle cx="211" cy="143" r="7" fill="#ae95bf" />
        </>
      ) : (
        <>
          <g transform="translate(73 31) rotate(-8)">
            <rect width="65" height="65" rx="10" fill="#eab364" />
            <text x="32" y="47" textAnchor="middle" fontSize="43" fontWeight="900" fill="#fff8e6">
              1
            </text>
          </g>
          <g transform="translate(126 88) rotate(7)">
            <rect width="65" height="65" rx="10" fill="#729c8c" />
            <text x="32" y="47" textAnchor="middle" fontSize="43" fontWeight="900" fill="#fff8e6">
              2
            </text>
          </g>
          <g transform="translate(199 47) rotate(12)">
            <rect width="65" height="65" rx="10" fill="#dc946b" />
            <text x="32" y="47" textAnchor="middle" fontSize="43" fontWeight="900" fill="#fff8e6">
              3
            </text>
          </g>
          <path d="M45 117l19 30H25Z" fill="#b5b991" />
          <circle cx="190" cy="40" r="10" fill="#efd292" />
          <path d="M223 136h32m-16-16v32" stroke="#c99766" strokeWidth="6" strokeLinecap="round" />
          <path d="M40 43h19m-9-9v19" stroke="#bd9564" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
export function ObjectArt({ kind = "apple" }: { kind?: string }) {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true" className="object-art">
      {kind === "apple" ? (
        <>
          <path
            d="M39 24q-8-13-20-2-25 24 3 47 12 7 19 2 12 5 24-9 20-25 0-41-16-9-26 3"
            fill="#e58870"
          />
          <path d="M40 25V13" stroke="#6f6948" strokeWidth="5" />
          <path d="M41 17q4-17 21-12-5 15-21 12" fill="#88ad71" />
        </>
      ) : kind === "book" ? (
        <>
          <rect x="16" y="13" width="48" height="57" rx="5" fill="#a58abb" />
          <path d="M23 15v53" stroke="#d0bce0" strokeWidth="4" />
          <path d="M32 29h24M32 38h18" stroke="#fff6e3" strokeWidth="4" />
        </>
      ) : kind === "milk" ? (
        <>
          <path d="M25 22l9-13h20l8 13v47H25Z" fill="#f9f8eb" stroke="#8faab6" strokeWidth="2" />
          <path d="M25 22h37v14H25" fill="#8faab6" />
          <path d="M41 46q-15 20 0 20 15 0 0-20" fill="#a7c2ca" />
        </>
      ) : kind === "bread" ? (
        <>
          <path d="M15 60V33q-6-21 21-21h10q25 0 20 21v27Z" fill="#dba16a" />
          <path d="M24 56V34q-3-13 15-13h4q18 0 14 13v22" fill="#f3d2a0" />
        </>
      ) : kind === "carrot" ? (
        <>
          <path d="M24 30q7-19 27-6l-20 46Z" fill="#e7a05c" />
          <path
            d="M36 22l-6-16M43 22l7-15"
            stroke="#7ba575"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path d="M30 39l12 4M29 49l8 3" stroke="#c9814f" strokeWidth="3" />
        </>
      ) : kind === "cat" ? (
        <>
          <path d="M17 35V12l20 17 25-17v26" fill="#dba269" />
          <ellipse cx="40" cy="45" rx="28" ry="25" fill="#e8b77a" />
          <circle cx="29" cy="42" r="3" fill="#455947" />
          <circle cx="51" cy="42" r="3" fill="#455947" />
          <path d="M36 51h8l-4 5Z" fill="#a36c60" />
          <path d="M7 49l19 4M55 53l18-4" stroke="#a87e59" strokeWidth="2" />
        </>
      ) : kind === "ship" ? (
        <>
          <path d="M10 48h62L58 69H24Z" fill="#92b3ba" />
          <path
            d="M39 11v37M36 15L14 44h22M43 19l23 25H43"
            fill="#f4da99"
            stroke="#ad9a70"
            strokeWidth="2"
          />
        </>
      ) : (
        <>
          <circle cx="40" cy="40" r="26" fill="#e5be78" />
          <path d="M20 27l40 27M60 27L20 54" stroke="#fff1cc" strokeWidth="4" />
        </>
      )}
    </svg>
  );
}
