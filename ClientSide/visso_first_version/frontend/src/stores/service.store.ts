import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { serviceService, type Service, type ServiceData } from '@/services/service.service'

export const useServiceStore = defineStore('service', () => {
  // State
  const services = ref<Service[]>([])
  const currentService = ref<Service | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Getters
  const serviceCount = computed(() => services.value.length)
  const sortedServices = computed(() => 
    [...services.value].sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
  )

  // Actions
  async function fetchServices(searchQuery?: string, creatorId?: number): Promise<void> {
    try {
      isLoading.value = true
      error.value = null

      const response = await serviceService.getServices(searchQuery, creatorId)
      services.value = response.services

      console.log('✅ Services fetched successfully:', services.value.length)
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to fetch services'
      error.value = errorMessage
      console.error('❌ Fetch services error:', errorMessage)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function fetchServiceById(serviceId: number): Promise<Service> {
    try {
      isLoading.value = true
      error.value = null

      const service = await serviceService.getServiceById(serviceId)
      currentService.value = service

      console.log('✅ Service fetched successfully:', service.service_name)
      return service
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to fetch service'
      error.value = errorMessage
      console.error('❌ Fetch service error:', errorMessage)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function fetchServiceByUniqueId(serviceUniqueId: string): Promise<Service> {
    try {
      isLoading.value = true
      error.value = null

      const service = await serviceService.getServiceByUniqueId(serviceUniqueId)
      currentService.value = service

      console.log('✅ Service fetched successfully:', service.service_name)
      return service
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to fetch service'
      error.value = errorMessage
      console.error('❌ Fetch service error:', errorMessage)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function createService(serviceData: ServiceData): Promise<Service> {
    try {
      isLoading.value = true
      error.value = null

      const response = await serviceService.createService(serviceData)
      
      // Add new service to the list
      services.value.unshift(response.service)
      currentService.value = response.service

      console.log('✅ Service created successfully:', response.service.service_name)
      return response.service
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to create service'
      error.value = errorMessage
      console.error('❌ Create service error:', errorMessage)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function updateService(serviceId: number, serviceData: Partial<ServiceData>): Promise<Service> {
    try {
      isLoading.value = true
      error.value = null

      const response = await serviceService.updateService(serviceId, serviceData)
      
      // Update service in the list
      const index = services.value.findIndex(s => s.id === serviceId)
      if (index !== -1) {
        services.value[index] = response.service
      }
      
      // Update current service if it's the one being updated
      if (currentService.value?.id === serviceId) {
        currentService.value = response.service
      }

      console.log('✅ Service updated successfully:', response.service.service_name)
      return response.service
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to update service'
      error.value = errorMessage
      console.error('❌ Update service error:', errorMessage)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function deleteService(serviceId: number): Promise<void> {
    try {
      isLoading.value = true
      error.value = null

      await serviceService.deleteService(serviceId)
      
      // Remove service from the list
      services.value = services.value.filter(s => s.id !== serviceId)
      
      // Clear current service if it's the one being deleted
      if (currentService.value?.id === serviceId) {
        currentService.value = null
      }

      console.log('✅ Service deleted successfully')
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to delete service'
      error.value = errorMessage
      console.error('❌ Delete service error:', errorMessage)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function searchServices(query: string): Promise<void> {
    try {
      isLoading.value = true
      error.value = null

      const response = await serviceService.searchServices(query)
      services.value = response.services

      console.log('✅ Services search completed:', services.value.length, 'results')
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Failed to search services'
      error.value = errorMessage
      console.error('❌ Search services error:', errorMessage)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  function setCurrentService(service: Service | null): void {
    currentService.value = service
  }

  function clearError(): void {
    error.value = null
  }

  function clearServices(): void {
    services.value = []
    currentService.value = null
  }

  function getServiceById(serviceId: number): Service | undefined {
    return services.value.find(s => s.id === serviceId)
  }

  function getServiceByUniqueId(serviceUniqueId: string): Service | undefined {
    return services.value.find(s => s.service_unique_id === serviceUniqueId)
  }

  return {
    // State
    services,
    currentService,
    isLoading,
    error,

    // Getters
    serviceCount,
    sortedServices,

    // Actions
    fetchServices,
    fetchServiceById,
    fetchServiceByUniqueId,
    createService,
    updateService,
    deleteService,
    searchServices,
    setCurrentService,
    clearError,
    clearServices,
    getServiceById,
    getServiceByUniqueId,
  }
})