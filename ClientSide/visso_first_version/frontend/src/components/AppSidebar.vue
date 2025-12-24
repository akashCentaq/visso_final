<script setup lang="ts">
import type { SidebarProps } from '@/components/ui/sidebar'

import {
  AudioWaveform,
  BookOpen,
  Bot,
  Command,
  Frame,
  GalleryVerticalEnd,
  Map,
  PieChart,
  Settings2,
  SquareTerminal,
} from "lucide-vue-next"
import NavMain from '@/components/NavMain.vue'
import NavProjects from '@/components/NavProjects.vue'
import NavUser from '@/components/NavUser.vue'

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { useAuthStore } from '@/stores/auth.store'
import { computed } from 'vue'

const authStore = useAuthStore()

const props = withDefaults(defineProps<SidebarProps>(), {
  collapsible: "icon",
})

// User data from auth store
const data = computed(() => ({
  user: {
    name: authStore.user?.username || authStore.user?.name || "User",
    email: authStore.user?.email || "user@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  organization: {
    name: "Visso",
    logo: GalleryVerticalEnd,
  },
}))

const navMain = computed(() => {
  const role = authStore.user?.role
  
  // Admin sees everything
  if (role === 'admin') {
    return [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: PieChart,
      },
      {
        title: "Order",
        url: "/orders",
        icon: SquareTerminal,
        items: [
          {
            title: "My Orders",
            url: "/myOrders",
          },
          {
            title: "Upload Advertisement",
            url: "/uploadAdvertisement",
          },
        ],
      },
    ]
  }
  
  // Client: hide Assign Order and entire Artist tab
  if (role === 'client') {
    return [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: PieChart,
      },
      {
        title: "Order",
        url: "/orders",
        icon: SquareTerminal,
        items: [
          {
            title: "My Orders",
            url: "/myOrders",
          },
          {
            title: "Create Order",
            url: "/createOrder",
          },
        ],
      }
    ]
  }
  
  // Artist: hide Create Order, Assign Order, Register Artist, Create Revision
  if (role === 'artist') {
    return [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: PieChart,
      },
      {
        title: "Order",
        url: "/orders",
        icon: SquareTerminal,
        items: [
          {
            title: "My Orders",
            url: "/myOrders",
          },
        ],
      },
    ]
  }
  
  return []
})
</script>

<template>
  <Sidebar v-bind="props">
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg">
            <div class="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
              <component :is="data.organization.logo" class="size-4" />
            </div>
            <div class="grid flex-1 text-left text-sm leading-tight">
              <span class="truncate font-medium">
                {{ data.organization.name }}
              </span>
            </div>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
    <SidebarContent>
      <NavMain :items="navMain" />
    </SidebarContent>
    <SidebarFooter>
      <NavUser :user="data.user" />
    </SidebarFooter>
    <SidebarRail />
  </Sidebar>
</template>
