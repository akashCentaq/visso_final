'use client'

import { usePathname, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

const ButtonGroupTooltipDemo = () => {
    const pathname = usePathname()
    const router = useRouter()
    
    console.log('Current route:', pathname)
    
    const isOrderManagement = pathname === '/pages/StageMovement'
    const isWorkflows = pathname === '/pages/Workflows'
    const isServices = pathname === '/pages/Services'
    const isUsers = pathname === '/pages/Users'
    const isStages = pathname === '/pages/Stages'
    const isOrganizations = pathname === '/pages/Organizations'
    
    return (
        <div className='inline-flex w-fit -space-x-px rounded-md shadow-xs rtl:space-x-reverse'>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button 
                        className='rounded-none rounded-l-md shadow-none focus-visible:z-10' 
                        variant={isOrderManagement ? 'default' : 'outline'}
                        onClick={() => router.push('/pages/StageMovement')}
                    >
                        Order Management
                    </Button>
                </TooltipTrigger>
                <TooltipContent className='px-2 py-1 text-xs'>Order Management</TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button 
                        className='rounded-none shadow-none focus-visible:z-10' 
                        variant={isWorkflows ? 'default' : 'outline'}
                        onClick={() => router.push('/pages/Workflows')}
                    >
                        Workflows
                    </Button>
                </TooltipTrigger>
                <TooltipContent className='px-2 py-1 text-xs'>Workflows</TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button 
                        className='rounded-none shadow-none focus-visible:z-10' 
                        variant={isServices ? 'default' : 'outline'}
                        onClick={() => router.push('/pages/Services')}
                    >
                        Services
                    </Button>
                </TooltipTrigger>
                <TooltipContent className='px-2 py-1 text-xs'>Services</TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button 
                        className='rounded-none shadow-none focus-visible:z-10' 
                        variant={isStages ? 'default' : 'outline'}
                        onClick={() => router.push('/pages/Stages')}
                    >
                        Stages
                    </Button>
                </TooltipTrigger>
                <TooltipContent className='px-2 py-1 text-xs'>Stages</TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button 
                        className='rounded-none shadow-none focus-visible:z-10' 
                        variant={isUsers ? 'default' : 'outline'}
                        onClick={() => router.push('/pages/Users')}
                    >
                        Users
                    </Button>
                </TooltipTrigger>
                <TooltipContent className='px-2 py-1 text-xs'>Users</TooltipContent>
            </Tooltip>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button 
                        className='rounded-none rounded-r-md shadow-none focus-visible:z-10' 
                        variant={isOrganizations ? 'default' : 'outline'}
                        onClick={() => router.push('/pages/Organizations')}
                    >
                        Organizations
                    </Button>
                </TooltipTrigger>
                <TooltipContent className='px-2 py-1 text-xs'>Organizations</TooltipContent>
            </Tooltip>
        </div>
    )
}

export default ButtonGroupTooltipDemo
