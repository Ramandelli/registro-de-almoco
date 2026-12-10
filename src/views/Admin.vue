<template>
  <div class="min-h-screen flex flex-col">
    <header class="bg-white py-6 text-center shadow-sm border-b border-gray-100 relative">
      <div class="absolute inset-x-0 top-0 h-1 header-banner"></div>
      <div class="flex justify-center mb-4">
        <img 
          src="https://firebasestorage.googleapis.com/v0/b/controlealmoco.firebasestorage.app/o/balanca.jpg?alt=media&token=21cda81a-9c37-491d-8395-05446bb2edda" 
          alt="Balanças Cianorte" 
          class="h-20 w-auto rounded-lg shadow-sm"
        >
      </div>
      <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-blue-900">BALANÇAS CIANORTE</h1>
      <div class="text-base sm:text-xl mt-1 text-blue-600 font-semibold tracking-wide">ADMINISTRATIVO</div>
    </header>

    <div class="flex flex-wrap justify-end items-center gap-2 sm:gap-3 px-4 py-3 bg-white/80 backdrop-blur border-b border-gray-100 shadow-sm">
      <router-link to="/" class="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm">Registro de Almoço</router-link>
      <button @click="logout" class="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg shadow-sm">Sair</button>
    </div>

    <main class="p-4 sm:p-6 w-full max-w-6xl mx-auto">
      <div class="card p-4 sm:p-6">

        <div class="border-b">
          <nav class="-mb-px flex space-x-4 sm:space-x-8 overflow-x-auto" aria-label="Tabs">
            <button @click="tab='cadastros'" :class="tab==='cadastros'?active:inactive">Cadastros</button>
            <button @click="tab='relatorios'" :class="tab==='relatorios'?active:inactive">Relatórios</button>
            <button @click="tab='refeicoes'" :class="tab==='refeicoes'?active:inactive">Cálculo de Refeições</button>
          </nav>
        </div>

        <div class="mt-6">
          <!-- Aba CÁLCULO DE REFEIÇÕES -->
          <div v-if="tab==='refeicoes'">
            <MealCalculation />
          </div>

          <!-- ABa CADASTROS -->
          <div v-if="tab==='cadastros'">
            <h3 class="font-semibold mb-3 text-blue-800">Cadastro de Funcionários</h3>
            
            <!-- Formulário de Cadastro/Edição -->
            <form @submit.prevent="saveEmployee" class="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
              <input 
                v-model="formNome" 
                placeholder="Nome completo" 
                class="border border-gray-300 rounded px-3 py-2 col-span-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <input 
                v-model="formNumeroRegistro" 
                placeholder="Número de registro" 
                class="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div class="flex gap-2 md:col-span-3">
                <button type="submit" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors">
                  {{ editingEmployee ? 'Atualizar' : 'Salvar Funcionário' }}
                </button>
                <button
                  v-if="editingEmployee"
                  type="button"
                  @click="cancelEdit"
                  class="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </form>
            
            <p v-if="empMsg" class="mt-2 text-sm" :class="empMsgClass">{{ empMsg }}</p>

            <!-- Lista de Funcionários com opções de Editar/Excluir -->
            <div class="mt-6">
              <h4 class="font-semibold mb-2 text-blue-800">Funcionários Cadastrados</h4>
              <div class="max-h-80 overflow-auto border rounded">
                <table class="w-full text-sm">
                  <thead class="bg-gray-50 sticky top-0">
                    <tr>
                      <th class="p-2 text-left">Nome</th>
                      <th class="p-2 text-center">Registro</th>
                      <th class="p-2 text-center">Rosto</th>
                      <th class="p-2 text-center">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="e in employees" :key="e.id" class="odd:bg-white even:bg-gray-50 hover:bg-gray-100">
                      <td class="p-2">{{ e.nome }}</td>
                      <td class="p-2 text-center">{{ e.numeroRegistro || '-' }}</td>
                      <td class="p-2 text-center">
                        <span v-if="e.faceDescriptor" class="inline-flex items-center gap-1 text-green-700 text-xs font-medium">
                          ✓ Cadastrado
                        </span>
                        <span v-else class="inline-flex items-center gap-1 text-gray-400 text-xs">
                          — Não cadastrado
                        </span>
                      </td>
                      <td class="p-2 text-center whitespace-nowrap">
                        <button @click="openFaceCapture(e)" class="text-purple-600 hover:text-purple-800 mx-1 text-sm" title="Cadastrar/Atualizar rosto">
                          📸 {{ e.faceDescriptor ? 'Atualizar Rosto' : 'Cadastrar Rosto' }}
                        </button>
                        <button @click="editEmployee(e)" class="text-green-600 hover:text-green-800 mx-1 text-sm" title="Editar">
                          ✏️ Editar
                        </button>
                        <button @click="confirmDelete(e)" class="text-red-600 hover:text-red-800 mx-1 text-sm" title="Excluir">
                          🗑️ Excluir
                        </button>
                      </td>
                    </tr>
                    <tr v-if="employees.length === 0">
                      <td colspan="4" class="p-4 text-center text-gray-500">
                        Nenhum funcionário cadastrado.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- Aba RELATÓRIOS -->
          <div v-if="tab==='relatorios'">
            <h3 class="font-semibold mb-3 text-blue-800">Relatórios de Refeições</h3>
            <div class="grid grid-cols-1 md:grid-cols-4 gap-3 mb-3">
              <div class="md:col-span-2">
                <label class="block text-sm mb-1 text-gray-700">Funcionário</label>
                <select v-model="filtEmployee" class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Todos</option>
                  <option v-for="e in employees" :value="e.id">{{ e.nome }} ({{ e.numeroRegistro }})</option>
                </select>
              </div>
              <div>
                <label class="block text-sm mb-1 text-gray-700">Data inicial</label>
                <input type="date" v-model="startDate" class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label class="block text-sm mb-1 text-gray-700">Data final</label>
                <input type="date" v-model="endDate" class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>

            <div class="flex gap-2 mb-3">
              <button @click="applyFilters" class="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors">Aplicar Filtros</button>
              <button @click="exportExcel" class="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors">Exportar Excel</button>
            </div>

            <div class="max-h-80 overflow-auto border rounded">
              <table class="w-full text-sm">
                <thead class="bg-gray-50 sticky top-0">
                  <tr>
                    <th class="p-2 text-left">Funcionário</th>
                    <th class="p-2 text-center">Registro</th>
                    <th class="p-2 text-center">Data</th>
                    <th class="p-2 text-center">Dia</th>
                    <th class="p-2 text-center">Hora</th>
                    <th class="p-2 text-center">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="r in filtered" :key="r.id" class="odd:bg-white even:bg-gray-50">
                    <td class="p-2">{{ r.employeeName }}</td>
                    <td class="p-2 text-center">{{ r.numeroRegistro || '-' }}</td>
                    <td class="p-2 text-center">{{ r.date }}</td>
                    <td class="p-2 text-center capitalize">{{ r.day }}</td>
                    <td class="p-2 text-center">{{ r.time }}</td>
                    <td class="p-2 text-center">
                      <button @click="openEditModal(r)" class="text-blue-600 hover:text-blue-800 text-sm">Editar Horário</button>
                    </td>
                  </tr>
                  <tr v-if="filtered.length === 0">
                    <td colspan="6" class="p-4 text-center text-gray-500">
                      Nenhum registro encontrado para os filtros selecionados.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p class="mt-2 text-sm text-gray-600">Total de refeições: {{ filtered.length }}</p>
          </div>
        </div>
      </div>
    </main>

    <!-- Modal de Captura Facial Automática -->
    <div v-if="showFaceCapture" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="closeFaceCapture">
      <div class="bg-white rounded-2xl p-6 w-[460px] max-w-[95vw] shadow-lg">
        <h4 class="font-semibold mb-1 text-blue-800">Cadastro Facial — {{ faceEmp?.nome }}</h4>
        <p class="text-sm text-gray-600 mb-3">A captura é automática. Siga as instruções na tela.</p>

        <div class="relative w-full bg-black rounded-lg overflow-hidden" style="aspect-ratio: 4/3;">
          <video ref="faceVideoEl" autoplay muted playsinline class="w-full h-full object-cover" style="transform: scaleX(-1);"></video>

          <div class="absolute inset-x-0 top-0 bg-black/60 text-white text-center text-sm py-2 px-3 font-medium">
            {{ faceInstruction }}
          </div>

          <div class="absolute inset-x-0 bottom-0 bg-black/60 text-white text-xs py-2 px-3 flex items-center justify-center gap-2">
            <span>Amostras:</span>
            <span v-for="i in totalSamples" :key="i"
              class="inline-block w-4 h-4 rounded-full border border-white/60"
              :class="i <= capturedCount ? 'bg-green-400' : 'bg-transparent'"></span>
            <span class="ml-1">{{ capturedCount }}/{{ totalSamples }}</span>
          </div>

          <div v-if="faceLoading" class="absolute inset-0 flex items-center justify-center bg-black/70 text-white text-sm">
            {{ faceLoadingMsg }}
          </div>
        </div>

        <p v-if="faceMsg" class="mt-3 text-sm text-center" :class="faceMsgClass">{{ faceMsg }}</p>

        <div class="flex justify-end gap-2 mt-4">
          <button @click="closeFaceCapture" class="px-3 py-2 bg-gray-200 hover:bg-gray-300 rounded transition-colors">Fechar</button>
        </div>
      </div>
    </div>

    <!-- Modal de Edição de Horário -->
    <div v-if="showEditModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="closeEditModal">
      <div class="bg-white rounded-2xl p-6 w-96 shadow-lg">
        <h4 class="font-semibold mb-4 text-blue-800">Editar Horário da Refeição</h4>
        <div class="space-y-4">
          <div>
            <label class="block text-sm mb-1 text-gray-700">Data</label>
            <input type="date" v-model="editDate" class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>
          <div>
            <label class="block text-sm mb-1 text-gray-700">Hora</label>
            <input type="time" v-model="editTime" class="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500">
          </div>
        </div>
        <div class="flex justify-end gap-2 mt-6">
          <button @click="saveEdit" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors">Salvar</button>
          <button @click="closeEditModal" class="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded transition-colors">Cancelar</button>
        </div>
      </div>
    </div>

    <!-- Modal de Confirmação de Exclusão -->
    <div v-if="showDeleteConfirm" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" @click.self="showDeleteConfirm=false">
      <div class="bg-white rounded-2xl p-6 w-96 shadow-lg">
        <h4 class="font-semibold mb-3 text-red-600">Confirmar Exclusão</h4>
        <p class="text-gray-700 mb-4">
          Tem certeza que deseja excluir o funcionário <strong>{{ employeeToDelete?.nome }}</strong>?
        </p>
        <p class="text-sm text-red-500 mb-4">
          ⚠️ Atenção: Todos os registros de refeições deste funcionário também serão excluídos!
        </p>
        <div class="flex justify-end gap-2">
          <button @click="deleteEmployee" class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors">
            Sim, Excluir
          </button>
          <button @click="showDeleteConfirm=false" class="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded transition-colors">
            Cancelar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { auth, db } from '../firebase'
import { signOut } from 'firebase/auth'
import { 
  addDoc, 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  updateDoc, 
  doc, 
  serverTimestamp,
  deleteDoc,
  getDocs,
  where
} from 'firebase/firestore'
import { loadFaceModels, getSingleFaceDescriptor, descriptorToArray } from '../utils/faceApi'
import * as XLSX from 'xlsx'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import MealCalculation from '../components/MealCalculation.vue'

const router = useRouter()
const tab = ref('cadastros')
const active = 'border-b-2 border-blue-600 text-blue-800 py-3 px-1 font-medium'
const inactive = 'border-b-2 border-transparent text-gray-500 hover:text-gray-700 py-3 px-1 font-medium'

// Formulário de funcionário
const formNome = ref('')
const formNumeroRegistro = ref('')
const editingEmployee = ref(null) // Armazena o funcionário sendo editado
const empMsg = ref('')
const empMsgClass = ref('text-gray-700')

// Listas de dados
const employees = ref([])
const records = ref([])
const filtered = ref([])

// Filtros para relatórios
const filtEmployee = ref('')
const startDate = ref('')
const endDate = ref('')

// Modal de Captura Facial (automática)
const showFaceCapture = ref(false)
const faceEmp = ref(null)
const faceVideoEl = ref(null)
const faceLoading = ref(false)
const faceLoadingMsg = ref('')
const faceMsg = ref('')
const faceMsgClass = ref('text-gray-700')
const faceInstruction = ref('Posicione seu rosto no centro')
const totalSamples = 3
const capturedCount = ref(0)
let faceStream = null
let faceLoopActive = false
let capturedDescriptors = []
// Sequência de poses: cada uma exige condição diferente para capturar
const captureSteps = [
  { key: 'frontal', instruction: '👀 Olhe para frente, mantenha o rosto centralizado' },
  { key: 'near',    instruction: '👉 Aproxime-se um pouco da câmera' },
  { key: 'far',     instruction: '👈 Afaste-se um pouco da câmera' }
]
let lastCaptureAt = 0
let baselineRatio = 0.3
let stepStartedAt = 0


// Modal de Edição de Horário
const showEditModal = ref(false)
const currentRecord = ref(null)
const editDate = ref('')
const editTime = ref('')

// Modal de Confirmação de Exclusão
const showDeleteConfirm = ref(false)
const employeeToDelete = ref(null)

// Logout
const logout = async () => { 
  await signOut(auth); 
  router.replace('/admin')
}

// Salvar (criar ou atualizar) funcionário
const saveEmployee = async () => {
  empMsg.value = ''
  
  if (!formNome.value.trim()) { 
    empMsg.value = 'Informe o nome do funcionário.'; 
    empMsgClass.value = 'text-red-600'; 
    return 
  }

  try {
    if (editingEmployee.value) {
      // MODO EDIÇÃO - Atualizar funcionário existente
      const employeeRef = doc(db, 'employees', editingEmployee.value.id)
      
      await updateDoc(employeeRef, { 
        nome: formNome.value.trim(), 
        numeroRegistro: formNumeroRegistro.value.trim() || ''
      })
      
      empMsg.value = 'Funcionário atualizado com sucesso!'
      empMsgClass.value = 'text-green-600'
      
      // Limpar formulário e sair do modo edição
      cancelEdit()
    } else {
      // MODO CRIAÇÃO - Adicionar novo funcionário
      await addDoc(collection(db, 'employees'), {
        nome: formNome.value.trim(),
        numeroRegistro: formNumeroRegistro.value.trim() || '',
        createdAt: serverTimestamp()
      })

      formNome.value = ''
      formNumeroRegistro.value = ''
      empMsg.value = 'Funcionário cadastrado! Agora clique em "Cadastrar Rosto" na lista abaixo.'
      empMsgClass.value = 'text-green-600'
    }
    
    // Limpar mensagem após 3 segundos
    setTimeout(() => { empMsg.value = '' }, 3000)
    
  } catch (error) {
    console.error('Erro ao salvar funcionário:', error)
    empMsg.value = 'Erro ao salvar funcionário. Tente novamente.'
    empMsgClass.value = 'text-red-600'
  }
}

// Carregar dados do funcionário para edição
const editEmployee = (employee) => {
  editingEmployee.value = employee
  formNome.value = employee.nome
  formNumeroRegistro.value = employee.numeroRegistro || ''
  empMsg.value = `Editando: ${employee.nome}`
  empMsgClass.value = 'text-blue-600'
  
  // Rolar para o topo da página onde fica o formulário
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// Cancelar edição
const cancelEdit = () => {
  editingEmployee.value = null
  formNome.value = ''
  formNumeroRegistro.value = ''
  empMsg.value = ''
}

// Confirmar exclusão de funcionário
const confirmDelete = (employee) => {
  employeeToDelete.value = employee
  showDeleteConfirm.value = true
}

// Excluir funcionário e todos os seus registros de refeições
const deleteEmployee = async () => {
  if (!employeeToDelete.value) return
  
  try {
    const employeeId = employeeToDelete.value.id
    
    // Buscar todos os registros de refeições deste funcionário
    const recordsQuery = query(
      collection(db, 'lunchRecords'), 
      where('employeeId', '==', employeeId)
    )
    const recordsSnapshot = await getDocs(recordsQuery)
    
    // Excluir cada registro de refeição
    const deletePromises = recordsSnapshot.docs.map(docSnap => 
      deleteDoc(doc(db, 'lunchRecords', docSnap.id))
    )
    
    await Promise.all(deletePromises)
    
    // Excluir o funcionário
    await deleteDoc(doc(db, 'employees', employeeId))
    
    empMsg.value = `Funcionário "${employeeToDelete.value.nome}" e seus ${recordsSnapshot.size} registro(s) de refeição foram excluídos.`
    empMsgClass.value = 'text-green-600'
    
    // Fechar modal e limpar dados
    showDeleteConfirm.value = false
    employeeToDelete.value = null
    
    setTimeout(() => { empMsg.value = '' }, 4000)
    
  } catch (error) {
    console.error('Erro ao excluir funcionário:', error)
    empMsg.value = 'Erro ao excluir funcionário. Tente novamente.'
    empMsgClass.value = 'text-red-600'
    showDeleteConfirm.value = false
  }
}

// Carregar listas do Firebase
onMounted(async () => {
  // Lista de funcionários
  const qEmployees = query(collection(db, 'employees'), orderBy('nome', 'asc'))
  onSnapshot(qEmployees, snap => { 
    employees.value = snap.docs.map(d => ({ id: d.id, ...d.data() })) 
  })
  
  // Lista de registros de refeições
  const qRecords = query(collection(db, 'lunchRecords'), orderBy('dateKey', 'desc'))
  onSnapshot(qRecords, snap => { 
    records.value = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    applyFilters() 
  })
})

// ===== Captura Facial Automática =====
const openFaceCapture = async (emp) => {
  faceEmp.value = emp
  faceMsg.value = ''
  faceInstruction.value = 'Carregando...'
  showFaceCapture.value = true
  faceLoading.value = true
  faceLoadingMsg.value = 'Carregando modelos de reconhecimento...'
  capturedDescriptors = []
  capturedCount.value = 0
  lastCaptureAt = 0
  baselineRatio = 0.3
  stepStartedAt = 0

  try {
    await loadFaceModels()
    faceLoadingMsg.value = 'Iniciando câmera...'
    faceStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } })
    await new Promise(r => setTimeout(r, 100))
    if (faceVideoEl.value) {
      faceVideoEl.value.srcObject = faceStream
      await faceVideoEl.value.play()
    }
    faceLoading.value = false
    faceInstruction.value = captureSteps[0].instruction
    faceLoopActive = true
    autoCaptureLoop()
  } catch (e) {
    console.error(e)
    faceMsg.value = 'Erro ao iniciar câmera: ' + (e.message || e)
    faceMsgClass.value = 'text-red-600'
    faceLoading.value = false
  }
}

const closeFaceCapture = () => {
  faceLoopActive = false
  if (faceStream) {
    faceStream.getTracks().forEach(t => t.stop())
    faceStream = null
  }
  if (faceVideoEl.value) faceVideoEl.value.srcObject = null
  showFaceCapture.value = false
  faceEmp.value = null
  faceMsg.value = ''
  capturedDescriptors = []
  capturedCount.value = 0
}

// Calcula brilho médio de uma amostra do frame (0-255)
function estimateBrightness(video) {
  try {
    const w = 80, h = 60
    const canvas = document.createElement('canvas')
    canvas.width = w; canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, w, h)
    const data = ctx.getImageData(0, 0, w, h).data
    let sum = 0
    const step = 4 * 4 // amostra 1 em cada 4 pixels
    let count = 0
    for (let i = 0; i < data.length; i += step) {
      sum += 0.299 * data[i] + 0.587 * data[i+1] + 0.114 * data[i+2]
      count++
    }
    return sum / count
  } catch { return 128 }
}

async function autoCaptureLoop() {
  while (faceLoopActive && capturedCount.value < totalSamples) {
    try {
      const video = faceVideoEl.value
      if (!video || video.readyState < 2) { await new Promise(r=>setTimeout(r,250)); continue }

      const brightness = estimateBrightness(video)
      if (brightness < 55) {
        faceInstruction.value = '💡 Iluminação insuficiente'
        await new Promise(r=>setTimeout(r,300)); continue
      }

      const result = await getSingleFaceDescriptor(video)
      if (!result) {
        faceInstruction.value = '🙂 Nenhum rosto detectado — posicione-se em frente à câmera'
        await new Promise(r=>setTimeout(r,300)); continue
      }

      const box = result.detection.box
      const vw = video.videoWidth || 640
      const ratio = box.width / vw
      const step = captureSteps[capturedCount.value]
      if (!stepStartedAt) stepStartedAt = Date.now()
      const elapsed = Date.now() - stepStartedAt

      // Regras por etapa (relativas ao tamanho medido na pose frontal)
      let ok = false
      if (step.key === 'frontal') {
        if (ratio < 0.15) faceInstruction.value = '➡️ Aproxime-se um pouco'
        else if (ratio > 0.6) faceInstruction.value = '⬅️ Afaste-se um pouco'
        else { ok = true; faceInstruction.value = '✅ Ótimo! Mantenha assim...' }
      } else if (step.key === 'near') {
        if (ratio > baselineRatio * 1.12) { ok = true; faceInstruction.value = '✅ Ótimo! Mantenha assim...' }
        else faceInstruction.value = step.instruction
      } else if (step.key === 'far') {
        if (ratio < baselineRatio * 0.9) { ok = true; faceInstruction.value = '✅ Ótimo! Mantenha assim...' }
        else faceInstruction.value = step.instruction
      }

      // Fallback: após 8s tentando a pose, aceita qualquer rosto detectado
      if (!ok && elapsed > 8000) {
        ok = true
        faceInstruction.value = '✅ Capturando...'
      }

      // Debounce entre capturas (evita duplicar mesma pose)
      const now = Date.now()
      if (ok && now - lastCaptureAt > 800) {
        capturedDescriptors.push(descriptorToArray(result.descriptor))
        if (step.key === 'frontal') baselineRatio = ratio
        capturedCount.value++
        lastCaptureAt = now
        stepStartedAt = 0
        if (capturedCount.value < totalSamples) {
          faceInstruction.value = captureSteps[capturedCount.value].instruction
          await new Promise(r=>setTimeout(r,700))
        }
      } else {
        await new Promise(r=>setTimeout(r,250))
      }

    } catch (e) {
      console.error('Erro captura:', e)
      await new Promise(r=>setTimeout(r,400))
    }
  }

  if (faceLoopActive && capturedCount.value >= totalSamples) {
    await saveFaceDescriptors()
  }
}

async function saveFaceDescriptors() {
  try {
    faceInstruction.value = '💾 Salvando...'
    await updateDoc(doc(db, 'employees', faceEmp.value.id), {
      faceDescriptors: capturedDescriptors.map(d => ({ v: d })),
      faceDescriptor: capturedDescriptors[0], // compat com registros antigos
      faceUpdatedAt: serverTimestamp()
    })
    faceMsg.value = '✅ Rosto cadastrado com sucesso!'
    faceMsgClass.value = 'text-green-600'
    setTimeout(() => closeFaceCapture(), 1200)
  } catch (e) {
    console.error(e)
    faceMsg.value = 'Erro ao salvar. Tente novamente.'
    faceMsgClass.value = 'text-red-600'
  }
}

// Abrir modal de edição de horário
const openEditModal = (record) => {
  currentRecord.value = record
  const [day, month, year] = record.date.split('/')
  editDate.value = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  editTime.value = record.time
  showEditModal.value = true
}

// Fechar modal de edição de horário
const closeEditModal = () => {
  showEditModal.value = false
  currentRecord.value = null
  editDate.value = ''
  editTime.value = ''
}

// Salvar edição de horário
const saveEdit = async () => {
  if (!editDate.value || !editTime.value) {
    alert('Preencha data e hora!')
    return
  }

  try {
    const [year, month, day] = editDate.value.split('-')
    const newDate = `${day}/${month}/${year}`
    const newDateKey = editDate.value
    const dateObj = parseISO(editDate.value)
    const newDay = format(dateObj, 'EEEE', { locale: ptBR })

    await updateDoc(doc(db, 'lunchRecords', currentRecord.value.id), {
      date: newDate,
      dateKey: newDateKey,
      day: newDay,
      time: editTime.value
    })

    closeEditModal()
    alert('Horário atualizado com sucesso!')
  } catch (error) {
    console.error('Erro ao atualizar:', error)
    alert('Erro ao atualizar horário')
  }
}

// Aplicar filtros nos relatórios
const applyFilters = () => {
  let data = [...records.value]
  
  if (filtEmployee.value) {
    data = data.filter(r => r.employeeId === filtEmployee.value)
  }
  
  if (startDate.value) {
    const filterStartDate = new Date(startDate.value)
    filterStartDate.setHours(0, 0, 0, 0)
    data = data.filter(r => {
      const recordDate = new Date(r.dateKey)
      recordDate.setHours(0, 0, 0, 0)
      return recordDate >= filterStartDate
    })
  }
  
  if (endDate.value) {
    const filterEndDate = new Date(endDate.value)
    filterEndDate.setHours(23, 59, 59, 999)
    data = data.filter(r => {
      const recordDate = new Date(r.dateKey)
      recordDate.setHours(0, 0, 0, 0)
      return recordDate <= filterEndDate
    })
  }
  
  filtered.value = data
}

// Exportar para Excel
const exportExcel = () => {
  if (!filtered.value.length) {
    alert('Nenhum registro para exportar.')
    return
  }
  
  const rows = filtered.value.map(r => ({
    'Nome do Funcionário': r.employeeName || '',
    'Número de Registro': r.numeroRegistro || '',
    'Data': r.date || '',
    'Dia da Semana': r.day || '',
    'Horário': r.time || ''
  }))

  rows.push({
    'Nome do Funcionário': 'TOTAL DE REFEIÇÕES:',
    'Número de Registro': filtered.value.length,
    'Data': '',
    'Dia da Semana': '',
    'Horário': ''
  })

  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(rows)
  
  const colWidths = [
    { wch: 28 },
    { wch: 18 },
    { wch: 12 },
    { wch: 15 },
    { wch: 10 }
  ]
  ws['!cols'] = colWidths

  const range = XLSX.utils.decode_range(ws['!ref'])
  if (!ws['!merges']) ws['!merges'] = []
  ws['!merges'].push({
    s: { r: range.e.r, c: 0 },
    e: { r: range.e.r, c: 1 }
  })

  XLSX.utils.book_append_sheet(wb, ws, 'Relatório de Refeições')
  XLSX.writeFile(wb, `relatorio_refeicoes_${format(new Date(), 'yyyy-MM-dd_HH-mm')}.xlsx`)
}
</script>

<style scoped>
button, input, select {
  transition: all 0.2s ease;
}

button:hover {
  transform: translateY(-1px);
}

th {
  background-color: #f9fafb;
  position: sticky;
  top: 0;
  z-index: 10;
}
</style>