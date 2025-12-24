<!-- AdvertisementActions.vue -->
<template>
    <div class="flex flex-wrap gap-2 pt-4 border-t">
        <button
            @click="$emit('view')"
            class="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition text-sm font-medium"
        >
            View Details
        </button>

        <button
            v-if="canSubmit"
            @click="$emit('edit')"
            class="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition text-sm font-medium"
        >
            Edit
        </button>

        <button
            v-if="canSubmit"
            @click="$emit('submit')"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
        >
            Submit for Review
        </button>

        <button
            v-if="canRequestRevision"
            @click="$emit('request-revision')"
            class="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition text-sm font-medium"
        >
            Request Revision
        </button>

        <button
            v-if="canApprove"
            @click="$emit('approve')"
            class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium"
        >
            Approve
        </button>

        <!-- <button
            v-if="canReject"
            @click="$emit('reject')"
            class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm font-medium"
        >
            Reject
        </button> -->
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Advertisement } from '@/services/advertisement.service'

const props = defineProps<{
    advertisement: Advertisement
    userRole?: string
}>()

defineEmits<{
    view: []
    edit: []
    submit: []
    'request-revision': []
    approve: []
    reject: []
}>()

const isClientOrAdmin = computed(() => 
    props.userRole === 'client' || props.userRole === 'admin'
)

const canSubmit = computed(() => props.advertisement.status === 'draft')
const canRequestRevision = computed(() => 
    props.advertisement.status === 'submitted' && props.userRole === 'client'
)
const canApprove = computed(() => 
    props.advertisement.status === 'submitted' && props.userRole === 'client'
)
const canReject = computed(() => 
    (props.advertisement.status === 'submitted' || props.advertisement.status === 'approved') && 
    isClientOrAdmin.value
)
</script>