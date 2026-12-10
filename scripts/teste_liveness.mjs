import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { BlinkCheck, HeadMoveCheck, LivenessTracker, eyeAspectRatio } from '../src/utils/liveness.js'

const require = createRequire(import.meta.url)

function makeLandmarks(noseX, eyeOffset) {
  const positions = []
  for (let i = 0; i < 68; i++) positions.push({ x: 0, y: 0 })
  positions[30] = { x: noseX, y: 100 }
  const setEye = (idx, baseX) => {
    positions[idx[0]] = { x: baseX, y: 0 }
    positions[idx[1]] = { x: baseX + 0.5, y: -eyeOffset }
    positions[idx[2]] = { x: baseX + 1.5, y: -eyeOffset }
    positions[idx[3]] = { x: baseX + 3, y: 0 }
    positions[idx[4]] = { x: baseX + 1.5, y: eyeOffset }
    positions[idx[5]] = { x: baseX + 0.5, y: eyeOffset }
  }
  setEye([36, 37, 38, 39, 40, 41], 0)
  setEye([42, 43, 44, 45, 46, 47], 10)
  return { positions }
}

let failed = 0
function check(label, got, want) {
  const ok = got === want
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}\t${label}: got=${got}  want=${want}`)
}

const open = makeLandmarks(100, 0.5)
const closed = makeLandmarks(100, 0.05)
const earOpen = eyeAspectRatio(open, [36, 37, 38, 39, 40, 41], [42, 43, 44, 45, 46, 47])
const earClosed = eyeAspectRatio(closed, [36, 37, 38, 39, 40, 41], [42, 43, 44, 45, 46, 47])
check('EAR olho aberto > 0.27', earOpen > 0.27, true)
check('EAR olho fechado < 0.27', earClosed < 0.27, true)

const blink = new BlinkCheck()
for (let i = 0; i < 10; i++) blink.addFrame(open)
for (let i = 0; i < 3; i++) blink.addFrame(closed)
for (let i = 0; i < 10; i++) blink.addFrame(open)
check('Blink detectado', blink.isDone && blink.passed, true)

const noBlink = new BlinkCheck()
for (let i = 0; i < 40; i++) noBlink.addFrame(open)
check('Sem blink → reprovado', noBlink.isDone && !noBlink.passed, true)

const move = new HeadMoveCheck()
for (const x of [100, 78, 100, 78, 100, 78]) move.addFrame(makeLandmarks(x, 0.5))
check('Movimento cabeça detectado', move.isDone && move.passed, true)

const staticHead = new HeadMoveCheck()
for (let i = 0; i < 30; i++) staticHead.addFrame(makeLandmarks(100, 0.5))
check('Cabeça parada → reprovado', staticHead.isDone && !staticHead.passed, true)

const full = new LivenessTracker()
full.start()
for (let i = 0; i < 10; i++) full.addFrame(open)
for (let i = 0; i < 3; i++) full.addFrame(closed)
for (let i = 0; i < 12; i++) {
  for (const x of [100, 78, 100, 78]) full.addFrame(makeLandmarks(x, 0.5))
}
check('Tracker completo (blink+head) aprovado', full.isDone && full.passed, true)

console.log('')
if (failed === 0) {
  console.log('LIVENESS OK: detecção de piscada e movimento funcionam conforme esperado.')
  process.exit(0)
} else {
  console.log(`${failed} divergência(s).`)
  process.exit(1)
}