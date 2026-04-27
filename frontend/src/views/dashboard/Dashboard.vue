<template>
  <v-layout>
    <v-app-bar color="primary" prominent>
      <v-toolbar-title class="text-h5">
        <span class="font-weight-bold">Abel</span> Portfolio
      </v-toolbar-title>
      <v-spacer></v-spacer>
      <v-btn @click="logout" variant="text">
        Logout
        <v-icon end>mdi-logout</v-icon>
      </v-btn>
    </v-app-bar>

    <v-main class="bg-grey-lighten-4">
      <v-container fluid>
        <v-row class="mb-6">
          <v-col cols="12">
            <v-card class="pa-6" color="primary" variant="tonal">
              <div class="d-flex justify-space-between align-center">
                <div>
                  <div class="text-h4 font-weight-bold">
                    Welcome back, {{ authStore.userName }}!
                  </div>
                  <div class="text-subtitle-1 mt-2">
                    Here's what's happening with your portfolio today.
                  </div>
                </div>
                <v-avatar size="80" color="white">
                  <v-icon size="48" color="primary">mdi-account-circle</v-icon>
                </v-avatar>
              </div>
            </v-card>
          </v-col>
        </v-row>

        <v-row>
          <v-col cols="12">
            <v-card elevation="2" rounded="xl">
              <v-card-title class="text-h5">
                Dashboard Overview
              </v-card-title>
              <v-card-text>
                <p>Welcome to your portfolio dashboard!</p>
                <v-divider class="my-4"></v-divider>
                <p class="text-success">✅ Backend connected successfully!</p>
                <p class="text-primary">✅ Frontend running on port 5173</p>
                <p class="text-secondary">✅ Ready to add your content</p>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>
      </v-container>
    </v-main>
  </v-layout>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const logout = () => {
  authStore.logout()
  router.push('/login')
}
</script>
