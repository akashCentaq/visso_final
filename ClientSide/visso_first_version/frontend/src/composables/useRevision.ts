// src/composables/useRevision.ts

import { ref, computed } from 'vue'
import {
  revisionService,
  type Revision,
  type CreateRevisionData,
  type AddFileData,
  type AddLinkData,
  type RevisionFile,
  type RevisionReferenceLink
} from '@/services/revision.service'

export function useRevision(orderId?: number, advertisementId?: number) {
  const isLoading = ref(false)
  const isSubmitting = ref(false)
  const error = ref<string | null>(null)
  const success = ref(false)

  const revisions = ref<Revision[]>([])
  const currentRevision = ref<Revision | null>(null)

  // Computed helpers
  const sortedRevisions = computed(() =>
    [...revisions.value].sort((a, b) => 
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
  )

  const pendingRevisions = computed(() =>
    revisions.value.filter(r => r.status === 'pending')
  )

  const inProgressRevisions = computed(() =>
    revisions.value.filter(r => r.status === 'in_progress')
  )

  const completedRevisions = computed(() =>
    revisions.value.filter(r => r.status === 'completed')
  )

  const cancelledRevisions = computed(() =>
    revisions.value.filter(r => r.status === 'cancelled')
  )

  const activeRevisions = computed(() =>
    revisions.value.filter(r => ['pending', 'in_progress'].includes(r.status))
  )

  const latestRevision = computed(() =>
    sortedRevisions.value[0] || null
  )

  const hasActiveRevision = computed(() =>
    activeRevisions.value.length > 0
  )

  const hasPendingRevision = computed(() =>
    pendingRevisions.value.length > 0
  )

  const fetchRevisions = async (orderId: number, status?: string): Promise<void> => {
    try {
      isLoading.value = true
      error.value = null
      const revs = await revisionService.getByOrder(orderId, status)
      revisions.value = revs
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch revisions'
      revisions.value = []
    } finally {
      isLoading.value = false
    }
  }

  const fetchRevisionsByAdvertisement = async (advertisementId: number): Promise<void> => {
    try {
      isLoading.value = true
      error.value = null
      const revs = await revisionService.getByAdvertisement(advertisementId)
      revisions.value = revs
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch revisions'
      revisions.value = []
    } finally {
      isLoading.value = false
    }
  }

  const fetchRevisionById = async (revisionId: number): Promise<Revision | null> => {
    try {
      isLoading.value = true
      error.value = null
      const rev = await revisionService.getById(revisionId)
      currentRevision.value = rev
      return rev
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch revision'
      return null
    } finally {
      isLoading.value = false
    }
  }

  const createRevision = async (
    advertisementId: number,
    data: CreateRevisionData
  ): Promise<Revision | null> => {
    try {
      isSubmitting.value = true
      error.value = null
      success.value = false

      const rev = await revisionService.create(advertisementId, data)
      revisions.value.unshift(rev)
      currentRevision.value = rev
      success.value = true
      return rev
    } catch (err: any) {
      error.value = err.message || 'Failed to create revision'
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  const updateRevisionStatus = async (
    revisionId: number,
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  ): Promise<Revision | null> => {
    try {
      isSubmitting.value = true
      error.value = null
      const rev = await revisionService.updateStatus(revisionId, status)
      const index = revisions.value.findIndex(r => r.id === revisionId)
      if (index !== -1) revisions.value[index] = rev
      if (currentRevision.value?.id === revisionId) currentRevision.value = rev
      return rev
    } catch (err: any) {
      error.value = err.message || 'Failed to update revision status'
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  const startRevision = async (revisionId: number): Promise<Revision | null> => {
    try {
      isSubmitting.value = true
      error.value = null
      const rev = await revisionService.start(revisionId)
      const index = revisions.value.findIndex(r => r.id === revisionId)
      if (index !== -1) revisions.value[index] = rev
      if (currentRevision.value?.id === revisionId) currentRevision.value = rev
      return rev
    } catch (err: any) {
      error.value = err.message || 'Failed to start revision'
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  const completeRevision = async (
    revisionId: number,
    newAdvertisementId: number
  ): Promise<Revision | null> => {
    try {
      isSubmitting.value = true
      error.value = null
      const rev = await revisionService.complete(revisionId, newAdvertisementId)
      const index = revisions.value.findIndex(r => r.id === revisionId)
      if (index !== -1) revisions.value[index] = rev
      if (currentRevision.value?.id === revisionId) currentRevision.value = rev
      return rev
    } catch (err: any) {
      error.value = err.message || 'Failed to complete revision'
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  const cancelRevision = async (revisionId: number): Promise<Revision | null> => {
    try {
      isSubmitting.value = true
      error.value = null
      const rev = await revisionService.cancel(revisionId)
      const index = revisions.value.findIndex(r => r.id === revisionId)
      if (index !== -1) revisions.value[index] = rev
      if (currentRevision.value?.id === revisionId) currentRevision.value = rev
      return rev
    } catch (err: any) {
      error.value = err.message || 'Failed to cancel revision'
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  const addFile = async (
    revisionId: number,
    data: AddFileData
  ): Promise<RevisionFile | null> => {
    try {
      isSubmitting.value = true
      error.value = null
      const file = await revisionService.addFile(revisionId, data)
      
      const index = revisions.value.findIndex(r => r.id === revisionId)
      if (index !== -1) {
        revisions.value[index].files.push(file)
      }
      if (currentRevision.value?.id === revisionId) {
        currentRevision.value.files.push(file)
      }
      
      return file
    } catch (err: any) {
      error.value = err.message || 'Failed to add file'
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  const addReferenceLink = async (
    revisionId: number,
    data: AddLinkData
  ): Promise<RevisionReferenceLink | null> => {
    try {
      isSubmitting.value = true
      error.value = null
      const link = await revisionService.addReferenceLink(revisionId, data)
      
      const index = revisions.value.findIndex(r => r.id === revisionId)
      if (index !== -1) {
        revisions.value[index].reference_links.push(link)
      }
      if (currentRevision.value?.id === revisionId) {
        currentRevision.value.reference_links.push(link)
      }
      
      return link
    } catch (err: any) {
      error.value = err.message || 'Failed to add reference link'
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  const deleteFile = async (revisionId: number, fileId: number): Promise<boolean> => {
    try {
      isSubmitting.value = true
      error.value = null
      await revisionService.deleteFile(fileId)
      
      const index = revisions.value.findIndex(r => r.id === revisionId)
      if (index !== -1) {
        revisions.value[index].files = revisions.value[index].files.filter(f => f.id !== fileId)
      }
      if (currentRevision.value?.id === revisionId) {
        currentRevision.value.files = currentRevision.value.files.filter(f => f.id !== fileId)
      }
      
      return true
    } catch (err: any) {
      error.value = err.message || 'Failed to delete file'
      return false
    } finally {
      isSubmitting.value = false
    }
  }

  const deleteReferenceLink = async (revisionId: number, linkId: number): Promise<boolean> => {
    try {
      isSubmitting.value = true
      error.value = null
      await revisionService.deleteReferenceLink(linkId)
      
      const index = revisions.value.findIndex(r => r.id === revisionId)
      if (index !== -1) {
        revisions.value[index].reference_links = revisions.value[index].reference_links.filter(
          l => l.id !== linkId
        )
      }
      if (currentRevision.value?.id === revisionId) {
        currentRevision.value.reference_links = currentRevision.value.reference_links.filter(
          l => l.id !== linkId
        )
      }
      
      return true
    } catch (err: any) {
      error.value = err.message || 'Failed to delete reference link'
      return false
    } finally {
      isSubmitting.value = false
    }
  }

  const refresh = async () => {
    if (orderId) {
      await fetchRevisions(orderId)
    } else if (advertisementId) {
      await fetchRevisionsByAdvertisement(advertisementId)
    }
  }

  const reset = () => {
    revisions.value = []
    currentRevision.value = null
    error.value = null
    success.value = false
  }

  // Auto-load if orderId or advertisementId is provided
  if (orderId) {
    fetchRevisions(orderId)
  } else if (advertisementId) {
    fetchRevisionsByAdvertisement(advertisementId)
  }

  return {
    // State
    isLoading,
    isSubmitting,
    error,
    success,
    revisions,
    currentRevision,

    // Computed
    sortedRevisions,
    pendingRevisions,
    inProgressRevisions,
    completedRevisions,
    cancelledRevisions,
    activeRevisions,
    latestRevision,
    hasActiveRevision,
    hasPendingRevision,

    // Actions
    fetchRevisions,
    fetchRevisionsByAdvertisement,
    fetchRevisionById,
    createRevision,
    updateRevisionStatus,
    startRevision,
    completeRevision,
    cancelRevision,
    addFile,
    addReferenceLink,
    deleteFile,
    deleteReferenceLink,
    refresh,
    reset,
  }
}