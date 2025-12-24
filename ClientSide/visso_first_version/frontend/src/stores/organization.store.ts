import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { 
  organizationService, 
  type Organization, 
  type OrganizationAsset, 
  type OrganizationData 
} from '@/services/organization.service'

export const useOrganizationStore = defineStore('organization', () => {
  // State
  const organizations = ref<Organization[]>([])
  const currentOrganization = ref<Organization | null>(null)
  const organizationAssets = ref<OrganizationAsset[]>([])
  const isLoading = ref(false)
  const isUploadingAsset = ref(false)
  const uploadProgress = ref(0)
  const error = ref<string | null>(null)

  // Getters
  const organizationCount = computed(() => organizations.value.length)
  const activeOrganizations = computed(() => 
    organizations.value.filter(org => org.is_active)
  )
  const sortedOrganizations = computed(() => 
    [...organizations.value].sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
  )
  const assetsByCategory = computed(() => {
    const categories: Record<string, OrganizationAsset[]> = {
      branding: [],
      document: [],
      media: [],
      template: [],
      other: []
    }
    
    organizationAssets.value.forEach(asset => {
      categories[asset.asset_category].push(asset)
    })
    
    return categories
  })

  // Actions - Organizations
  async function fetchOrganizations(): Promise<void> {
    try {
      isLoading.value = true
      error.value = null

      const response = await organizationService.getOrganizations()
      organizations.value = response.organizations

      console.log('✅ Organizations fetched successfully:', organizations.value.length)
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to fetch organizations'
      error.value = errorMessage
      console.error('❌ Fetch organizations error:', errorMessage)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function fetchOrganizationById(organizationId: number): Promise<Organization> {
    try {
      isLoading.value = true
      error.value = null

      const organization = await organizationService.getOrganizationById(organizationId)
      currentOrganization.value = organization

      console.log('✅ Organization fetched successfully:', organization.name)
      return organization
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to fetch organization'
      error.value = errorMessage
      console.error('❌ Fetch organization error:', errorMessage)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function createOrganization(organizationData: OrganizationData): Promise<Organization> {
    try {
      isLoading.value = true
      error.value = null

      const response = await organizationService.createOrganization(organizationData)
      
      // Add new organization to the list
      organizations.value.unshift(response.organization)
      currentOrganization.value = response.organization

      console.log('✅ Organization created successfully:', response.organization.name)
      return response.organization
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to create organization'
      error.value = errorMessage
      console.error('❌ Create organization error:', errorMessage)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function updateOrganization(organizationId: number, organizationData: Partial<OrganizationData>): Promise<Organization> {
    try {
      isLoading.value = true
      error.value = null

      const response = await organizationService.updateOrganization(organizationId, organizationData)
      
      // Update organization in the list
      const index = organizations.value.findIndex(org => org.id === organizationId)
      if (index !== -1) {
        organizations.value[index] = response.organization
      }
      
      // Update current organization if it's the one being updated
      if (currentOrganization.value?.id === organizationId) {
        currentOrganization.value = response.organization
      }

      console.log('✅ Organization updated successfully:', response.organization.name)
      return response.organization
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to update organization'
      error.value = errorMessage
      console.error('❌ Update organization error:', errorMessage)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function deleteOrganization(organizationId: number): Promise<void> {
    try {
      isLoading.value = true
      error.value = null

      await organizationService.deleteOrganization(organizationId)
      
      // Remove organization from the list
      organizations.value = organizations.value.filter(org => org.id !== organizationId)
      
      // Clear current organization if it's the one being deleted
      if (currentOrganization.value?.id === organizationId) {
        currentOrganization.value = null
      }

      console.log('✅ Organization deleted successfully')
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to delete organization'
      error.value = errorMessage
      console.error('❌ Delete organization error:', errorMessage)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function activateOrganization(organizationId: number): Promise<void> {
    try {
      error.value = null
      const response = await organizationService.activateOrganization(organizationId)
      
      // Update organization in the list
      const index = organizations.value.findIndex(org => org.id === organizationId)
      if (index !== -1) {
        organizations.value[index] = response.organization
      }
      
      console.log('✅ Organization activated successfully')
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to activate organization'
      error.value = errorMessage
      console.error('❌ Activate organization error:', errorMessage)
      throw err
    }
  }

  async function deactivateOrganization(organizationId: number): Promise<void> {
    try {
      error.value = null
      const response = await organizationService.deactivateOrganization(organizationId)
      
      // Update organization in the list
      const index = organizations.value.findIndex(org => org.id === organizationId)
      if (index !== -1) {
        organizations.value[index] = response.organization
      }
      
      console.log('✅ Organization deactivated successfully')
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to deactivate organization'
      error.value = errorMessage
      console.error('❌ Deactivate organization error:', errorMessage)
      throw err
    }
  }

  // Actions - Organization Assets
  async function fetchOrganizationAssets(
    organizationId: number,
    category?: string,
    isPublic?: boolean
  ): Promise<void> {
    try {
      isLoading.value = true
      error.value = null

      const response = await organizationService.getOrganizationAssets(organizationId, category, isPublic)
      organizationAssets.value = response.assets

      console.log('✅ Organization assets fetched successfully:', organizationAssets.value.length)
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to fetch organization assets'
      error.value = errorMessage
      console.error('❌ Fetch organization assets error:', errorMessage)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function uploadOrganizationAsset(
    organizationId: number,
    file: File,
    assetName: string,
    assetCategory: OrganizationAsset['asset_category'],
    description?: string,
    isPublic?: boolean
  ): Promise<OrganizationAsset> {
    try {
      isUploadingAsset.value = true
      uploadProgress.value = 0
      error.value = null

      const response = await organizationService.uploadOrganizationAsset(
        organizationId,
        file,
        assetName,
        assetCategory,
        description,
        isPublic,
        (progress) => {
          uploadProgress.value = progress
        }
      )

      // Add new asset to the list
      organizationAssets.value.unshift(response.asset)

      console.log('✅ Organization asset uploaded successfully:', response.asset.asset_name)
      return response.asset
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to upload asset'
      error.value = errorMessage
      console.error('❌ Upload asset error:', errorMessage)
      throw err
    } finally {
      isUploadingAsset.value = false
      uploadProgress.value = 0
    }
  }

  async function deleteOrganizationAsset(organizationId: number, assetId: number): Promise<void> {
    try {
      error.value = null

      await organizationService.deleteOrganizationAsset(organizationId, assetId)
      
      // Remove asset from the list
      organizationAssets.value = organizationAssets.value.filter(asset => asset.id !== assetId)

      console.log('✅ Organization asset deleted successfully')
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to delete asset'
      error.value = errorMessage
      console.error('❌ Delete asset error:', errorMessage)
      throw err
    }
  }

  // Utility functions
  function setCurrentOrganization(organization: Organization | null): void {
    currentOrganization.value = organization
  }

  function clearError(): void {
    error.value = null
  }

  function clearOrganizations(): void {
    organizations.value = []
    currentOrganization.value = null
  }

  function clearAssets(): void {
    organizationAssets.value = []
  }

  function getOrganizationById(organizationId: number): Organization | undefined {
    return organizations.value.find(org => org.id === organizationId)
  }

  return {
    // State
    organizations,
    currentOrganization,
    organizationAssets,
    isLoading,
    isUploadingAsset,
    uploadProgress,
    error,

    // Getters
    organizationCount,
    activeOrganizations,
    sortedOrganizations,
    assetsByCategory,

    // Actions - Organizations
    fetchOrganizations,
    fetchOrganizationById,
    createOrganization,
    updateOrganization,
    deleteOrganization,
    activateOrganization,
    deactivateOrganization,

    // Actions - Assets
    fetchOrganizationAssets,
    uploadOrganizationAsset,
    deleteOrganizationAsset,

    // Utility
    setCurrentOrganization,
    clearError,
    clearOrganizations,
    clearAssets,
    getOrganizationById,
  }
})