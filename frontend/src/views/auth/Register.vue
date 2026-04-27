<template>
  <v-container fluid class="fill-height">
    <v-row align="center" justify="center">
      <v-col cols="12" sm="8" md="6" lg="4">
        <v-card class="pa-8" elevation="24" rounded="xl">
          <div class="text-center mb-6">
            <v-icon size="64" color="secondary">mdi-account-plus</v-icon>
            <h1 class="text-h4 mt-4" style="background: linear-gradient(135deg, #667eea, #764ba2); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">Create Account</h1>
            <p class="text-subtitle-1 text-grey">Join our community</p>
          </div>

          <v-form @submit.prevent="handleRegister">
            <v-text-field
              v-model="form.username"
              label="Username"
              variant="outlined"
              prepend-inner-icon="mdi-account"
              required
            ></v-text-field>

            <v-text-field
              v-model="form.full_name"
              label="Full Name"
              variant="outlined"
              prepend-inner-icon="mdi-card-account-details"
              required
            ></v-text-field>

            <v-text-field
              v-model="form.email"
              label="Email"
              type="email"
              variant="outlined"
              prepend-inner-icon="mdi-email"
              required
            ></v-text-field>

            <v-text-field
              v-model="form.password"
              label="Password"
              type="password"
              variant="outlined"
              prepend-inner-icon="mdi-lock"
              required
            ></v-text-field>

            <v-btn
              type="submit"
              color="secondary"
              size="large"
              block
              :loading="loading"
              class="mt-4"
            >
              Sign Up
            </v-btn>

            <div class="text-center mt-4">
              <span class="text-grey">Already have an account? </span>
              <router-link to="/login" style="color: #667eea; text-decoration: none;">Sign In</router-link>
            </div>
          </v-form>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const form = ref({
  username: '',
  full_name: '',
  email: '',
  password: '',
})
const loading = ref(false)

const handleRegister = async () => {
  loading.value = true
  const result = await authStore.register(form.value)
  loading.value = false
  
  if (result.success) {
    router.push('/dashboard')
  } else {
    alert(result.message || 'Registration failed')
  }
}
</script>
