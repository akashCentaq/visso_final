<template>
  <div class=" bg-gray-50" style="height: calc(100vh - 4rem)">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Header - Fixed -->
      <div class="py-6 bg-gray-50">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Profile</h1>
            <p class="mt-1 text-sm text-gray-600">Manage your account and organization</p>
          </div>
          <div v-if="user" class="flex items-center space-x-2 px-3 py-1.5 bg-white rounded-lg border border-gray-200">
            <div class="w-2 h-2 bg-green-500 rounded-full"></div>
            <span class="text-sm font-medium text-gray-700">Active</span>
          </div>
        </div>
      </div>

      <!-- Tabs - Sticky -->
      <div class="sticky top-0 z-10 bg-gray-50 pb-4">
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-1">
          <nav class="flex space-x-1">
            <button
              @click="activeTab = 'profile'"
              :class="[
                'flex-1 flex items-center justify-center py-2.5 px-4 rounded-md font-medium text-sm transition-colors',
                activeTab === 'profile'
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              ]"
            >
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              User Profile
            </button>
            <button
              @click="activeTab = 'organization'"
              :class="[
                'flex-1 flex items-center justify-center py-2.5 px-4 rounded-md font-medium text-sm transition-colors',
                activeTab === 'organization'
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              ]"
            >
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              Organization
            </button>
          </nav>
        </div>
      </div>

      <!-- Scrollable Content Area -->
      <div class="pb-8" style="max-height: calc(100vh - 16rem); overflow-y: auto;">
        <!-- Profile Tab -->
        <div v-if="activeTab === 'profile'">
          <div v-if="isLoadingUser" class="flex flex-col items-center justify-center py-12">
            <div class="animate-spin rounded-full h-12 w-12 border-2 border-gray-900 border-t-transparent"></div>
            <p class="mt-4 text-sm text-gray-600">Loading profile...</p>
          </div>

          <div v-else-if="user" class="space-y-6">
            <!-- Profile Card -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200">
              <div class="px-6 py-8">
                <div class="flex items-center space-x-4">
                  <div class="w-16 h-16 rounded-full bg-gray-900 flex items-center justify-center text-2xl font-bold text-white">
                    {{ user.username?.charAt(0).toUpperCase() || 'U' }}
                  </div>
                  <div>
                    <h2 class="text-xl font-semibold text-gray-900">{{ user.username }}</h2>
                    <span :class="[
                      'inline-block mt-1 px-2.5 py-0.5 rounded text-xs font-medium',
                      user.role === 'admin' ? 'bg-blue-100 text-blue-800' :
                      user.role === 'artist' ? 'bg-purple-100 text-purple-800' :
                      'bg-gray-100 text-gray-800'
                    ]">
                      {{ user.role.toUpperCase() }}
                    </span>
                  </div>
                </div>

                <div class="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <dt class="text-xs font-medium text-gray-500 uppercase tracking-wider">Username</dt>
                    <dd class="mt-1 text-sm text-gray-900">{{ user.username }}</dd>
                  </div>
                  <div>
                    <dt class="text-xs font-medium text-gray-500 uppercase tracking-wider">Email</dt>
                    <dd class="mt-1 text-sm text-gray-900">{{ user.email }}</dd>
                  </div>
                  <div>
                    <dt class="text-xs font-medium text-gray-500 uppercase tracking-wider">Role</dt>
                    <dd class="mt-1 text-sm text-gray-900 capitalize">{{ user.role }}</dd>
                  </div>
                  <div>
                    <dt class="text-xs font-medium text-gray-500 uppercase tracking-wider">Organization ID</dt>
                    <dd class="mt-1 text-sm text-gray-900">{{ user.organization_id || 'N/A' }}</dd>
                  </div>
                </div>
              </div>
            </div>

            <!-- Account Settings -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 class="text-sm font-semibold text-gray-900 mb-4">Account Settings</h3>
              <div class="flex flex-wrap gap-3">
                <button class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                  Change Password
                </button>
                <button class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                  Edit Profile
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Organization Tab -->
        <div v-if="activeTab === 'organization'">
          <div v-if="isLoadingOrg" class="flex flex-col items-center justify-center py-12">
            <div class="animate-spin rounded-full h-12 w-12 border-2 border-gray-900 border-t-transparent"></div>
            <p class="mt-4 text-sm text-gray-600">Loading organization...</p>
          </div>

          <div v-else-if="currentOrganization" class="space-y-6">
            <!-- Organization Details -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200">
              <div class="px-6 py-8">
                <div class="flex items-start justify-between">
                  <div class="flex items-center space-x-4">
                    <div class="w-16 h-16 rounded-lg bg-gray-900 flex items-center justify-center text-2xl font-bold text-white">
                      {{ currentOrganization.name?.charAt(0).toUpperCase() || 'O' }}
                    </div>
                    <div>
                      <h2 class="text-xl font-semibold text-gray-900">{{ currentOrganization.name }}</h2>
                      <span :class="[
                        'inline-block mt-1 px-2.5 py-0.5 rounded text-xs font-medium',
                        currentOrganization.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      ]">
                        {{ currentOrganization.is_active ? 'ACTIVE' : 'INACTIVE' }}
                      </span>
                    </div>
                  </div>
                </div>

                <div v-if="currentOrganization.description" class="mt-4 p-3 bg-gray-50 rounded-lg">
                  <p class="text-sm text-gray-700">{{ currentOrganization.description }}</p>
                </div>

                <div class="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div>
                    <dt class="text-xs font-medium text-gray-500 uppercase tracking-wider">Contact Email</dt>
                    <dd class="mt-1 text-sm text-gray-900">{{ currentOrganization.contact_email || 'Not set' }}</dd>
                  </div>
                  <div>
                    <dt class="text-xs font-medium text-gray-500 uppercase tracking-wider">Contact Phone</dt>
                    <dd class="mt-1 text-sm text-gray-900">{{ currentOrganization.contact_phone || 'Not set' }}</dd>
                  </div>
                  <div>
                    <dt class="text-xs font-medium text-gray-500 uppercase tracking-wider">Website</dt>
                    <dd class="mt-1 text-sm">
                      <a v-if="currentOrganization.website" :href="currentOrganization.website" target="_blank" class="text-gray-900 hover:underline">
                        {{ currentOrganization.website }}
                      </a>
                      <span v-else class="text-gray-900">Not set</span>
                    </dd>
                  </div>
                  <div class="sm:col-span-2 lg:col-span-3">
                    <dt class="text-xs font-medium text-gray-500 uppercase tracking-wider">Address</dt>
                    <dd class="mt-1 text-sm text-gray-900">{{ currentOrganization.address || 'Not set' }}</dd>
                  </div>
                </div>

                <div class="mt-6 pt-6 border-t border-gray-200">
                  <h4 class="text-xs font-medium text-gray-500 uppercase tracking-wider mb-4">Statistics</h4>
                  <div class="grid grid-cols-3 gap-4">
                    <div class="text-center p-4 bg-gray-50 rounded-lg">
                      <div class="text-2xl font-bold text-gray-900">{{ currentOrganization.users_count || 0 }}</div>
                      <div class="text-xs text-gray-600 mt-1">Users</div>
                    </div>
                    <div class="text-center p-4 bg-gray-50 rounded-lg">
                      <div class="text-2xl font-bold text-gray-900">{{ currentOrganization.orders_count || 0 }}</div>
                      <div class="text-xs text-gray-600 mt-1">Orders</div>
                    </div>
                    <div class="text-center p-4 bg-gray-50 rounded-lg">
                      <div class="text-2xl font-bold text-gray-900">{{ currentOrganization.assets_count || 0 }}</div>
                      <div class="text-xs text-gray-600 mt-1">Assets</div>
                    </div>
                  </div>
                </div>

                <div class="mt-6 pt-6 border-t border-gray-200">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-gray-600">
                    <div>
                      <span class="font-medium">Created:</span> {{ formatDate(currentOrganization.created_at) }}
                    </div>
                    <div>
                      <span class="font-medium">Updated:</span> {{ formatDate(currentOrganization.updated_at) }}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Assets Section -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div class="flex items-center justify-between mb-6">
                <h3 class="text-sm font-semibold text-gray-900">Organization Assets</h3>
                <button @click="showUploadModal = true" class="inline-flex items-center px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                  </svg>
                  Upload Asset
                </button>
              </div>

              <div v-if="isLoadingAssets" class="flex justify-center py-12">
                <div class="animate-spin rounded-full h-12 w-12 border-2 border-gray-900 border-t-transparent"></div>
              </div>

              <div v-else-if="organizationAssets.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div v-for="asset in organizationAssets" :key="asset.id" class="border border-gray-200 rounded-lg overflow-hidden hover:border-gray-300 transition-colors">
                  <div class="h-40 bg-gray-100 flex items-center justify-center">
                    <img v-if="isImage(asset.asset_type)" :src="asset.storage_url" :alt="asset.asset_name" class="w-full h-full object-cover" />
                    <svg v-else class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div class="p-4">
                    <h4 class="text-sm font-medium text-gray-900 truncate">{{ asset.asset_name }}</h4>
                    <div class="mt-2 flex items-center gap-2">
                      <span class="inline-block px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded capitalize">{{ asset.asset_category }}</span>
                      <span class="text-xs text-gray-500">{{ formatFileSize(asset.file_size) }}</span>
                    </div>
                    <div class="mt-3 flex gap-2">
                      <a :href="asset.storage_url" target="_blank" class="flex-1 inline-flex items-center justify-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded-md text-gray-700 hover:bg-gray-50">
                        View
                      </a>
                      <button @click="confirmDeleteAsset(asset)" class="inline-flex items-center justify-center px-3 py-1.5 bg-red-50 border border-red-200 text-xs font-medium rounded-md text-red-700 hover:bg-red-100">
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div v-else class="text-center py-12">
                <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                <h3 class="mt-2 text-sm font-medium text-gray-900">No assets</h3>
                <p class="mt-1 text-sm text-gray-500">Get started by uploading an asset.</p>
                <div class="mt-6">
                  <button @click="showUploadModal = true" class="inline-flex items-center px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-md hover:bg-gray-800">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Upload Asset
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div v-else class="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
            <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <h3 class="mt-2 text-sm font-medium text-gray-900">No organization found</h3>
            <p class="mt-1 text-sm text-gray-500">You are not associated with any organization.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Upload Modal -->
    <div v-if="showUploadModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="closeUploadModal"></div>
        <div class="relative inline-block bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-lg sm:w-full">
          <div class="bg-white px-6 py-4 border-b border-gray-200">
            <h3 class="text-lg font-medium text-gray-900">Upload Asset</h3>
          </div>
          <div class="bg-white px-6 py-4 space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">File</label>
              <input ref="fileInput" type="file" @change="handleFileSelect" class="block w-full text-sm text-gray-900 border border-gray-300 rounded-md cursor-pointer bg-white focus:outline-none" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Name</label>
              <input v-model="uploadForm.assetName" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-gray-900 focus:border-gray-900" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select v-model="uploadForm.assetCategory" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-1 focus:ring-gray-900 focus:border-gray-900">
                <option value="">Select category</option>
                <option value="branding">Branding</option>
                <option value="document">Document</option>
                <option value="media">Media</option>
                <option value="template">Template</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <div class="bg-gray-50 px-6 py-4 flex justify-end gap-3">
            <button @click="closeUploadModal" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
              Cancel
            </button>
            <button @click="handleUpload" :disabled="!canUpload || isUploading" class="px-4 py-2 bg-gray-900 text-white rounded-md text-sm font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed">
              {{ isUploading ? 'Uploading...' : 'Upload' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Modal -->
    <div v-if="showDeleteModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" @click="showDeleteModal = false"></div>
        <div class="relative inline-block bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-lg sm:w-full">
          <div class="bg-white px-6 py-4">
            <h3 class="text-lg font-medium text-gray-900">Delete Asset</h3>
            <p class="mt-2 text-sm text-gray-500">Are you sure you want to delete this asset? This action cannot be undone.</p>
          </div>
          <div class="bg-gray-50 px-6 py-4 flex justify-end gap-3">
            <button @click="showDeleteModal = false" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
              Cancel
            </button>
            <button @click="deleteAsset" class="px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700">
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth.store'
import { useOrganizationStore } from '@/stores/organization.store'
import { useOrganizationAsset } from '@/composables/useOrganizationAsset'

const authStore = useAuthStore()
const organizationStore = useOrganizationStore()
const { selectFile, clearFile, uploadAsset, selectedFile, formatFileSize } = useOrganizationAsset()

const activeTab = ref<'profile' | 'organization'>('profile')
const isLoadingUser = ref(false)
const isLoadingOrg = ref(false)
const isLoadingAssets = ref(false)
const showUploadModal = ref(false)
const showDeleteModal = ref(false)
const assetToDelete = ref(null)

const uploadForm = ref({
  assetName: '',
  assetCategory: '',
  description: '',
  isPublic: true
})

const user = computed(() => authStore.user)
const currentOrganization = computed(() => organizationStore.currentOrganization)
const organizationAssets = computed(() => organizationStore.organizationAssets)
const isUploading = computed(() => organizationStore.isUploadingAsset)

const canUpload = computed(() => {
  return selectedFile.value && uploadForm.value.assetName.trim() !== '' && uploadForm.value.assetCategory !== ''
})

const isImage = (mimeType: string | null) => {
  if (!mimeType) return false
  return mimeType.startsWith('image/')
}

const formatDate = (dateString: string) => {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (file) {
    selectFile(file)
    uploadForm.value.assetName = file.name.split('.').slice(0, -1).join('.')
  }
}

const handleUpload = async () => {
  if (!canUpload.value || !user.value?.organization_id) return

  try {
    const asset = await uploadAsset({
      organizationId: user.value.organization_id,
      assetName: uploadForm.value.assetName,
      assetCategory: uploadForm.value.assetCategory as any,
      description: uploadForm.value.description || undefined,
      isPublic: uploadForm.value.isPublic
    })

    if (asset) {
      closeUploadModal()
      await loadOrganizationAssets()
    }
  } catch (error: any) {
    console.error('Upload failed:', error)
  }
}

const closeUploadModal = () => {
  showUploadModal.value = false
  clearFile()
  uploadForm.value = { assetName: '', assetCategory: '', description: '', isPublic: true }
}

const confirmDeleteAsset = (asset: any) => {
  assetToDelete.value = asset
  showDeleteModal.value = true
}

const deleteAsset = async () => {
  if (!assetToDelete.value || !user.value?.organization_id) return

  try {
    await organizationStore.deleteOrganizationAsset(user.value.organization_id, assetToDelete.value.id)
    showDeleteModal.value = false
    assetToDelete.value = null
  } catch (error) {
    console.error('Failed to delete asset:', error)
  }
}

const loadOrganizationAssets = async () => {
  if (!user.value?.organization_id) return

  try {
    isLoadingAssets.value = true
    await organizationStore.fetchOrganizationAssets(user.value.organization_id)
  } catch (error) {
    console.error('Failed to load assets:', error)
  } finally {
    isLoadingAssets.value = false
  }
}

onMounted(async () => {
  if (user.value?.organization_id) {
    isLoadingOrg.value = true
    try {
      await organizationStore.fetchOrganizationById(user.value.organization_id)
      await loadOrganizationAssets()
    } catch (error) {
      console.error('Failed to load organization:', error)
    } finally {
      isLoadingOrg.value = false
    }
  }
})
</script>