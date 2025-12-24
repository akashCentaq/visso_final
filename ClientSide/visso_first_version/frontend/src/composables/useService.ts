import { ref, computed } from 'vue'
import { serviceService, type Service, type ServiceData } from '@/services/service.service'

export function useService() {
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const services = ref<Service[]>([])
  const currentService = ref<Service | null>(null)

  // Computed properties
  const serviceCount = computed(() => services.value.length)
  
  const sortedServices = computed(() => 
    [...services.value].sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
  )

  // Fetch all services with optional filters
  const fetchServices = async (searchQuery?: string, creatorId?: number): Promise<void> => {
    try {
      isLoading.value = true
      error.value = null
      
      const response = await serviceService.getServices(searchQuery, creatorId)
      services.value = response.services || []
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch services'
      services.value = []
    } finally {
      isLoading.value = false
    }
  }

  // Fetch a single service by ID
  const fetchServiceById = async (serviceId: number): Promise<Service | null> => {
    try {
      isLoading.value = true
      error.value = null
      
      const service = await serviceService.getServiceById(serviceId)
      currentService.value = service
      return service
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch service details'
      return null
    } finally {
      isLoading.value = false
    }
  }

  // Fetch a single service by unique ID
  const fetchServiceByUniqueId = async (serviceUniqueId: string): Promise<Service | null> => {
    try {
      isLoading.value = true
      error.value = null
      
      const service = await serviceService.getServiceByUniqueId(serviceUniqueId)
      currentService.value = service
      return service
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch service details'
      return null
    } finally {
      isLoading.value = false
    }
  }

  // Create a new service (Admin only)
  const createService = async (serviceData: ServiceData): Promise<boolean> => {
    try {
      isLoading.value = true
      error.value = null
      
      const response = await serviceService.createService(serviceData)
      
      // Add new service to the list
      services.value.unshift(response.service)
      currentService.value = response.service
      
      return true
    } catch (err: any) {
      error.value = err.message || 'Failed to create service'
      return false
    } finally {
      isLoading.value = false
    }
  }

  // Update a service (Admin only)
  const updateService = async (serviceId: number, serviceData: Partial<ServiceData>): Promise<boolean> => {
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
      
      return true
    } catch (err: any) {
      error.value = err.message || 'Failed to update service'
      return false
    } finally {
      isLoading.value = false
    }
  }

  // Delete a service (Admin only)
  const deleteService = async (serviceId: number): Promise<boolean> => {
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
      
      return true
    } catch (err: any) {
      error.value = err.message || 'Failed to delete service'
      return false
    } finally {
      isLoading.value = false
    }
  }

  // Search services by name or unique ID
  const searchServices = async (query: string): Promise<void> => {
    try {
      isLoading.value = true
      error.value = null
      
      const response = await serviceService.searchServices(query)
      services.value = response.services || []
    } catch (err: any) {
      error.value = err.message || 'Failed to search services'
      services.value = []
    } finally {
      isLoading.value = false
    }
  }

  // Get service by ID from local array
  const getServiceById = (serviceId: number): Service | undefined => {
    return services.value.find(s => s.id === serviceId)
  }

  // Get service by unique ID from local array
  const getServiceByUniqueId = (serviceUniqueId: string): Service | undefined => {
    return services.value.find(s => s.service_unique_id === serviceUniqueId)
  }

  // Refresh services (alias for fetchServices)
  const refreshServices = async (): Promise<void> => {
    await fetchServices()
  }

  // Reset state
  const resetState = () => {
    error.value = null
  }

  // Clear services
  const clearServices = () => {
    services.value = []
    currentService.value = null
  }

  // Set current service
  const setCurrentService = (service: Service | null) => {
    currentService.value = service
  }

  return {
    // State
    isLoading,
    error,
    services,
    currentService,
    
    // Computed
    serviceCount,
    sortedServices,
    
    // Methods
    fetchServices,
    fetchServiceById,
    fetchServiceByUniqueId,
    createService,
    updateService,
    deleteService,
    searchServices,
    getServiceById,
    getServiceByUniqueId,
    refreshServices,
    resetState,
    clearServices,
    setCurrentService,
  }
}