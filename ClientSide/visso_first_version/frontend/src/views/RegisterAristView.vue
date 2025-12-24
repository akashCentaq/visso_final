<template>
    <div class="min-h-[calc(100vh-4rem)] bg-gray-50 py-12">
        <div class="container mx-auto px-4">
            <div class="max-w-2xl mx-auto">
                <!-- Header -->
                <div class="mb-8">
                    <h1 class="text-3xl font-bold text-gray-900 mb-2">
                        Register New Artist
                    </h1>
                    <p class="text-gray-600">
                        Add a new artist to the platform
                    </p>
                </div>

                <!-- Success Alert -->
                <div v-if="success && !error" class="mb-6 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">
                    <div class="flex items-center">
                        <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                        </svg>
                        <span>Artist created successfully!</span>
                    </div>
                </div>

                <!-- Error Alert -->
                <div v-if="error" class="mb-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
                    <div class="flex items-center">
                        <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
                        </svg>
                        <span>{{ error }}</span>
                    </div>
                </div>

                <!-- Form Card -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
                    <form @submit.prevent="handleSubmit" class="space-y-6">
                        <div>
                            <label for="full_name" class="block text-sm font-medium text-gray-700 mb-2">
                                Full Name
                            </label>
                            <input
                                type="text"
                                id="full_name"
                                v-model="formData.full_name"
                                required
                                :disabled="isSubmitting"
                                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                                placeholder="Enter artist's full name"
                            />
                        </div>

                        <div>
                            <label for="email" class="block text-sm font-medium text-gray-700 mb-2">
                                Email Address
                            </label>
                            <input
                                type="email"
                                id="email"
                                v-model="formData.email"
                                required
                                :disabled="isSubmitting"
                                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                                placeholder="artist@example.com"
                            />
                        </div>

                        <div>
                            <label for="phone" class="block text-sm font-medium text-gray-700 mb-2">
                                Phone Number
                            </label>
                            <input
                                type="tel"
                                id="phone"
                                v-model="formData.phone"
                                required
                                :disabled="isSubmitting"
                                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                                placeholder="+1234567890"
                            />
                        </div>

                        <div>
                            <label for="password" class="block text-sm font-medium text-gray-700 mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                id="password"
                                v-model="formData.password"
                                required
                                :disabled="isSubmitting"
                                minlength="6"
                                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                                placeholder="Set password (min 6 characters)"
                            />
                        </div>

                        <div class="flex gap-4 pt-4">
                            <button
                                type="submit"
                                :disabled="isSubmitting"
                                class="flex-1 bg-purple-600 text-white font-medium py-2.5 px-4 rounded-lg hover:bg-purple-700 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                            >
                                <svg v-if="isSubmitting" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                {{ isSubmitting ? 'Creating...' : 'Create Artist' }}
                            </button>
                            <router-link
                                to="/admin/dashboard"
                                class="flex-1 bg-gray-100 text-gray-700 font-medium py-2.5 px-4 rounded-lg hover:bg-gray-200 transition duration-200 text-center"
                            >
                                Cancel
                            </router-link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUser } from '@/composables/useUser'

const router = useRouter()
const { createUser, isSubmitting, error, success } = useUser()

const formData = reactive({
    email: '',
    password: '',
    name: '',
    full_name: '',
    role: 'artist' as const,
    phone: ''
})

const handleSubmit = async () => {
    try {
        // Reset previous errors
        error.value = null
        success.value = false

        // Prepare user data
        const userData = {
            email: formData.email,
            password: formData.password,
            role: formData.role,
            name: formData.full_name
        }

        // Create the artist user
        const response = await createUser(userData)

        if (response.success) {
            // Reset form
            formData.email = ''
            formData.password = ''
            formData.full_name = ''
            formData.phone = ''

            // Redirect after a short delay
            setTimeout(() => {
                router.push('/allArtists')
            }, 2000)
        }
    } catch (err) {
        console.error('Artist creation error:', err)
    }
}
</script>