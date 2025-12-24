import { ref } from 'vue'

export function useToast() {
  const toast = ref({
    show: false,
    type: 'success' as 'success' | 'error',
    message: ''
  })

  const showToast = (type: 'success' | 'error', message: string, duration = 3000) => {
    toast.value = {
      show: true,
      type,
      message
    }
    
    setTimeout(() => {
      toast.value.show = false
    }, duration)
  }

  const hideToast = () => {
    toast.value.show = false
  }

  return {
    toast,
    showToast,
    hideToast
  }
}