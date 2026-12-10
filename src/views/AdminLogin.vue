<template>
  <div class="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-gray-100">
    <div class="card bg-white max-w-md w-full p-8 rounded-xl shadow-lg">
      <!-- Logo da empresa com URL corrigida -->
      <div class="flex justify-center mb-6">
        <img 
          :src="imageUrl" 
          alt="Balanças Cianorte" 
          class="h-24 w-auto rounded-lg"
          @error="handleImageError"
        >
        
        <!-- Fallback visual caso a imagem não carregue -->
        <div v-if="imageFailedToLoad" class="h-24 w-24 flex items-center justify-center bg-gray-200 rounded-lg">
          <span class="text-gray-500 text-sm text-center">Logo<br>Balanças Cianorte</span>
        </div>
      </div>
      
      <h2 class="text-2xl font-bold text-center text-gray-800 mb-2">Balanças Cianorte</h2>
      <h3 class="text-xl font-bold text-center text-gray-600 mb-4">Login Administrativo</h3>
      
      <form @submit.prevent="login" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input v-model="email" type="email" class="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" required />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Senha</label>
          <input v-model="senha" type="password" class="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500" required />
        </div>
        <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg shadow-md shadow-blue-600/20">Entrar</button>
      </form>
      
      <p v-if="err" class="mt-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{{ err }}</p>
      
      <div class="mt-4 text-center">
        <router-link to="/" class="text-blue-600 hover:text-blue-800 text-sm font-medium">Voltar para Registro</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { auth } from '../firebase'
import { signInWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth'

const router = useRouter()
const email = ref('')
const senha = ref('')
const err = ref('')
const imageFailedToLoad = ref(false)

// URLs alternativas para a imagem
const imageUrls = [
  // URL direta do Firebase Storage
  'https://firebasestorage.googleapis.com/v0/b/controlealmoco.appspot.com/o/balanca.jpg?alt=media&token=21cda81a-9c37-491d-8395-05446bb2edda',
  
  // URL alternativa sem token (se as regras permitirem)
  'https://firebasestorage.googleapis.com/v0/b/controlealmoco.appspot.com/o/balanca.jpg?alt=media',
  
  // URL com domínio alternativo
  'https://firebasestorage.googleapis.com/v0/b/controlealmoco.firebasestorage.app/o/balanca.jpg?alt=media&token=21cda81a-9c37-491d-8395-05446bb2edda',
  
  // URL alternativa sem token com domínio alternativo
  'https://firebasestorage.googleapis.com/v0/b/controlealmoco.firebasestorage.app/o/balanca.jpg?alt=media'
]

// Seleciona a primeira URL para tentativa inicial
const imageUrl = ref(imageUrls[0])

onMounted(() => {
  onAuthStateChanged(auth, user => { 
    if (user) router.replace('/admin/dashboard') 
  })
})

const handleImageError = () => {
  console.error('Erro ao carregar a imagem, tentando alternativa...')
  
  // Encontra a próxima URL disponível
  const currentIndex = imageUrls.indexOf(imageUrl.value)
  if (currentIndex < imageUrls.length - 1) {
    imageUrl.value = imageUrls[currentIndex + 1]
  } else {
    imageFailedToLoad.value = true
    console.error('Todas as tentativas de carregar a imagem falharam')
  }
}

const login = async () => {
  try {
    await signInWithEmailAndPassword(auth, email.value, senha.value)
    router.replace('/admin/dashboard')
  } catch (e) { 
    console.error(e)
    
    if (e.code === 'auth/invalid-email') {
      err.value = 'Email inválido.'
    } else if (e.code === 'auth/user-disabled') {
      err.value = 'Esta conta foi desativada.'
    } else if (e.code === 'auth/user-not-found') {
      err.value = 'Usuário não encontrado.'
    } else if (e.code === 'auth/wrong-password') {
      err.value = 'Senha incorreta.'
    } else {
      err.value = 'Erro ao fazer login. Tente novamente.'
    }
  }
}
</script>

<style scoped>
.card {
  transition: all 0.3s ease;
}
.card:hover {
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
}
input, button {
  transition: all 0.3s ease;
}
input:focus {
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.3);
}
button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}
</style>