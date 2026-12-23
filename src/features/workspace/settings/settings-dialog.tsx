import { FingerprintPattern, PaintRoller } from "lucide-react";
import * as React from "react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../../components/ui/breadcrumb";
import { Dialog, DialogContent } from "../../../components/ui/dialog";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "../../../components/ui/sidebar";
import { ProfileProps } from "../../../lib/profiles";
import AppearanceContent from "./appearance/appearance-content";
import GitIdentityContent from "./identity/git-identity-content";

const data = {
  nav: [
    { name: "Git identity", icon: FingerprintPattern },
    { name: "Appearance", icon: PaintRoller },
  ],
};

type SettingsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profiles: ProfileProps[] | undefined;
  currentProfile: ProfileProps | undefined;
  onError: (title: string, error: unknown) => void;
};

export function SettingsDialog({
  open,
  onOpenChange,
  profiles,
  currentProfile,
  onError,
}: SettingsDialogProps) {
  const [activeNav, setActiveNav] = React.useState(data.nav[0].name);

  function resetStates() {
    setActiveNav(data.nav[0].name);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      resetStates();
    }
    onOpenChange(nextOpen);
  }

  const renderContent = () => {
    if (activeNav === "Git identity")
      return (
        <GitIdentityContent
          profiles={profiles}
          currentProfile={currentProfile}
          onError={(title, error) => {
            resetStates();
            onError(title, error);
          }}
        />
      );
    if (activeNav === "Appearance") return <AppearanceContent />;
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="overflow-hidden p-0 md:max-h-125 md:max-w-175 lg:max-w-200">
        <SidebarProvider className="items-start">
          <Sidebar collapsible="none" className="hidden md:flex">
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {data.nav.map((item) => (
                      <SidebarMenuItem key={item.name}>
                        <SidebarMenuButton
                          isActive={item.name === activeNav}
                          onClick={() => setActiveNav(item.name)}
                        >
                          <item.icon className="text-primary" />
                          <span>{item.name}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
          <main className="flex h-120 flex-1 flex-col overflow-hidden">
            <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
              <div className="flex items-center gap-2 px-4">
                <Breadcrumb>
                  <BreadcrumbList>
                    <BreadcrumbItem className="hidden md:block">
                      Settings
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="hidden md:block" />
                    <BreadcrumbItem>
                      <BreadcrumbPage>{activeNav}</BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </div>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto px-4">
              {renderContent()}
            </div>
          </main>
        </SidebarProvider>
      </DialogContent>
    </Dialog>
  );
}
