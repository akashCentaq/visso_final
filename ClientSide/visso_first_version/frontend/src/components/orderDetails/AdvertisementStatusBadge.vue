<!-- AdvertisementStatusBadge.vue -->
<template>
    <span
        :class="[
            'px-3 py-1 rounded-full text-xs font-semibold',
            getStatusClass()
        ]"
    >
        {{ formatStatus() }}
    </span>
</template>

<script setup lang="ts">
const props = defineProps<{
    status: 'draft' | 'submitted' | 'revision_requested' | 'approved' | 'rejected'
}>()

const formatStatus = () => {
    const map: Record<string, string> = {
        draft: 'Draft',
        submitted: 'Submitted',
        revision_requested: 'Revision Requested',
        approved: 'Approved',
        rejected: 'Rejected'
    }
    return map[props.status] || props.status
}

const getStatusClass = () => {
    const map: Record<string, string> = {
        draft: 'bg-gray-200 text-gray-800',
        submitted: 'bg-blue-100 text-blue-800',
        revision_requested: 'bg-orange-100 text-orange-800',
        approved: 'bg-emerald-100 text-emerald-800',
        rejected: 'bg-red-100 text-red-800'
    }
    return map[props.status] || 'bg-gray-100 text-gray-800'
}
</script>