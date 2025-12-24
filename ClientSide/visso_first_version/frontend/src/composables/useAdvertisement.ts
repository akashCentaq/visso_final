// src/composables/useAdvertisement.ts

import { ref, computed } from 'vue'
import {
  advertisementService,
  type Advertisement,
  type CreateAdvertisementData
} from '@/services/advertisement.service'

export function useAdvertisement(orderId?: number) {
  const isLoading = ref(false)
  const isSubmitting = ref(false)
  const error = ref<string | null>(null)
  const success = ref(false)

  const advertisements = ref<Advertisement[]>([])
  const currentAdvertisement = ref<Advertisement | null>(null)

  // Computed helpers
  const sortedAdvertisements = computed(() =>
    [...advertisements.value].sort((a, b) => a.version_number - b.version_number)
  )

  const latestVersion = computed(() =>
    sortedAdvertisements.value[sortedAdvertisements.value.length - 1] || null
  )

  const finalAdvertisement = computed(() =>
    advertisements.value.find(a => a.is_final) || null
  )

  const draftAdvertisement = computed(() =>
    advertisements.value.find(a => a.status === 'draft') || null
  )

  const submittedAdvertisement = computed(() =>
    advertisements.value.find(a => a.status === 'submitted') || null
  )

  const hasPendingSubmission = computed(() => !!submittedAdvertisement.value)
  const hasRevisionRequest = computed(() =>
    advertisements.value.some(a => a.status === 'revision_requested')
  )

  const fetchAdvertisements = async (orderId: number): Promise<void> => {
    try {
      isLoading.value = true
      error.value = null
      const ads = await advertisementService.getByOrder(orderId)
      advertisements.value = ads
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch advertisements'
      advertisements.value = []
    } finally {
      isLoading.value = false
    }
  }

  const fetchAdvertisementById = async (advId: number): Promise<Advertisement | null> => {
    try {
      isLoading.value = true
      error.value = null
      const adv = await advertisementService.getById(advId)
      currentAdvertisement.value = adv
      return adv
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch advertisement'
      return null
    } finally {
      isLoading.value = false
    }
  }

  const createAdvertisement = async (
    orderId: number,
    data: CreateAdvertisementData
  ): Promise<Advertisement | null> => {
    try {
      isSubmitting.value = true
      error.value = null
      success.value = false

      const adv = await advertisementService.create(orderId, data)
      advertisements.value.push(adv)
      currentAdvertisement.value = adv
      success.value = true
      return adv
    } catch (err: any) {
      error.value = err.message || 'Failed to create advertisement'
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  const updateAdvertisement = async (
    advId: number,
    data: Partial<CreateAdvertisementData>
  ): Promise<Advertisement | null> => {
    try {
      isSubmitting.value = true
      error.value = null
      const adv = await advertisementService.update(advId, data)
      const index = advertisements.value.findIndex(a => a.id === advId)
      if (index !== -1) advertisements.value[index] = adv
      currentAdvertisement.value = adv
      return adv
    } catch (err: any) {
      error.value = err.message || 'Failed to update advertisement'
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  const submitAdvertisement = async (advId: number): Promise<Advertisement | null> => {
    try {
      isSubmitting.value = true
      error.value = null
      const adv = await advertisementService.submit(advId)
      const index = advertisements.value.findIndex(a => a.id === advId)
      if (index !== -1) advertisements.value[index] = adv
      currentAdvertisement.value = adv
      return adv
    } catch (err: any) {
      error.value = err.message || 'Failed to submit advertisement'
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  const requestRevision = async (advId: number, notes: string): Promise<Advertisement | null> => {
    try {
      isSubmitting.value = true
      error.value = null
      const adv = await advertisementService.requestRevision(advId, notes)
      const index = advertisements.value.findIndex(a => a.id === advId)
      if (index !== -1) advertisements.value[index] = adv
      currentAdvertisement.value = adv
      return adv
    } catch (err: any) {
      error.value = err.message || 'Failed to request revision'
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  const approveAdvertisement = async (advId: number): Promise<Advertisement | null> => {
    try {
      isSubmitting.value = true
      error.value = null
      const adv = await advertisementService.approve(advId)
      advertisements.value = advertisements.value.map(a =>
        a.id === adv.id ? adv : { ...a, is_final: false }
      )
      currentAdvertisement.value = adv
      return adv
    } catch (err: any) {
      error.value = err.message || 'Failed to approve advertisement'
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  const rejectAdvertisement = async (advId: number, reason?: string): Promise<Advertisement | null> => {
    try {
      isSubmitting.value = true
      error.value = null
      const adv = await advertisementService.reject(advId, reason)
      const index = advertisements.value.findIndex(a => a.id === advId)
      if (index !== -1) advertisements.value[index] = adv
      currentAdvertisement.value = adv
      return adv
    } catch (err: any) {
      error.value = err.message || 'Failed to reject advertisement'
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  const refresh = async () => {
    if (orderId) await fetchAdvertisements(orderId)
  }

  const reset = () => {
    advertisements.value = []
    currentAdvertisement.value = null
    error.value = null
    success.value = false
  }

  // Auto-load if orderId is provided
  if (orderId) {
    fetchAdvertisements(orderId)
  }

  return {
    // State
    isLoading,
    isSubmitting,
    error,
    success,
    advertisements,
    currentAdvertisement,

    // Computed
    sortedAdvertisements,
    latestVersion,
    finalAdvertisement,
    draftAdvertisement,
    submittedAdvertisement,
    hasPendingSubmission,
    hasRevisionRequest,

    // Actions
    fetchAdvertisements,
    fetchAdvertisementById,
    createAdvertisement,
    updateAdvertisement,
    submitAdvertisement,
    requestRevision,
    approveAdvertisement,
    rejectAdvertisement,
    refresh,
    reset,
  }
}