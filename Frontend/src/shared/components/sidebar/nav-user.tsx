'use client';

import { ChevronsUpDown, Info, LogOut, MessageSquare, Moon, Settings, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useRouter } from 'next/navigation';

import { AUTH0_URLS } from '@shared/api';
import { ROUTES } from '@shared/constants';
import { useFeedbackStore } from '@shared/store';
import { NavUserProps } from '@shared/types';
import { Avatar, AvatarFallback, AvatarImage } from '@shared/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@shared/ui/dropdown-menu';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@shared/ui/sidebar';

export function NavUser({ user }: NavUserProps) {
    const { isMobile, setOpenMobile } = useSidebar();
    const { theme, setTheme } = useTheme();
    const router = useRouter();
    const openFeedbackModal = useFeedbackStore((state) => state.openFeedbackModal);

    const handleNavigate = (url: string) => {
        if (isMobile) {
            setOpenMobile(false);
        }
        router.push(url);
    };

    const initials = (name: string): string => {
        const trimmed = name.trim();
        if (!trimmed) return 'MS';
        const parts = trimmed.split(/\s+/);
        if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
        return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    };

    return (
        <SidebarMenu>
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
                            <Avatar className="h-8 w-8 rounded-lg">
                                <AvatarImage src={user.avatar} alt={user.name} />
                                <AvatarFallback className="rounded-lg">{initials(user.name)}</AvatarFallback>
                            </Avatar>
                            <div className="grid flex-1 text-left text-sm leading-tight">
                                <span className="truncate font-medium">{user.name}</span>
                                <span className="truncate text-xs">{user.email}</span>
                            </div>
                            <ChevronsUpDown className="ml-auto size-4" />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                        side={isMobile ? 'bottom' : 'right'}
                        align="end"
                        sideOffset={4}
                    >
                        <DropdownMenuLabel className="p-0 font-normal">
                            <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                                <Avatar className="h-8 w-8 rounded-lg">
                                    <AvatarImage src={user.avatar} alt={user.name} />
                                    <AvatarFallback className="rounded-lg">{initials(user.name)}</AvatarFallback>
                                </Avatar>
                                <div className="grid flex-1 text-left text-sm leading-tight">
                                    <span className="truncate font-medium">{user.name}</span>
                                    <span className="truncate text-xs">{user.email}</span>
                                </div>
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                            <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={(e) => {
                                    e.preventDefault();
                                    setTheme(theme === 'dark' ? 'light' : 'dark');
                                }}
                            >
                                {theme === 'dark' ? <Sun /> : <Moon />}
                                Toggle Theme
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleNavigate(ROUTES.SETTINGS)} className="cursor-pointer">
                                <Settings />
                                Settings
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleNavigate(ROUTES.SETTINGS_ABOUT)} className="cursor-pointer">
                                <Info />
                                About &amp; Privacy
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => {
                                    if (isMobile) {
                                        setOpenMobile(false);
                                    }
                                    openFeedbackModal();
                                }}
                                className="cursor-pointer"
                            >
                                <MessageSquare />
                                Feedback &amp; Support
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleNavigate(AUTH0_URLS.LOGOUT)} className="cursor-pointer">
                            <LogOut />
                            Log out
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
