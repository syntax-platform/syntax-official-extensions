import { useSyntaxTheme } from '@syntax/api'

export interface GraphPoint {
  x: number
  y: number
  label: string
  color: 'blue' | 'teal' | 'amber' | 'green'
}

export interface GraphLine {
  // ax + by + c = 0
  a: number
  b: number
  c: number
  color: 'blue' | 'teal' | 'amber' | 'green'
  label?: string
  dashed?: boolean
  dim?: boolean
}

export interface CoordinateGraphProps {
  xMin?: number
  xMax?: number
  yMin?: number
  yMax?: number
  lines?: readonly GraphLine[]
  points?: readonly GraphPoint[]
  riseRun?: { from: [number, number]; to: [number, number] }
  rightAngleAt?: { vertex: [number, number]; dir1: [number, number]; dir2: [number, number] }
  caption?: string
}

const LIGHT_PALETTE = {
  bg: '#ffffff',
  grid: '#e5e5e5',
  axis: '#262626',
  tick: '#404040',
  blue: '#1d4ed8',
  teal: '#0f766e',
  amber: '#b45309',
  green: '#15803d',
}

const DARK_PALETTE = {
  bg: '#1c1c1c',
  grid: '#333333',
  axis: '#e5e5e5',
  tick: '#d4d4d4',
  blue: '#60a5fa',
  teal: '#2dd4bf',
  amber: '#fbbf24',
  green: '#4ade80',
}

function clipLine(
  line: GraphLine,
  xMin: number,
  xMax: number,
  yMin: number,
  yMax: number,
): [[number, number], [number, number]] | null {
  const pts: [number, number][] = []
  const { a, b, c } = line
  if (Math.abs(b) > 1e-6) {
    for (const x of [xMin, xMax]) {
      const y = (-a * x - c) / b
      if (y >= yMin - 1e-5 && y <= yMax + 1e-5) pts.push([x, y])
    }
  }
  if (Math.abs(a) > 1e-6) {
    for (const y of [yMin, yMax]) {
      const x = (-b * y - c) / a
      if (x >= xMin - 1e-5 && x <= xMax + 1e-5) pts.push([x, y])
    }
  }
  const unique: [number, number][] = []
  for (const pt of pts) {
    if (!unique.some(u => Math.hypot(u[0] - pt[0], u[1] - pt[1]) < 1e-3)) {
      unique.push(pt)
    }
  }
  return unique.length >= 2 ? [unique[0], unique[1]] : null
}

export function CoordinateGraph({
  xMin = -5,
  xMax = 5,
  yMin = -5,
  yMax = 5,
  lines = [],
  points = [],
  riseRun,
  rightAngleAt,
  caption,
}: CoordinateGraphProps) {
  const theme = useSyntaxTheme()
  const palette = theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE

  const size = 340
  const pad = 34
  const plot = size - pad * 2
  const spanX = Math.max(1, xMax - xMin)
  const spanY = Math.max(1, yMax - yMin)
  // Equal pixels-per-unit scale preserves exact 90-degree perpendicular geometry.
  const unitPx = plot / Math.max(spanX, spanY)
  const plotW = spanX * unitPx
  const plotH = spanY * unitPx
  const offsetX = pad + (plot - plotW) / 2
  const offsetY = pad + (plot - plotH) / 2
  const toX = (x: number) => offsetX + (x - xMin) * unitPx
  const toY = (y: number) => offsetY + (yMax - y) * unitPx

  const xTicks: number[] = []
  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x += 1) {
    if (x !== 0) xTicks.push(x)
  }
  const yTicks: number[] = []
  for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y += 1) {
    if (y !== 0) yTicks.push(y)
  }
  const axisY = toY(0)
  const axisX = toX(0)
  const labelEvery = xMax - xMin > 10 ? 2 : 1

  return (
    <figure
      data-mpm2d-graph="true"
      data-graph-theme={theme}
      style={{
        margin: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={caption ?? 'Coordinate plane graph'}
        style={{
          width: '100%',
          maxWidth: '340px',
          aspectRatio: '1 / 1',
          borderRadius: '14px',
          border: '1px solid var(--border)',
          background: palette.bg,
          display: 'block',
        }}
      >
        {/* Grid lines */}
        <g data-graph-layer="grid">
          {xTicks.map(x => (
            <line
              key={`gx-${x}`}
              x1={toX(x)}
              y1={offsetY}
              x2={toX(x)}
              y2={offsetY + plotH}
              stroke={palette.grid}
              strokeWidth={1}
            />
          ))}
          {yTicks.map(y => (
            <line
              key={`gy-${y}`}
              x1={offsetX}
              y1={toY(y)}
              x2={offsetX + plotW}
              y2={toY(y)}
              stroke={palette.grid}
              strokeWidth={1}
            />
          ))}
        </g>

        {/* Axes */}
        <g data-graph-layer="axes">
          <line
            x1={offsetX}
            y1={axisY}
            x2={offsetX + plotW + 6}
            y2={axisY}
            stroke={palette.axis}
            strokeWidth={1.75}
            data-graph-axis="x"
          />
          <line
            x1={axisX}
            y1={offsetY + plotH}
            x2={axisX}
            y2={offsetY - 6}
            stroke={palette.axis}
            strokeWidth={1.75}
            data-graph-axis="y"
          />
          <text x={offsetX + plotW + 12} y={axisY + 4} fill={palette.axis} fontSize={12} fontWeight={700}>x</text>
          <text x={axisX - 4} y={offsetY - 12} fill={palette.axis} fontSize={12} fontWeight={700}>y</text>
          {xTicks.filter(x => x % labelEvery === 0).map(x => (
            <text
              key={`tx-${x}`}
              x={toX(x)}
              y={axisY + 15}
              textAnchor="middle"
              fill={palette.tick}
              fontSize={10}
            >
              {x}
            </text>
          ))}
          {yTicks.filter(y => y % labelEvery === 0).map(y => (
            <text
              key={`ty-${y}`}
              x={axisX - 10}
              y={toY(y) + 3.5}
              textAnchor="end"
              fill={palette.tick}
              fontSize={10}
            >
              {y}
            </text>
          ))}
        </g>

        {/* Rise/run triangle */}
        {riseRun && (
          <g data-graph-layer="rise-run">
            <line
              x1={toX(riseRun.from[0])}
              y1={toY(riseRun.from[1])}
              x2={toX(riseRun.to[0])}
              y2={toY(riseRun.from[1])}
              stroke={palette.blue}
              strokeWidth={1.6}
              strokeDasharray="4 4"
            />
            <line
              x1={toX(riseRun.to[0])}
              y1={toY(riseRun.from[1])}
              x2={toX(riseRun.to[0])}
              y2={toY(riseRun.to[1])}
              stroke={palette.blue}
              strokeWidth={1.6}
              strokeDasharray="4 4"
            />
          </g>
        )}

        {/* Lines */}
        <g data-graph-layer="lines">
          {lines.map((line, i) => {
            const seg = clipLine(line, xMin, xMax, yMin, yMax)
            if (!seg) return null
            const stroke = palette[line.color]
            return (
              <g key={i}>
                <line
                  x1={toX(seg[0][0])}
                  y1={toY(seg[0][1])}
                  x2={toX(seg[1][0])}
                  y2={toY(seg[1][1])}
                  stroke={stroke}
                  strokeOpacity={line.dim ? 0.55 : 1}
                  strokeWidth={line.dim ? 1.8 : 2.6}
                  strokeDasharray={line.dashed ? '6 5' : undefined}
                  strokeLinecap="round"
                  data-graph-line={line.color}
                />
                {line.label && (
                  <text
                    x={Math.min(offsetX + plotW - 4, Math.max(offsetX + 4, toX(seg[1][0]) - 6))}
                    y={Math.min(offsetY + plotH - 8, Math.max(offsetY + 14, toY(seg[1][1]) - 8))}
                    textAnchor="end"
                    fill={stroke}
                    fillOpacity={line.dim ? 0.85 : 1}
                    fontSize={11.5}
                    fontWeight={700}
                  >
                    {line.label}
                  </text>
                )}
              </g>
            )
          })}
        </g>

        {/* Right angle square marker */}
        {rightAngleAt && (() => {
          const [vx, vy] = rightAngleAt.vertex
          const u1Len = Math.hypot(rightAngleAt.dir1[0], rightAngleAt.dir1[1]) || 1
          const u2Len = Math.hypot(rightAngleAt.dir2[0], rightAngleAt.dir2[1]) || 1
          const s = 0.55
          const p1: [number, number] = [vx + (rightAngleAt.dir1[0] / u1Len) * s, vy + (rightAngleAt.dir1[1] / u1Len) * s]
          const p2: [number, number] = [vx + (rightAngleAt.dir2[0] / u2Len) * s, vy + (rightAngleAt.dir2[1] / u2Len) * s]
          const p3: [number, number] = [p1[0] + p2[0] - vx, p1[1] + p2[1] - vy]
          return (
            <polyline
              points={`${toX(p1[0])},${toY(p1[1])} ${toX(p3[0])},${toY(p3[1])} ${toX(p2[0])},${toY(p2[1])}`}
              fill="none"
              stroke={palette.green}
              strokeWidth={2}
              data-graph-right-angle="true"
            />
          )
        })()}

        {/* Points */}
        <g data-graph-layer="points">
          {points.map(pt => {
            const fill = palette[pt.color]
            return (
              <g key={pt.label} data-graph-point={pt.label}>
                <circle cx={toX(pt.x)} cy={toY(pt.y)} r={5.5} fill={fill} stroke={palette.bg} strokeWidth={2} />
                <text
                  x={toX(pt.x) + 9}
                  y={toY(pt.y) - 7}
                  fill={fill}
                  fontSize={12}
                  fontWeight={700}
                >
                  {pt.label}({pt.x}, {pt.y})
                </text>
              </g>
            )
          })}
        </g>
      </svg>
      {caption && (
        <figcaption style={{ fontSize: '13px', color: 'var(--muted)', textAlign: 'center' }}>
          {caption}
        </figcaption>
      )}
    </figure>
  )
}
