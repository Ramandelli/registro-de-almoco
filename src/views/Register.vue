<template>
  <div class="min-h-screen flex flex-col">
    <header class="bg-white py-6 text-center shadow-sm border-b border-gray-100 relative">
      <div class="absolute inset-x-0 top-0 h-1 header-banner"></div>
      <div class="flex justify-center mb-4">
        <img src="https://firebasestorage.googleapis.com/v0/b/controlealmoco.firebasestorage.app/o/balanca.jpg?alt=media&token=21cda81a-9c37-491d-8395-05446bb2edda"
             alt="Balanças Cianorte"
             class="h-20 w-auto rounded-lg shadow-sm">
      </div>
      <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-blue-900">BALANÇAS CIANORTE</h1>
      <div class="text-base sm:text-xl mt-2 text-blue-600 font-semibold tracking-wide">REGISTRO DE REFEIÇÕES</div>
    </header>

    <main class="flex-1 flex flex-col items-center p-4 sm:p-6">
      <div class="w-full max-w-4xl">
        <div class="card mb-4 flex items-start gap-3">
          <span class="text-xl leading-none mt-0.5">🙂</span>
          <p class="text-gray-600 leading-relaxed">A câmera reconhece automaticamente o rosto do funcionário. Posicione-se em frente à câmera para registrar, ou use o registro manual.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="card bg-white p-4 rounded-lg shadow">
            <!-- Câmera facial -->
            <div v-if="!showManualRegister" class="relative w-full rounded-lg overflow-hidden bg-black" style="aspect-ratio: 4/3;">
              <video ref="videoEl" autoplay muted playsinline class="w-full h-full object-cover"></video>
              <div v-if="cameraStatus" class="absolute inset-x-0 bottom-0 bg-black/60 text-white text-xs sm:text-sm px-3 py-2 text-center">
                {{ cameraStatus }}
              </div>
              <div v-if="showVisitorRegister" class="absolute inset-x-0 top-0 bg-gray-800/80 text-white text-xs sm:text-sm px-3 py-1.5 text-center font-semibold">
                👤 MODO VISITANTE — funcionários são identificados automaticamente
              </div>
            </div>

            <!-- Teclado para registro manual -->
            <div v-else class="bg-gray-100 rounded-lg p-4">
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Digite o código de registro do funcionário</label>
                <input
                  type="text"
                  v-model="manualCode"
                  @keyup.enter="submitManualRegister"
                  class="w-full border-2 border-blue-300 rounded-lg px-4 py-3 text-center text-2xl font-mono focus:outline-none focus:border-blue-500"
                  placeholder="Ex: 001, 1234"
                  autofocus
                >
                <p class="text-xs text-gray-500 mt-1">Digite o número de registro cadastrado para o funcionário</p>
              </div>

              <div class="grid grid-cols-3 gap-2 mb-4">
                <button v-for="num in 3" :key="num" @click="addDigit(num.toString())" class="bg-white border-2 border-gray-300 rounded-lg py-4 text-2xl font-bold hover:bg-blue-50 hover:border-blue-400 transition-colors">{{ num }}</button>
                <button v-for="num in [4,5,6]" :key="num" @click="addDigit(num.toString())" class="bg-white border-2 border-gray-300 rounded-lg py-4 text-2xl font-bold hover:bg-blue-50 hover:border-blue-400 transition-colors">{{ num }}</button>
                <button v-for="num in [7,8,9]" :key="num" @click="addDigit(num.toString())" class="bg-white border-2 border-gray-300 rounded-lg py-4 text-2xl font-bold hover:bg-blue-50 hover:border-blue-400 transition-colors">{{ num }}</button>
                <button @click="addDigit('0')" class="bg-white border-2 border-gray-300 rounded-lg py-4 text-2xl font-bold hover:bg-blue-50 hover:border-blue-400 transition-colors">0</button>
                <button @click="clearDigit" class="bg-yellow-100 border-2 border-yellow-300 rounded-lg py-4 text-xl font-semibold hover:bg-yellow-200 transition-colors">⌫ Limpar</button>
                <button @click="closeManualRegister" class="bg-gray-300 border-2 border-gray-400 rounded-lg py-4 text-lg font-semibold hover:bg-gray-400 transition-colors">Voltar</button>
              </div>

              <button @click="submitManualRegister" class="w-full bg-green-600 border-2 border-green-700 rounded-lg py-4 text-lg font-semibold text-white hover:bg-green-700 transition-colors">✅ Confirmar Registro</button>
            </div>

            <!-- Teclado para registro de visitante -->
            <div v-if="showVisitorRegister" class="bg-gray-100 rounded-lg p-4 mt-4">
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">Digite o nome do visitante</label>
                <input
                  type="text"
                  :value="visitorName"
                  @input="visitorName = autoCapName($event.target.value)"
                  @keyup.enter="submitVisitor"
                  class="w-full border-2 border-gray-300 rounded-lg px-4 py-3 text-center text-2xl font-mono focus:outline-none focus:border-gray-500"
                  placeholder="Nome do visitante"
                >
                <p class="text-xs text-gray-500 mt-1">Não há limite diário de almoços para visitantes</p>
                <p class="text-xs text-gray-500 mt-1">Se o rosto bater com um funcionário cadastrado, o almoço é registrado para o funcionário automaticamente.</p>
              </div>

              <div class="grid grid-cols-5 sm:grid-cols-10 gap-1 mb-2">
                <button v-for="l in keyRow1" :key="l" @click="addLetter(l)" class="bg-white border-2 border-gray-300 rounded-lg py-2 text-lg font-bold hover:bg-blue-50 hover:border-blue-400 transition-colors">{{ l }}</button>
              </div>
              <div class="grid grid-cols-5 sm:grid-cols-10 gap-1 mb-2">
                <button v-for="l in keyRow2" :key="l" @click="addLetter(l)" class="bg-white border-2 border-gray-300 rounded-lg py-2 text-lg font-bold hover:bg-blue-50 hover:border-blue-400 transition-colors">{{ l }}</button>
              </div>
              <div class="grid grid-cols-7 gap-1 mb-2">
                <button v-for="l in keyRow3" :key="l" @click="addLetter(l)" class="bg-white border-2 border-gray-300 rounded-lg py-2 text-lg font-bold hover:bg-blue-50 hover:border-blue-400 transition-colors">{{ l }}</button>
              </div>

              <div class="flex gap-1 mb-4">
                <button @click="addLetter(' ')" class="flex-1 bg-white border-2 border-gray-300 rounded-lg py-2 text-lg font-bold hover:bg-blue-50 hover:border-blue-400 transition-colors">Espaço</button>
                <button @click="removeLastLetter" class="px-6 bg-yellow-100 border-2 border-yellow-300 rounded-lg py-2 text-lg font-semibold hover:bg-yellow-200 transition-colors">⌫</button>
                <button @click="clearVisitorName" class="px-6 bg-gray-300 border-2 border-gray-400 rounded-lg py-2 text-lg font-semibold hover:bg-gray-400 transition-colors">Limpar</button>
              </div>

              <button @click="submitVisitor" class="w-full bg-green-600 border-2 border-green-700 rounded-lg py-4 text-lg font-semibold text-white hover:bg-green-700 transition-colors">✅ Confirmar Registro do Visitante</button>
              <button @click="closeVisitorRegister" class="w-full mt-2 bg-gray-300 border-2 border-gray-400 rounded-lg py-2 text-lg font-semibold hover:bg-gray-400 transition-colors">Voltar</button>
            </div>

            <!-- Botão alternar -->
            <div class="mt-4 flex flex-col gap-2">
              <button
                v-if="!showManualRegister && !showVisitorRegister"
                @click="openManualRegister"
                class="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors font-semibold"
              >
                📝 Registro Manual
              </button>
              <button
                v-if="!showManualRegister && !showVisitorRegister"
                @click="openVisitorRegister"
                class="w-full py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors font-semibold"
              >
                👤 Registrar Visitante
              </button>
            </div>

            <!-- Histórico em tempo real -->
            <div class="mt-4">
              <h3 class="text-base font-semibold mb-2 text-blue-900 flex items-center gap-2">
                Histórico de Registros
                <span class="inline-flex items-center justify-center min-w-6 h-6 px-2 text-xs font-bold rounded-full bg-blue-100 text-blue-700">{{ todayHistory.length }}</span>
              </h3>
              <ul class="mt-2 space-y-2 max-h-64 overflow-auto pr-1">
                <li v-for="h in todayHistory" :key="h.id" class="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100 hover:bg-blue-50/60 hover:border-blue-100">
                  <span class="flex items-center justify-center h-8 w-8 shrink-0 rounded-full bg-green-100 text-green-600 text-sm">✓</span>
                  <div class="min-w-0">
                    <div class="font-medium text-gray-800 truncate flex items-center gap-1.5">
                      <span v-if="h.isVisitor" class="inline-flex items-center px-1.5 py-0.5 rounded-full bg-gray-500 text-white text-[10px] font-bold uppercase shrink-0">Visitante</span>
                      <span v-else class="inline-flex items-center px-1.5 py-0.5 rounded-full bg-green-600 text-white text-[10px] font-bold uppercase shrink-0">Funcionário</span>
                      <span class="truncate">{{ h.employeeName }}</span>
                    </div>
                    <div class="text-xs text-gray-500">{{ h.date }} · {{ h.day }} · {{ h.time }}</div>
                  </div>
                </li>
                <li v-if="todayHistory.length === 0" class="p-6 rounded-xl bg-gray-50 border border-dashed border-gray-200 text-center text-gray-400 text-sm">
                  Nenhum registro hoje
                </li>
              </ul>
            </div>
          </div>

          <div class="card bg-white p-4 rounded-lg shadow flex flex-col">
            <div v-if="error" class="p-3 rounded bg-red-50 text-red-700 mb-4">{{ error }}</div>
            <div v-if="success" class="p-3 rounded bg-green-50 text-green-700 mb-4">{{ success }}</div>

            <div class="bg-blue-50 p-4 rounded-lg mb-4">
              <h4 class="font-semibold text-blue-800 mb-2">ℹ️ Como funciona:</h4>
              <ul class="text-sm text-gray-700 space-y-1">
                <li>• <strong>Reconhecimento facial:</strong> posicione-se em frente à câmera</li>
                <li>• <strong>Confirmação:</strong> pisque os olhos; se não piscar, movimente levemente a cabeça para os lados</li>
                <li>• <strong>Registro Manual:</strong> clique no botão roxo e digite o código</li>
                <li>• <strong>Visitante:</strong> clique no botão cinza e digite o nome</li>
                <li>• Cada funcionário pode registrar apenas 1 refeição por dia</li>
                <li>• No modo visitante, o rosto é verificado: funcionários são registrados automaticamente como funcionário</li>
              </ul>
            </div>

            <div class="mt-auto text-center">
              <router-link to="/admin/dashboard" class="inline-block px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">Ir para o administrativo</router-link>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Popup de confirmação -->
    <div v-if="showPopup" class="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div class="bg-white rounded-xl p-6 shadow-2xl max-w-sm mx-4">
        <div class="text-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 text-green-500 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 class="text-xl font-bold text-gray-800 mb-2">{{ popupMessage }}</h3>
          <p class="text-gray-600">{{ popupSubtitle }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { db } from '../firebase'
import { doc, getDoc, getDocs, runTransaction, serverTimestamp, collection, query, where, orderBy, onSnapshot, addDoc } from 'firebase/firestore'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  loadFaceModels,
  getAllFaceDescriptors,
  arrayToDescriptor,
  euclideanDistance,
  MATCH_THRESHOLD
} from '../utils/faceApi'
import { LivenessTracker } from '../utils/liveness'

const allRecords = ref([])
const allVisitorRecords = ref([])
const error = ref('')
const success = ref('')
const showPopup = ref(false)
const popupMessage = ref('')
const popupSubtitle = ref('O registro foi salvo com sucesso.')
const showManualRegister = ref(false)
const showVisitorRegister = ref(false)
const visitorName = ref('')
const keyRow1 = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P']
const keyRow2 = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ç']
const keyRow3 = ['Z', 'X', 'C', 'V', 'B', 'N', 'M']
const manualCode = ref('')
const employeesList = ref([])
const cameraStatus = ref('Carregando reconhecimento facial...')

const videoEl = ref(null)
let stream = null
let recognitionLoopActive = false
let recentMatches = new Map() // employeeId -> timestamp (cooldown pós-registro)
let matchStreak = { id: null, count: 0 } // consenso em múltiplos frames
const REQUIRED_MATCHES = 6
const COOLDOWN_MS = 10000
const liveness = new LivenessTracker()

const todayHistory = computed(() => {
  const today = format(new Date(), 'yyyy-MM-dd')
  const emp = allRecords.value
    .filter(r => r.dateKey === today)
    .map(r => ({ ...r, isVisitor: false }))
  const vis = allVisitorRecords.value
    .filter(v => v.dateKey === today)
    .map(v => ({ ...v, isVisitor: true, employeeName: v.name }))
  return [...emp, ...vis].sort((a, b) => {
    const ta = a.dataHora?.toDate ? a.dataHora.toDate() : new Date(a.dateKey + 'T' + a.time)
    const tb = b.dataHora?.toDate ? b.dataHora.toDate() : new Date(b.dateKey + 'T' + b.time)
    return tb - ta
  })
})

const setupRealtimeListener = () => {
  const q = query(collection(db, 'lunchRecords'), orderBy('dataHora', 'desc'))
  return onSnapshot(q, (snapshot) => {
    allRecords.value = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
  }, (err) => console.error('Erro no listener:', err))
}

const setupVisitorListener = () => {
  const q = query(collection(db, 'visitorRecords'), orderBy('dataHora', 'desc'))
  return onSnapshot(q, (snapshot) => {
    allVisitorRecords.value = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
  }, (err) => console.error('Erro no listener de visitantes:', err))
}

// Carrega funcionários com descriptors faciais pré-computados (novo: array; compat: campo antigo)
const loadEmployees = async () => {
  const snapshot = await getDocs(collection(db, 'employees'))
  employeesList.value = snapshot.docs.map(d => {
    const data = d.data()
    let descriptors = []
    if (Array.isArray(data.faceDescriptors) && data.faceDescriptors.length) {
      descriptors = data.faceDescriptors
        .map(item => Array.isArray(item) ? item : (item && Array.isArray(item.v) ? item.v : null))
        .filter(Boolean)
        .map(arr => arrayToDescriptor(arr))
    } else if (Array.isArray(data.faceDescriptor)) {
      descriptors = [arrayToDescriptor(data.faceDescriptor)]
    }
    return { id: d.id, ...data, _descriptors: descriptors }
  })
  const withFace = employeesList.value.filter(e => e._descriptors.length).length
  console.log(`Funcionários carregados: ${employeesList.value.length} (${withFace} com rosto)`)
}

let unsubscribeRealtimeListener = null
let unsubscribeVisitorListener = null

onMounted(async () => {
  unsubscribeRealtimeListener = setupRealtimeListener()
  unsubscribeVisitorListener = setupVisitorListener()
  await loadEmployees()
  await startCamera()
})

onBeforeUnmount(() => {
  recognitionLoopActive = false
  if (unsubscribeRealtimeListener) unsubscribeRealtimeListener()
  if (unsubscribeVisitorListener) unsubscribeVisitorListener()
  stopCamera()
})

async function startCamera() {
  if (showManualRegister.value) return
  try {
    cameraStatus.value = 'Carregando modelos...'
    await loadFaceModels()
    cameraStatus.value = 'Iniciando câmera...'
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
    })
    await new Promise(r => setTimeout(r, 100))
    if (videoEl.value) {
      videoEl.value.srcObject = stream
      await videoEl.value.play()
    }
    cameraStatus.value = 'Reconhecimento ativo — posicione o rosto'
    recognitionLoopActive = true
    recognitionLoop()
  } catch (e) {
    console.error(e)
    cameraStatus.value = 'Erro ao iniciar câmera'
    error.value = 'Erro ao iniciar câmera. Verifique as permissões.'
  }
}

function stopCamera() {
  recognitionLoopActive = false
  if (stream) {
    stream.getTracks().forEach(t => t.stop())
    stream = null
  }
  if (videoEl.value) videoEl.value.srcObject = null
}

async function recognitionLoop() {
  while (recognitionLoopActive) {
    try {
      if (!videoEl.value || videoEl.value.readyState < 2) {
        await sleep(300)
        continue
      }

      const detections = await getAllFaceDescriptors(videoEl.value)

      if (detections.length === 0) {
        matchStreak = { id: null, count: 0 }
        liveness.reset()
        cameraStatus.value = 'Aguardando rosto...'
        await sleep(300)
        continue
      }

      let best = null
      let bestDet = null
      let bestDist = Infinity
      let topDet = null
      let topScore = -Infinity

      for (const d of detections) {
        if (d.detection.score > topScore) {
          topDet = d
          topScore = d.detection.score
        }
        const m = findBestMatch(d.descriptor)
        if (m && m._dist < bestDist) {
          best = m
          bestDist = m._dist
          bestDet = d
        }
      }

      if (liveness.active) {
        liveness.addFrame((bestDet || topDet).landmarks)
        if (liveness.isDone) {
          if (liveness.passed) {
            if (best && matchStreak.id === best.id && matchStreak.count >= REQUIRED_MATCHES) {
              recentMatches.set(best.id, Date.now())
              matchStreak = { id: null, count: 0 }
              cameraStatus.value = `✅ ${showVisitorRegister.value ? 'Identificando' : 'Registrando'} ${best.nome}...`
              if (showVisitorRegister.value) await handleVisitorMatched(best)
              else await handleRecognized(best)
            } else {
              matchStreak = { id: null, count: 0 }
              cameraStatus.value = '✅ Liveness confirmado — posicione o rosto'
            }
          } else {
            matchStreak = { id: null, count: 0 }
            cameraStatus.value = '❌ Não foi possível confirmar liveness — tente novamente'
          }
        } else if (liveness.phase === 'blink') {
          cameraStatus.value = '🔍 Verificando... pisque os olhos'
        } else {
          cameraStatus.value = '🔍 Agora movimente a cabeça esquerda↔direita'
        }
        await sleep(250)
        continue
      }

      if (!best) {
        matchStreak = { id: null, count: 0 }
        cameraStatus.value = '🙂 Rosto detectado — não reconhecido'
        await sleep(300)
        continue
      }

      const now = Date.now()
      const last = recentMatches.get(best.id) || 0
      if (now - last < COOLDOWN_MS) {
        cameraStatus.value = `✅ ${best.nome} já registrado — aguarde`
        await sleep(400)
        continue
      }

      if (matchStreak.id === best.id) {
        matchStreak.count++
      } else {
        matchStreak = { id: best.id, count: 1 }
        liveness.reset()
      }

      if (matchStreak.count < REQUIRED_MATCHES) {
        cameraStatus.value = `🔍 Reconhecendo ${best.nome}... ${matchStreak.count}/${REQUIRED_MATCHES}`
        await sleep(250)
        continue
      }

      liveness.start()
      cameraStatus.value = '🔍 Liveness... pisque os olhos'
    } catch (e) {
      console.error('Erro no loop de reconhecimento:', e)
    }
    await sleep(250)
  }
}

function findBestMatch(descriptor) {
  let best = null
  let bestDist = Infinity
  for (const emp of employeesList.value) {
    if (!emp._descriptors || !emp._descriptors.length) continue
    for (const d of emp._descriptors) {
      const dist = euclideanDistance(descriptor, d)
      if (dist < bestDist) { bestDist = dist; best = emp }
    }
  }
  if (best && bestDist < MATCH_THRESHOLD) {
    return { ...best, _dist: bestDist }
  }
  return null
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)) }

// Registro manual
const openManualRegister = () => {
  stopCamera()
  showManualRegister.value = true
  manualCode.value = ''
  error.value = ''
  success.value = ''
}

const closeManualRegister = async () => {
  showManualRegister.value = false
  manualCode.value = ''
  error.value = ''
  success.value = ''
  await startCamera()
}

const openVisitorRegister = () => {
  showManualRegister.value = false
  showVisitorRegister.value = true
  visitorName.value = ''
  error.value = ''
  success.value = ''
  cameraStatus.value = 'Modo visitante — posicione o rosto para verificação'
  if (!stream) startCamera()
}

const closeVisitorRegister = () => {
  showVisitorRegister.value = false
  visitorName.value = ''
  error.value = ''
  success.value = ''
  cameraStatus.value = 'Reconhecimento ativo — posicione o rosto'
}

function autoCapName(str) {
  return String(str)
    .split(/\s+/)
    .map(w => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : ''))
    .join(' ')
}

const addLetter = (l) => { visitorName.value = autoCapName(visitorName.value + l) }
const removeLastLetter = () => { visitorName.value = visitorName.value.slice(0, -1) }
const clearVisitorName = () => { visitorName.value = '' }

const submitVisitor = async () => {
  const name = visitorName.value.trim()
  if (!name) {
    error.value = 'Informe o nome do visitante.'
    return
  }
  error.value = ''
  success.value = ''
  try {
    await registerVisitorLunch(name)
    visitorName.value = ''
    closeVisitorRegister()
  } catch (e) {
    console.error(e)
    error.value = 'Erro ao registrar visitante. Tente novamente.'
  }
}

async function registerVisitorLunch(name) {
  const now = new Date()
  const dateKey = format(now, 'yyyy-MM-dd')
  const dateBr = format(now, 'dd/MM/yyyy', { locale: ptBR })
  const dayBr = format(now, 'EEEE', { locale: ptBR })
  const timeBr = format(now, 'HH:mm:ss', { locale: ptBR })

  await addDoc(collection(db, 'visitorRecords'), {
    name,
    date: dateBr,
    day: dayBr,
    time: timeBr,
    dateKey,
    dataHora: serverTimestamp()
  })

  popupMessage.value = `Visitante: ${name}`
  showPopup.value = true
  setTimeout(() => { showPopup.value = false }, 2000)
  success.value = `Visitante registrado: ${name}`
  setTimeout(() => { success.value = '' }, 3000)
}

const addDigit = (d) => { manualCode.value += d }
const clearDigit = () => { manualCode.value = '' }

const findEmployeeByRegNumber = async (regNumber) => {
  let employee = employeesList.value.find(emp => emp.numeroRegistro === regNumber)
  if (employee) return employee
  const q = query(collection(db, 'employees'), where('numeroRegistro', '==', regNumber))
  const snapshot = await getDocs(q)
  if (!snapshot.empty) {
    const d = snapshot.docs[0]
    employee = { id: d.id, ...d.data() }
    employeesList.value.push(employee)
    return employee
  }
  return null
}

const submitManualRegister = async () => {
  if (!manualCode.value.trim()) {
    error.value = 'Digite o código de registro do funcionário.'
    return
  }
  error.value = ''
  success.value = ''
  try {
    const employee = await findEmployeeByRegNumber(manualCode.value.trim())
    if (!employee) {
      error.value = 'Código inválido: funcionário não encontrado.'
      return
    }
    await registerLunch(employee, 'Registro manual')
    manualCode.value = ''
    closeManualRegister()
  } catch (e) {
    console.error(e)
    if (e.message === 'already') error.value = 'Este funcionário já registrou almoço hoje.'
    else error.value = 'Erro ao registrar almoço. Tente novamente.'
  }
}

async function handleRecognized(employee) {
  try {
    await registerLunch(employee, 'Reconhecimento facial')
  } catch (e) {
    if (e.message === 'already') {
      console.log(`${employee.nome} já registrou hoje`)
    } else {
      console.error(e)
    }
  }
}

async function registerLunchAsEmployee(employee) {
  const now = new Date()
  const dateKey = format(now, 'yyyy-MM-dd')
  const recId = `${employee.id}_${dateKey}`
  const recRef = doc(db, 'lunchRecords', recId)

  const dateBr = format(now, 'dd/MM/yyyy', { locale: ptBR })
  const dayBr = format(now, 'EEEE', { locale: ptBR })
  const timeBr = format(now, 'HH:mm:ss', { locale: ptBR })

  await runTransaction(db, async (tx) => {
    const r = await tx.get(recRef)
    if (r.exists()) throw new Error('already')
    tx.set(recRef, {
      id: recId,
      employeeId: employee.id,
      employeeName: employee.nome,
      numeroRegistro: employee.numeroRegistro || '',
      date: dateBr,
      day: dayBr,
      time: timeBr,
      dateKey,
      dataHora: serverTimestamp()
    })
  })
}

async function registerLunch(employee, prefix) {
  await registerLunchAsEmployee(employee)

  popupMessage.value = `${prefix}: ${employee.nome}`
  popupSubtitle.value = 'O registro foi salvo com sucesso.'
  showPopup.value = true
  setTimeout(() => { showPopup.value = false }, 2000)
  success.value = `${prefix}: ${employee.nome}`
  setTimeout(() => { success.value = '' }, 3000)
}

async function handleVisitorMatched(employee) {
  let saved = false
  try {
    await registerLunchAsEmployee(employee)
    saved = true
  } catch (e) {
    if (e.message !== 'already') {
      console.error(e)
      return
    }
  }

  popupMessage.value = `Boa tentativa, ${employee.nome}!`
  popupSubtitle.value = saved
    ? 'Identificado(a) — seu almoço foi registrado como funcionário.'
    : 'Identificado(a) — você já está com almoço registrado hoje.'
  showPopup.value = true
  setTimeout(() => { showPopup.value = false }, 2500)
  success.value = `Boa tentativa, ${employee.nome}`
  setTimeout(() => { success.value = '' }, 3000)

  showVisitorRegister.value = false
  visitorName.value = ''
  cameraStatus.value = 'Reconhecimento ativo — posicione o rosto'
}

// Recarrega funcionários periodicamente para pegar novos cadastros faciais
setInterval(() => { loadEmployees() }, 60000)

// Filtro diário do histórico
setInterval(() => {
  const today = format(new Date(), 'yyyy-MM-dd')
  const hasOther = allRecords.value.some(r => r.dateKey !== today)
  if (hasOther) allRecords.value = allRecords.value.filter(r => r.dateKey === today)
}, 60000)
</script>

<style>
.card {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}
.grid-cols-3 button {
  transition: all 0.2s ease;
  font-weight: 600;
  min-height: 56px;
}
.grid-cols-3 button:active { transform: scale(0.95); }
button.w-full { transition: all 0.2s ease; min-height: 56px; }
button.w-full:active { transform: scale(0.98); }
</style>
