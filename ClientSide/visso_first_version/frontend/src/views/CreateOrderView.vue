<template>
  <div class="min-h-[calc(100vh-4rem)] bg-gray-100">
    <!-- Main Content -->
    <main class="p-4 h-full">
      <!-- Header -->
      <div class="flex justify-between gap-4 w-full mb-4 text-2xl font-semibold text-gray-700 bg-white p-6 rounded-lg shadow">
        <h1>Create Your Order</h1>
        <Button 
          variant="outline" 
          @click="handleSubmitOrder"
          :disabled="order.isSubmitting.value || !canSubmit"
        >
          {{ order.isSubmitting.value ? 'Submitting...' : 'Submit Order' }}
        </Button>
      </div>

      <!-- Success Message -->
      <div
        v-if="order.success.value"
        class="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded relative"
        role="alert"
      >
        <span class="block sm:inline">✓ Order submitted successfully!</span>
        <button
          @click="order.resetState()"
          class="absolute top-0 bottom-0 right-0 px-4 py-3"
        >
          <span class="text-xl">&times;</span>
        </button>
      </div>

      <!-- Error Message -->
      <div
        v-if="order.error.value || service.error.value"
        class="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative"
        role="alert"
      >
        <span class="block sm:inline">{{ order.error.value || service.error.value }}</span>
        <button
          @click="order.resetState(); service.resetState()"
          class="absolute top-0 bottom-0 right-0 px-4 py-3"
        >
          <span class="text-xl">&times;</span>
        </button>
      </div>

      <!-- Service Selection -->
      <div class="mb-4 bg-white p-6 rounded-lg shadow">
        <label for="service-select" class="block text-lg font-medium text-gray-700 mb-2">
          Select Service <span class="text-red-500">*</span>
        </label>
        <select
          id="service-select"
          v-model="selectedServiceId"
          class="p-3 focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border border-gray-200 rounded-md"
          :class="{ 'border-red-300': !selectedServiceId && showValidation }"
        >
          <option :value="null">-- Select a Service --</option>
          <option 
            v-for="serviceItem in service.services.value" 
            :key="serviceItem.id" 
            :value="serviceItem.id"
          >
            {{ serviceItem.service_name }} ({{ serviceItem.service_unique_id }})
          </option>
        </select>
        <p v-if="!selectedServiceId && showValidation" class="mt-1 text-sm text-red-600">
          Please select a service to continue
        </p>
        <p v-if="service.isLoading.value" class="mt-2 text-sm text-gray-500">
          Loading services...
        </p>
      </div>

      <!-- Main Form -->
      <div class="mb-8 flex justify-between gap-4 w-full">
        <FileUploadComponent />
        
        <div class="bg-white p-6 rounded-lg shadow w-1/2">
          <!-- Order Description -->
          <div class="mb-4">
            <label for="order-description" class="block text-lg font-medium text-gray-700 mb-2">
              Order Description
            </label>
            <textarea
              id="order-description"
              v-model="orderDescription"
              rows="4"
              class="p-4 focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border border-gray-200 rounded-md"
              placeholder="Enter your order description here..."
            ></textarea>
          </div>

          <!-- Reference Links -->
          <div>
            <label class="block text-lg font-medium text-gray-700 mb-2">
              Reference Links
            </label>
            <div class="space-y-2">
              <div
                v-for="(link, index) in referenceLinks"
                :key="index"
                class="flex gap-2"
              >
                <input
                  v-model="referenceLinks[index]"
                  type="url"
                  class="p-2 focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border border-gray-200 rounded-md"
                  placeholder="https://example.com"
                />
                <button
                  @click="removeLink(index)"
                  class="px-3 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
                  type="button"
                >
                  <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <button
              @click="addLink"
              class="mt-2 inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              type="button"
            >
              <svg class="h-5 w-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              Add Reference Link
            </button>
          </div>

          <!-- Optional Fields -->
          <div class="mt-4 grid grid-cols-2 gap-4">
            <!-- Priority -->
            <div>
              <label for="priority-select" class="block text-sm font-medium text-gray-700 mb-1">
                Priority
              </label>
              <select
                id="priority-select"
                v-model="orderPriority"
                class="p-2 focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border border-gray-200 rounded-md"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <!-- Deadline -->
            <div>
              <label for="deadline-input" class="block text-sm font-medium text-gray-700 mb-1">
                Deadline (Optional)
              </label>
              <input
                id="deadline-input"
                v-model="orderDeadline"
                type="datetime-local"
                class="p-2 focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border border-gray-200 rounded-md"
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import FileUploadComponent from '@/components/FileUploadComponent.vue'
import Button from '@/components/ui/button/Button.vue'
import { useFileUpload } from '@/composables/useFileUpload'
import { useOrder } from '@/composables/useOrder'
import { useService } from '@/composables/useService'

const router = useRouter()
const authStore = useAuthStore()
const fileUpload = useFileUpload()
const order = useOrder()
const service = useService()

// Form state
const selectedServiceId = ref<number | null>(null)
const orderDescription = ref('')
const referenceLinks = ref<string[]>([''])
const orderPriority = ref<'low' | 'medium' | 'high' | 'urgent'>('medium')
const orderDeadline = ref<string>('')
const showValidation = ref(false)

// Load services on component mount
onMounted(async () => {
  await service.fetchServices()
})

const addLink = () => {
  referenceLinks.value.push('')
}

const removeLink = (index: number) => {
  referenceLinks.value.splice(index, 1)
}

const canSubmit = computed(() => {
  return (
    selectedServiceId.value !== null &&
    (orderDescription.value.trim() !== '' ||
      referenceLinks.value.some((link) => link.trim() !== '') ||
      fileUpload.uploadedFiles.value.length > 0)
  )
})

const handleSubmitOrder = async () => {
  showValidation.value = true

  if (!canSubmit.value) {
    return
  }

  // Check if user is authenticated
  if (!authStore.user?.id) {
    order.error.value = 'You must be logged in to submit an order'
    return
  }

  // Get file URLs from uploaded files
  const fileUrls = fileUpload.uploadedFiles.value.map((file) => file.url)

  // Filter out empty reference links
  const validReferenceLinks = referenceLinks.value.filter((link) => link.trim() !== '')

  const orderData = {
    client_id: authStore.user?.id,
    service_id: selectedServiceId.value!,
    description: orderDescription.value.trim(),
    reference_links: validReferenceLinks,
    file_urls: fileUrls,
    priority: orderPriority.value,
    deadline: orderDeadline.value || undefined,
  }

  const response = await order.submitOrder(orderData)

  if (response.success) {
    // Reset form after successful submission
    selectedServiceId.value = null
    orderDescription.value = ''
    referenceLinks.value = ['']
    orderPriority.value = 'medium'
    orderDeadline.value = ''
    showValidation.value = false
    
    // Clear uploaded files from UI after successful order submission
    fileUpload.clearUploadedFromUI()
    
    // Optional: Redirect to orders page
    setTimeout(() => {
      router.push('/createOrder')
    }, 2000)
  }
}
</script>

<style scoped>
/* Add any custom styles here if needed */
</style>