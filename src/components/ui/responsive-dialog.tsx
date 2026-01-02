import * as React from "react";
import { cn } from "@/lib/utils";
import { useDeviceType } from "@/hooks/use-mobile";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DrawerClose,
  DrawerFooter,
} from "@/components/ui/drawer";
import { DIALOG_WIDTHS } from "@/config/responsiveConfig";

interface ResponsiveDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

interface ResponsiveDialogContentProps {
  children: React.ReactNode;
  className?: string;
  maxWidth?: keyof typeof DIALOG_WIDTHS;
}

interface ResponsiveDialogHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface ResponsiveDialogTitleProps {
  children: React.ReactNode;
  className?: string;
}

interface ResponsiveDialogDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

interface ResponsiveDialogFooterProps {
  children: React.ReactNode;
  className?: string;
}

interface ResponsiveDialogTriggerProps {
  children: React.ReactNode;
  asChild?: boolean;
}

interface ResponsiveDialogCloseProps {
  children: React.ReactNode;
  asChild?: boolean;
}

const ResponsiveDialogContext = React.createContext<{
  isMobile: boolean;
}>({ isMobile: false });

export function ResponsiveDialog({ 
  open, 
  onOpenChange, 
  children 
}: ResponsiveDialogProps) {
  const deviceType = useDeviceType();
  const isMobile = deviceType === 'mobile';

  if (isMobile) {
    return (
      <ResponsiveDialogContext.Provider value={{ isMobile: true }}>
        <Drawer open={open} onOpenChange={onOpenChange}>
          {children}
        </Drawer>
      </ResponsiveDialogContext.Provider>
    );
  }

  return (
    <ResponsiveDialogContext.Provider value={{ isMobile: false }}>
      <Dialog open={open} onOpenChange={onOpenChange}>
        {children}
      </Dialog>
    </ResponsiveDialogContext.Provider>
  );
}

export function ResponsiveDialogTrigger({ 
  children, 
  asChild 
}: ResponsiveDialogTriggerProps) {
  const { isMobile } = React.useContext(ResponsiveDialogContext);
  
  if (isMobile) {
    return <DrawerTrigger asChild={asChild}>{children}</DrawerTrigger>;
  }
  return <DialogTrigger asChild={asChild}>{children}</DialogTrigger>;
}

export function ResponsiveDialogContent({ 
  children, 
  className,
  maxWidth = 'lg'
}: ResponsiveDialogContentProps) {
  const { isMobile } = React.useContext(ResponsiveDialogContext);

  if (isMobile) {
    return (
      <DrawerContent className={cn(
        "max-h-[90vh] overflow-y-auto px-4 pb-8",
        className
      )}>
        {children}
      </DrawerContent>
    );
  }

  return (
    <DialogContent className={cn(
      "max-h-[90vh] overflow-y-auto",
      DIALOG_WIDTHS[maxWidth],
      className
    )}>
      {children}
    </DialogContent>
  );
}

export function ResponsiveDialogHeader({ 
  children, 
  className 
}: ResponsiveDialogHeaderProps) {
  const { isMobile } = React.useContext(ResponsiveDialogContext);

  if (isMobile) {
    return <DrawerHeader className={className}>{children}</DrawerHeader>;
  }
  return <DialogHeader className={className}>{children}</DialogHeader>;
}

export function ResponsiveDialogTitle({ 
  children, 
  className 
}: ResponsiveDialogTitleProps) {
  const { isMobile } = React.useContext(ResponsiveDialogContext);

  if (isMobile) {
    return <DrawerTitle className={cn("text-xl", className)}>{children}</DrawerTitle>;
  }
  return <DialogTitle className={cn("text-xl sm:text-2xl", className)}>{children}</DialogTitle>;
}

export function ResponsiveDialogDescription({ 
  children, 
  className 
}: ResponsiveDialogDescriptionProps) {
  const { isMobile } = React.useContext(ResponsiveDialogContext);

  if (isMobile) {
    return <DrawerDescription className={cn("text-sm", className)}>{children}</DrawerDescription>;
  }
  return <DialogDescription className={cn("text-sm sm:text-base", className)}>{children}</DialogDescription>;
}

export function ResponsiveDialogFooter({ 
  children, 
  className 
}: ResponsiveDialogFooterProps) {
  const { isMobile } = React.useContext(ResponsiveDialogContext);

  if (isMobile) {
    return (
      <DrawerFooter className={cn(
        "flex flex-col gap-2 pt-4",
        className
      )}>
        {children}
      </DrawerFooter>
    );
  }
  return (
    <DialogFooter className={cn(
      "flex flex-col-reverse sm:flex-row gap-2 pt-4",
      className
    )}>
      {children}
    </DialogFooter>
  );
}

export function ResponsiveDialogClose({ 
  children, 
  asChild 
}: ResponsiveDialogCloseProps) {
  const { isMobile } = React.useContext(ResponsiveDialogContext);

  if (isMobile) {
    return <DrawerClose asChild={asChild}>{children}</DrawerClose>;
  }
  return <DialogClose asChild={asChild}>{children}</DialogClose>;
}
