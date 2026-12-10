import { createRouter, createWebHistory } from 'vue-router'
import Register from './views/Register.vue'
import AdminLogin from './views/AdminLogin.vue'
import Admin from './views/Admin.vue'
import { auth } from './firebase'

const routes = [
  { path: '/', name: 'register', component: Register },
  { path: '/admin', name: 'admin-login', component: AdminLogin },
  { path: '/admin/dashboard', name: 'admin', component: Admin, meta: { requiresAuth: true } }
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth && !auth.currentUser) return next({ name: 'admin-login' })
  next()
})

export default router
