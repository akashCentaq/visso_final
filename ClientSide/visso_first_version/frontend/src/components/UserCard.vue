<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAsyncState } from '@/composables/useAsyncState'
import { userService } from '@/services/user.service'
import type { User } from '@/types'

// Props
interface Props {
  userId?: string
  showAvatar?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  showAvatar: true
})

// Emits
interface Emits {
  (e: 'userLoaded', user: User): void
  (e: 'error', error: Error): void
}

const emit = defineEmits<Emits>()

// State
const localUser = ref<User | null>(null)

// Async state management
const { data: user, isLoading, error, execute } = useAsyncState(
  async () => {
    if (props.userId) {
      return await userService.getUserById(props.userId)
    }
    return await userService.getCurrentUser()
  },
  false // Don't execute immediately
)

// Computed
const displayName = computed(() => {
  return user.value?.name || 'Unknown User'
})

const avatarUrl = computed(() => {
  return user.value?.avatar || '/default-avatar.png'
})

// Methods
async function loadUser() {
  await execute()
  if (user.value) {
    emit('userLoaded', user.value)
  }
  if (error.value) {
    emit('error', error.value)
  }
}

async function refreshUser() {
  await loadUser()
}

// Lifecycle
onMounted(() => {
  loadUser()
})

// Expose methods to parent
defineExpose({
  refreshUser
})
</script>

<template>
  <div class="user-card">
    <div v-if="isLoading" class="loading">
      Loading user...
    </div>

    <div v-else-if="error" class="error">
      Error: {{ error.message }}
    </div>

    <div v-else-if="user" class="user-content">
      <img 
        v-if="showAvatar" 
        :src="avatarUrl" 
        :alt="displayName"
        class="avatar"
      />
      
      <div class="user-info">
        <h3>{{ displayName }}</h3>
        <p class="email">{{ user.email }}</p>
        <span class="role-badge" :class="`role-${user.role}`">
          {{ user.role }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.user-card {
  padding: 1rem;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: white;

  .loading,
  .error {
    text-align: center;
    padding: 2rem;
  }

  .error {
    color: #d32f2f;
  }

  .user-content {
    display: flex;
    gap: 1rem;
    align-items: center;

    .avatar {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      object-fit: cover;
    }

    .user-info {
      flex: 1;

      h3 {
        margin: 0 0 0.25rem;
        font-size: 1.25rem;
      }

      .email {
        margin: 0 0 0.5rem;
        color: #666;
        font-size: 0.875rem;
      }

      .role-badge {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 12px;
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;

        &.role-admin {
          background: #e3f2fd;
          color: #1976d2;
        }

        &.role-user {
          background: #f3e5f5;
          color: #7b1fa2;
        }

        &.role-guest {
          background: #fce4ec;
          color: #c2185b;
        }
      }
    }
  }
}
</style>