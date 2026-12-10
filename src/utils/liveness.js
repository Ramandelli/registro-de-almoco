function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function eyeAspectRatio(landmarks, leftIndices, rightIndices) {
  const p = landmarks.positions
  const leftDist =
    (dist(p[leftIndices[1]], p[leftIndices[5]]) +
      dist(p[leftIndices[2]], p[leftIndices[4]])) /
    2
  const leftHoriz = dist(p[leftIndices[0]], p[leftIndices[3]])
  const rightDist =
    (dist(p[rightIndices[1]], p[rightIndices[5]]) +
      dist(p[rightIndices[2]], p[rightIndices[4]])) /
    2
  const rightHoriz = dist(p[rightIndices[0]], p[rightIndices[3]])
  const leftEar = leftHoriz > 0 ? leftDist / leftHoriz : 0.35
  const rightEar = rightHoriz > 0 ? rightDist / rightHoriz : 0.35
  return (leftEar + rightEar) / 2
}

const LEFT_EYE = [36, 37, 38, 39, 40, 41]
const RIGHT_EYE = [42, 43, 44, 45, 46, 47]

const BLINK_EAR_THRESHOLD = 0.27
const BLINK_MIN_CLOSED = 2
const BLINK_WINDOW = 30

const HEAD_TOTAL_FRAMES = 12
const HEAD_MIN_DIFF = 18
const HEAD_TOTAL_WINDOW = 20

export class BlinkCheck {
  constructor() {
    this.reset()
  }

  reset() {
    this.earHistory = []
    this.result = null
  }

  addFrame(landmarks) {
    if (this.result) return
    this.earHistory.push({
      ear: eyeAspectRatio(landmarks, LEFT_EYE, RIGHT_EYE),
      closed: false,
      idx: this.earHistory.length
    })
    if (this.earHistory.length > BLINK_WINDOW) this.earHistory.shift()
    this.checkBlink()
  }

  checkBlink() {
    if (this.result) return
    const minEar = Math.min(...this.earHistory.map(e => e.ear))
    if (this.earHistory.length >= BLINK_WINDOW && minEar >= BLINK_EAR_THRESHOLD) {
      this.result = false
      return
    }
    const recentClosed = this.earHistory.slice(-BLINK_WINDOW).filter(
      e => e.ear < BLINK_EAR_THRESHOLD
    ).length
    if (recentClosed < BLINK_MIN_CLOSED) return
    const closedStart = this.earHistory.findIndex(
      e => e.ear < BLINK_EAR_THRESHOLD
    )
    if (closedStart < 0) return
    const openAfter = this.earHistory.slice(closedStart + 1).find(e => e.ear >= BLINK_EAR_THRESHOLD)
    if (!openAfter) return
    const closedFrames = openAfter.idx - closedStart
    if (closedFrames >= BLINK_MIN_CLOSED) this.result = true
  }

  get isDone() {
    return this.result !== null
  }

  get passed() {
    return this.result === true
  }

  get phase() {
    return 'blink'
  }
}

export class HeadMoveCheck {
  constructor() {
    this.reset()
  }

  reset() {
    this.xHistory = []
    this.result = null
    this.lastX = null
  }

  addFrame(landmarks) {
    if (this.result) return
    const noseX = landmarks.positions[30].x
    if (this.lastX !== null) {
      this.xHistory.push(noseX - this.lastX)
    }
    this.lastX = noseX
    if (this.xHistory.length > HEAD_TOTAL_WINDOW) this.xHistory.shift()
    this.checkMovement()
  }

  checkMovement() {
    if (this.result) return
    if (this.xHistory.length < 3) return
    let totalMovement = 0
    let directionChanges = 0
    let lastDir = 0
    for (const x of this.xHistory) {
      const dir = x > 0 ? 1 : x < 0 ? -1 : 0
      if (dir !== 0 && lastDir !== 0 && dir !== lastDir) directionChanges++
      if (dir !== 0) lastDir = dir
      totalMovement += Math.abs(x)
    }
    if (directionChanges >= 2 && totalMovement >= HEAD_MIN_DIFF) {
      this.result = true
    } else if (this.xHistory.length >= HEAD_TOTAL_FRAMES && totalMovement < HEAD_MIN_DIFF) {
      this.result = false
    }
  }

  get isDone() {
    return this.result !== null
  }

  get passed() {
    return this.result === true
  }

  get phase() {
    return 'head'
  }
}

const BLINK_TIMEOUT = 2200
const HEAD_TIMEOUT = 2200
const TOTAL_TIMEOUT = 4000

export class LivenessTracker {
  constructor() {
    this.blink = new BlinkCheck()
    this.head = new HeadMoveCheck()
    this.active = false
    this.startedAt = 0
    this.phase = null
    this.phaseStartedAt = 0
    this.result = null
  }

  reset() {
    this.blink.reset()
    this.head.reset()
    this.active = false
    this.startedAt = 0
    this.phase = null
    this.phaseStartedAt = 0
    this.result = null
  }

  start() {
    this.reset()
    this.active = true
    this.startedAt = Date.now()
    this.phase = 'blink'
    this.phaseStartedAt = Date.now()
    this.blink.reset()
    this.head.reset()
  }

  addFrame(landmarks) {
    if (!this.active || this.result) return
    const now = Date.now()
    if (now - this.startedAt > TOTAL_TIMEOUT) {
      this.result = false
      this.active = false
      return
    }
    if (this.phase === 'blink') {
      this.blink.addFrame(landmarks)
      if (this.blink.isDone) {
        if (this.blink.passed) {
          this.phase = 'head'
          this.phaseStartedAt = Date.now()
          this.head.reset()
        } else {
          this.result = false
          this.active = false
        }
      } else if (now - this.phaseStartedAt > BLINK_TIMEOUT) {
        this.result = false
        this.active = false
      }
    } else if (this.phase === 'head') {
      this.head.addFrame(landmarks)
      if (this.head.isDone) {
        this.result = this.head.passed
        this.active = false
      } else if (now - this.phaseStartedAt > HEAD_TIMEOUT) {
        this.result = false
        this.active = false
      }
    }
  }

  get isDone() {
    return this.result !== null
  }

  get passed() {
    return this.result === true
  }
}
