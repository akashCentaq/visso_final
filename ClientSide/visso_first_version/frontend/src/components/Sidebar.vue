<script lang="ts">
export const description = 'A sidebar that collapses to icons.'
export const iframeHeight = '800px'
export const containerClass = 'w-full h-full'
</script>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppSidebar from '@/components/AppSidebar.vue'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Separator } from '@/components/ui/separator'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'

const route = useRoute()

// Define breadcrumb structure based on routes
const breadcrumbs = computed(() => {
  const crumbs: Array<{ label: string; path?: string }> = []
  
  // Map routes to breadcrumb hierarchy
  const routeMap: Record<string, Array<{ label: string; path?: string }>> = {
    dashboard: [{ label: 'Dashboard' }],
    createOrder: [{ label: 'Orders', path: '/myOrders' }, { label: 'Create Order' }],
    myOrders: [{ label: 'Orders' }, { label: 'My Orders' }],
    'order-detail': [{ label: 'Orders', path: '/myOrders' }, { label: 'Order Details' }],
    uploadAdvertisement: [{ label: 'Admin', path: '/admin' }, { label: 'Upload Advertisement' }],
    registerArtist: [{ label: 'Artists', path: '/allArtists' }, { label: 'Register Artist' }],
    allArtists: [{ label: 'Artists' }, { label: 'All Artists' }],
    assignOrder: [{ label: 'Admin', path: '/admin' }, { label: 'Assign Order' }],
    profile: [{ label: 'Profile' }],
    admin: [{ label: 'Admin Panel' }],
  }
  
  const routeName = route.name as string
  return routeMap[routeName] || [{ label: route.meta.title as string || 'Page' }]
})
</script>

<template>
  <SidebarProvider>
    <AppSidebar />
    <SidebarInset>
      <header
        class="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12"
      >
        <div class="flex items-center gap-2 px-4">
          <SidebarTrigger class="-ml-1" />
          <Separator orientation="vertical" class="mr-2 data-[orientation=vertical]:h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <template v-for="(crumb, index) in breadcrumbs" :key="index">
                <BreadcrumbItem v-if="index < breadcrumbs.length - 1" class="hidden md:block">
                  <BreadcrumbLink :href="crumb.path || '#'">
                    {{ crumb.label }}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbItem v-else>
                  <BreadcrumbPage>{{ crumb.label }}</BreadcrumbPage>
                </BreadcrumbItem>
                <BreadcrumbSeparator v-if="index < breadcrumbs.length - 1" class="hidden md:block" />
              </template>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>
      <RouterView />
    </SidebarInset>
  </SidebarProvider>
</template>
<style scoped></style>