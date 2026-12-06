import { useEffect, useRef } from 'react'

const vertexShader = `#version 300 es
out vec2 uv;

void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = corner;
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}
`

const fragmentShader = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;

uniform vec2 resolution;
uniform float seconds;
uniform float scrollShift;

float random(vec2 point) {
  vec3 p = fract(vec3(point.xyx) * vec3(0.0973, 0.1039, 0.1099));
  p += dot(p, p.yxz + 19.19);
  return fract((p.x + p.z) * p.y);
}

float noise(vec2 point) {
  vec2 cell = floor(point);
  vec2 blend = smoothstep(0.0, 1.0, fract(point));
  float bottom = mix(random(cell), random(cell + vec2(1, 0)), blend.x);
  float top = mix(random(cell + vec2(0, 1)), random(cell + vec2(1, 1)), blend.x);
  return mix(bottom, top, blend.y);
}

void main() {
  float x = resolution.x < 744.0 ? mix(0.12, 0.88, uv.x) : uv.x;
  float y = uv.y - scrollShift;
  float distantRidge = 0.73 - 0.41 * noise(vec2(6.8 * x, 7.1));
  float middleRidge = 0.58 - 0.29 * noise(vec2(12.5 * x, 3.7)) + 0.08 * sin(x * 23.0);
  float nearRidge = 0.29 - 0.21 * noise(vec2(7.0 * x, 15.0));

  // Soft ridges define the phase at each point of the color cycle.
  float field = mix(0.18, 0.96, smoothstep(distantRidge - 0.37, distantRidge + 0.33, y));
  field = mix(0.36, field, smoothstep(middleRidge - 0.30, middleRidge + 0.13, y));
  field = mix(0.66, field, smoothstep(nearRidge - 0.27, nearRidge + 0.2, y));
  field += 0.05 * sin(x * 31.0 + y * 5.0) * (1.0 - smoothstep(0.2, 0.88, y));

  vec2 grain = gl_FragCoord.xy + vec2(seconds * 16.0, -seconds * 12.0);
  field += 0.048 * (noise(grain * 1.35) - 0.5);
  float cycle = 1.0 - abs(2.0 * fract(1.75 * field + seconds / 6.0) - 1.0);

  vec3 coral = vec3(227.0, 72.0, 80.0) / 255.0;
  vec3 violet = vec3(112.0, 72.0, 216.0) / 255.0;
  color = vec4(mix(coral, violet, cycle), 1.0);
}
`

function createGradient(gl) {
  const program = gl.createProgram()
  if (!program) return null

  for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]]) {
    const shader = gl.createShader(type)
    if (!shader) {
      gl.deleteProgram(program)
      return null
    }
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }

  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }

  gl.useProgram(program)
  const resolution = gl.getUniformLocation(program, 'resolution')
  const seconds = gl.getUniformLocation(program, 'seconds')
  const scrollShift = gl.getUniformLocation(program, 'scrollShift')

  return {
    draw(width, height, time, offset) {
      gl.viewport(0, 0, width, height)
      gl.uniform2f(resolution, width, height)
      gl.uniform1f(seconds, time)
      gl.uniform1f(scrollShift, offset)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() {
      gl.deleteProgram(program)
    },
  }
}

export function OneCraftBackdrop() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const gl = canvas.getContext('webgl2', { antialias: false, depth: false })
    if (!gl) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const started = performance.now()
    let renderer = createGradient(gl)
    let frame = 0
    let scrollShift = 0

    function render(now) {
      frame = 0
      if (!renderer) return
      const time = reducedMotion.matches ? 0.85 : ((now - started) / 1000) % 600
      renderer.draw(canvas.width, canvas.height, time, reducedMotion.matches ? 0 : scrollShift)
      if (!reducedMotion.matches) frame = window.requestAnimationFrame(render)
    }

    function refresh() {
      window.cancelAnimationFrame(frame)
      frame = 0
      if (renderer && !document.hidden) frame = window.requestAnimationFrame(render)
    }

    function onScroll() {
      scrollShift = 0.16 * Math.min(1, Math.max(0, window.scrollY) / Math.max(1, canvas.clientHeight))
    }

    function resize() {
      canvas.width = Math.max(1, canvas.clientWidth)
      canvas.height = Math.max(1, canvas.clientHeight)
      onScroll()
      refresh()
    }

    function loseContext(event) {
      event.preventDefault()
      renderer = null
      refresh()
    }

    function restoreContext() {
      renderer = createGradient(gl)
      refresh()
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    reducedMotion.addEventListener('change', refresh)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('scroll', onScroll, { passive: true })
    canvas.addEventListener('webglcontextlost', loseContext)
    canvas.addEventListener('webglcontextrestored', restoreContext)
    resize()

    return () => {
      window.cancelAnimationFrame(frame)
      observer.disconnect()
      reducedMotion.removeEventListener('change', refresh)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('scroll', onScroll)
      canvas.removeEventListener('webglcontextlost', loseContext)
      canvas.removeEventListener('webglcontextrestored', restoreContext)
      renderer?.dispose()
    }
  }, [])

  return (
    <div className="onecraft-backdrop" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  )
}
